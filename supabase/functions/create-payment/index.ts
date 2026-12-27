// Supabase Edge Function: create-payment
// verify_jwt = true (enforced in supabase/config.toml)
// Secrets required (server-only): SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY,
// SUPABASE_SERVICE_ROLE_KEY, PAYOS_CLIENT_ID, PAYOS_API_KEY, PAYOS_CHECKSUM_KEY, APP_BASE_URL

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Thiếu thông tin xác thực.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const publishableKey = Deno.env.get('SUPABASE_PUBLISHABLE_KEY')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const payosClientId = Deno.env.get('PAYOS_CLIENT_ID');
    const payosApiKey = Deno.env.get('PAYOS_API_KEY');
    const payosChecksumKey = Deno.env.get('PAYOS_CHECKSUM_KEY');
    const appBaseUrl = Deno.env.get('APP_BASE_URL') || '';

    if (!payosClientId || !payosApiKey || !payosChecksumKey || !appBaseUrl) {
      return new Response(
        JSON.stringify({ error: 'Cổng thanh toán PayOS chưa được cấu hình đầy đủ trên máy chủ.' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 1. Authenticate caller with user JWT
    const userClient = createClient(supabaseUrl, publishableKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: 'Phiên đăng nhập không hợp lệ.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const courseId = typeof body?.courseId === 'string' ? body.courseId.trim() : '';
    if (!courseId) {
      return new Response(JSON.stringify({ error: 'Thiếu mã khóa học (courseId).' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 2. Fetch published course and TRUST ONLY server price_vnd
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: course, error: courseErr } = await adminClient
      .from('courses')
      .select('id, title, price_vnd, is_published')
      .eq('id', courseId)
      .eq('is_published', true)
      .single();

    if (courseErr || !course) {
      return new Response(JSON.stringify({ error: 'Khóa học không tồn tại hoặc chưa mở đăng ký.' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const amount = Number(course.price_vnd);
    if (!Number.isInteger(amount) || amount <= 0) {
      return new Response(JSON.stringify({ error: 'Khóa học chưa có mức học phí hợp lệ.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 3. Allocate monotonic PayOS orderCode
    const { data: orderCodeRaw, error: seqErr } = await adminClient.rpc('next_payos_order_code');
    if (seqErr || !orderCodeRaw) {
      throw new Error('Không thể cấp mã đơn hàng.');
    }
    const orderCode = Number(orderCodeRaw);

    const cancelUrl = `${appBaseUrl.replace(/\/$/, '')}/thanh-toan/huy?orderCode=${orderCode}`;
    const returnUrl = `${appBaseUrl.replace(/\/$/, '')}/thanh-toan/ket-qua?orderCode=${orderCode}`;
    const description = `VIETDISA ${orderCode}`.slice(0, 25);
    const expiredAtUnix = Math.floor(Date.now() / 1000) + 15 * 60;
    const expiresAtIso = new Date(expiredAtUnix * 1000).toISOString();

    // 4. Create pending order in DB before calling PayOS
    const { data: createdOrder, error: orderErr } = await adminClient
      .from('orders')
      .insert({
        order_code: orderCode,
        user_id: userData.user.id,
        course_id: course.id,
        amount_vnd: amount,
        currency: 'VND',
        status: 'pending',
        provider: 'payos',
        expires_at: expiresAtIso,
      })
      .select('id, order_code, amount_vnd, status, expires_at')
      .single();

    if (orderErr || !createdOrder) {
      throw new Error('Không thể tạo đơn hàng chờ thanh toán.');
    }

    // 5. Build HMAC-SHA256 signature with alphabet-sorted fields:
    // amount, cancelUrl, description, orderCode, returnUrl
    const signData =
      `amount=${amount}` +
      `&cancelUrl=${cancelUrl}` +
      `&description=${description}` +
      `&orderCode=${orderCode}` +
      `&returnUrl=${returnUrl}`;
    const signature = await hmacSha256Hex(payosChecksumKey, signData);

    // 6. Call PayOS Payment Requests API
    const payosRes = await fetch('https://api-merchant.payos.vn/v2/payment-requests', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-client-id': payosClientId,
        'x-api-key': payosApiKey,
      },
      body: JSON.stringify({
        orderCode,
        amount,
        description,
        items: [{ name: course.title.slice(0, 50), quantity: 1, price: amount }],
        cancelUrl,
        returnUrl,
        expiredAt: expiredAtUnix,
        signature,
      }),
    });

    const payosJson = await payosRes.json();
    if (!payosRes.ok || payosJson?.code !== '00' || !payosJson?.data) {
      await adminClient.from('orders').update({ status: 'failed' }).eq('id', createdOrder.id);
      return new Response(
        JSON.stringify({ error: 'Không thể khởi tạo yêu cầu thanh toán từ PayOS.' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { paymentLinkId, checkoutUrl, qrCode } = payosJson.data;

    // 7. Store payment link metadata on order
    await adminClient
      .from('orders')
      .update({
        payment_link_id: paymentLinkId,
        checkout_url: checkoutUrl,
        qr_code: qrCode,
      })
      .eq('id', createdOrder.id);

    return new Response(
      JSON.stringify({
        orderId: createdOrder.id,
        orderCode,
        amountVnd: amount,
        status: 'pending',
        paymentLinkId,
        checkoutUrl,
        qrCode,
        expiresAt: expiresAtIso,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('create-payment error:', err instanceof Error ? err.message : 'unknown');
    return new Response(JSON.stringify({ error: 'Đã xảy ra lỗi khi tạo yêu cầu thanh toán.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
