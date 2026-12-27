// VietDisa Space - payOS webhook Edge Function
// Deploy with verify_jwt = false because payOS is not a Supabase-authenticated user.
// Authenticity is established by validating the HMAC-SHA256 checksum signature.
import { createClient } from "npm:@supabase/supabase-js@2";

type JsonRecord = Record<string, unknown>;

function requiredEnv(name: string): string {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function hmacSha256Hex(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return toHex(signature);
}

function sortObject(value: JsonRecord): JsonRecord {
  return Object.keys(value).sort().reduce((acc: JsonRecord, key) => {
    acc[key] = value[key];
    return acc;
  }, {});
}

function payosValue(value: unknown): string {
  if (value === null || value === undefined || value === "null" || value === "undefined") return "";
  if (Array.isArray(value)) {
    return JSON.stringify(value.map((item) =>
      item && typeof item === "object" && !Array.isArray(item) ? sortObject(item as JsonRecord) : item
    ));
  }
  if (typeof value === "object") return JSON.stringify(sortObject(value as JsonRecord));
  return String(value);
}

function canonicalPayosData(data: JsonRecord): string {
  return Object.keys(data).sort().map((key) => `${key}=${payosValue(data[key])}`).join("&");
}

function safeEqualHex(a: string, b: string): boolean {
  const left = a.toLowerCase();
  const right = b.toLowerCase();
  if (!/^[0-9a-f]+$/.test(left) || !/^[0-9a-f]+$/.test(right) || left.length !== right.length) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return diff === 0;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405 });

  try {
    const payload = await req.json();
    if (!payload || typeof payload !== "object" || !payload.data || typeof payload.data !== "object" || !payload.signature) {
      return Response.json({ error: "Malformed webhook" }, { status: 400 });
    }

    const checksumKey = requiredEnv("PAYOS_CHECKSUM_KEY");
    const data = payload.data as JsonRecord;
    const expectedSignature = await hmacSha256Hex(canonicalPayosData(data), checksumKey);
    if (!safeEqualHex(expectedSignature, String(payload.signature))) {
      console.error("Rejected payOS webhook: invalid signature");
      return Response.json({ error: "Invalid signature" }, { status: 400 });
    }

    // Valid non-success notifications are acknowledged but never grant access.
    if (payload.success !== true || String(payload.code) !== "00" || String(data.code) !== "00") {
      return Response.json({ received: true, processed: false, reason: "Payment not successful" }, { status: 200 });
    }

    const orderCode = Number(data.orderCode);
    const amount = Number(data.amount);
    if (!Number.isSafeInteger(orderCode) || !Number.isSafeInteger(amount) || amount <= 0) {
      console.error("Verified webhook has invalid orderCode or amount");
      return Response.json({ received: true, processed: false, reason: "Invalid payment fields" }, { status: 200 });
    }

    const supabaseUrl = requiredEnv("SUPABASE_URL");
    const serviceKey = requiredEnv("SUPABASE_SERVICE_ROLE_KEY");
    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: settlement, error: settlementError } = await admin.rpc("mark_order_paid_and_enroll", {
      p_order_code: orderCode,
      p_amount_vnd: amount,
      p_payment_link_id: data.paymentLinkId ? String(data.paymentLinkId) : null,
      p_provider_reference: data.reference ? String(data.reference) : null,
    });

    if (settlementError) {
      console.error("Verified payOS webhook could not be settled", {
        orderCode,
        code: settlementError.code,
        reason: settlementError.message,
      });
      // Retry only errors that plausibly indicate temporary database/infrastructure failure.
      // Business mismatches (e.g. missing order or amount mismatch) are acknowledged but never grant access.
      const transientCodes = new Set(["08000", "08003", "08006", "40001", "40P01", "53300", "57014", "57P01", "57P02", "57P03", "PGRST000", "PGRST001", "PGRST002", "PGRST003"]);
      if (settlementError.code && transientCodes.has(settlementError.code)) {
        return Response.json({ received: false, processed: false, reason: "Temporary settlement failure; retry" }, { status: 503 });
      }
      return Response.json({ received: true, processed: false, reason: "Business validation failed; manual review required" }, { status: 200 });
    }

    return Response.json({ received: true, processed: true, settlement }, { status: 200 });
  } catch (error) {
    console.error("payOS webhook processing error", error instanceof Error ? error.message : "Unknown error");
    // 500 lets the provider retry if processing failed before a verified settlement.
    return Response.json({ error: "Webhook processing failed" }, { status: 500 });
  }
});
