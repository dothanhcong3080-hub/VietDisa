// Supabase Edge Function: payos-webhook
// verify_jwt = false (PayOS does not send Supabase JWT; verified strictly via HMAC-SHA256 signature)
// Secrets required: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, PAYOS_CHECKSUM_KEY

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

function canonicalizePayosData(data: Record<string, unknown>): string {
  return Object.keys(data)
    .sort()
    .map((key) => {
      const value = data[key];
      if (value === null || value === undefined || value === 'null' || value === 'undefined') {
        return `${key}=`;
      }
      if (Array.isArray(value)) {
        const sortedItems = value.map((item) => {
          if (item && typeof item === 'object') {
            const obj = item as Record<string, unknown>;
            const sortedObj: Record<string, unknown> = {};
            Object.keys(obj)
              .sort()
              .forEach((k) => {
                sortedObj[k] = obj[k];
              });
            return sortedObj;
          }
          return item;
        });
        return `${key}=${JSON.stringify(sortedItems)}`;
      }
      return `${key}=${String(value)}`;
    })
    .join('&');
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const checksumKey = Deno.env.get('PAYOS_CHECKSUM_KEY');

    if (!checksumKey) {
      return new Response(JSON.stringify({ error: 'Webhook checksum key not configured' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const payload = await req.json();
    const { code, success, data, signature } = payload ?? {};

    if (!data || typeof data !== 'object' || typeof signature !== 'string') {
      return new Response(JSON.stringify({ error: 'Invalid webhook payload' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 1. Verify HMAC-SHA256 checksum strictly
    const canonical = canonicalizePayosData(data as Record<string, unknown>);
    const expectedSignature = await hmacSha256Hex(checksumKey, canonical);
    if (!timingSafeEqualHex(expectedSignature.toLowerCase(), signature.toLowerCase())) {
      console.warn('payos-webhook: invalid signature rejected');
      return new Response(JSON.stringify({ error: 'Invalid signature' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 2. Verify transaction succeeded
    if (success !== true || code !== '00' || data.code !== '00') {
      return new Response(JSON.stringify({ ok: true, ignored: true, reason: 'non_success_status' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const orderCode = Number(data.orderCode);
    const amount = Number(data.amount);
    if (!Number.isInteger(orderCode) || !Number.isInteger(amount) || orderCode <= 0 || amount <= 0) {
      return new Response(JSON.stringify({ error: 'Invalid orderCode or amount' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 3. Atomic idempotent settlement via RPC
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: settleResult, error: settleErr } = await adminClient.rpc('mark_order_paid_and_enroll', {
      p_order_code: orderCode,
      p_amount_vnd: amount,
      p_payment_link_id: typeof data.paymentLinkId === 'string' ? data.paymentLinkId : null,
      p_provider_reference: typeof data.reference === 'string' ? data.reference : null,
    });

    if (settleErr || !settleResult?.ok) {
      console.error('payos-webhook: settlement rejected for reconciliation', {
        orderCode,
        amount,
        reason: settleErr?.message || settleResult?.reason,
      });
      return new Response(
        JSON.stringify({ ok: false, reconciliationRequired: true, reason: settleResult?.reason || 'rpc_error' }),
        { status: 422, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(JSON.stringify({ ok: true, result: settleResult }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('payos-webhook error:', err instanceof Error ? err.message : 'unknown');
    return new Response(JSON.stringify({ error: 'Webhook processing error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
