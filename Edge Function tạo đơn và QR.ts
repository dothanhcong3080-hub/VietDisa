// VietDisa Space - create-payment Edge Function
// Deploy with verify_jwt = true. Never call payOS directly from the browser.
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = (origin: string | null) => {
  const allowed = Deno.env.get("APP_BASE_URL") ?? "https://space.vietdisa.com";
  const originAllowed = origin === allowed || origin === "http://localhost:5173";
  return {
    "Access-Control-Allow-Origin": originAllowed ? (origin ?? allowed) : allowed,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
};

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

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  const headers = corsHeaders(origin);

  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405, headers });
  }

  try {
    if (origin && origin !== Deno.env.get("APP_BASE_URL") && origin !== "http://localhost:5173") {
      return Response.json({ error: "Origin not allowed" }, { status: 403, headers });
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return Response.json({ error: "Authentication required" }, { status: 401, headers });
    }

    const supabaseUrl = requiredEnv("SUPABASE_URL");
    const publishableKey = requiredEnv("SUPABASE_PUBLISHABLE_KEY");
    const serviceKey = requiredEnv("SUPABASE_SERVICE_ROLE_KEY");
    const appBaseUrl = requiredEnv("APP_BASE_URL").replace(/\/$/, "");

    const authClient = createClient(supabaseUrl, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: authHeader } },
    });
    const { data: authData, error: authError } = await authClient.auth.getUser();
    if (authError || !authData.user) {
      return Response.json({ error: "Invalid session" }, { status: 401, headers });
    }
    const user = authData.user;

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const body = await req.json().catch(() => ({}));
    const courseId = typeof body.courseId === "string" ? body.courseId : "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(courseId)) {
      return Response.json({ error: "courseId is invalid" }, { status: 400, headers });
    }

    // Server-authoritative pricing: never trust the amount sent by the browser.
    const { data: course, error: courseError } = await admin
      .from("courses")
      .select("id, title, price_vnd, is_published")
      .eq("id", courseId)
      .eq("is_published", true)
      .single();

    if (courseError || !course) {
      return Response.json({ error: "Course not found or unavailable" }, { status: 404, headers });
    }
    const amount = Number(course.price_vnd);
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return Response.json({ error: "Course price is not configured" }, { status: 409, headers });
    }

    const { data: existingEnrollment } = await admin
      .from("enrollments")
      .select("id, status, access_until")
      .eq("user_id", user.id)
      .eq("course_id", course.id)
      .in("status", ["active", "completed"])
      .maybeSingle();

    if (existingEnrollment && (!existingEnrollment.access_until || new Date(existingEnrollment.access_until) > new Date())) {
      return Response.json({ error: "You already have access to this course" }, { status: 409, headers });
    }

    const { data: orderCode, error: sequenceError } = await admin.rpc("next_payos_order_code");
    if (sequenceError || !Number.isInteger(orderCode)) {
      throw new Error(`Could not allocate order code: ${sequenceError?.message ?? "invalid sequence result"}`);
    }

    const { data: order, error: orderInsertError } = await admin
      .from("orders")
      .insert({
        order_code: orderCode,
        user_id: user.id,
        course_id: course.id,
        amount_vnd: amount,
        status: "pending",
        provider: "payos",
      })
      .select("id, order_code, amount_vnd")
      .single();

    if (orderInsertError || !order) throw new Error(`Could not create order: ${orderInsertError?.message}`);

    const clientId = requiredEnv("PAYOS_CLIENT_ID");
    const apiKey = requiredEnv("PAYOS_API_KEY");
    const checksumKey = requiredEnv("PAYOS_CHECKSUM_KEY");

    // For some non-payOS-linked bank accounts, payOS limits description to 9 characters.
    const description = `VD${Number(orderCode).toString(36).toUpperCase()}`.slice(0, 9);
    const returnUrl = `${appBaseUrl}/thanh-toan/ket-qua?orderCode=${orderCode}`;
    const cancelUrl = `${appBaseUrl}/thanh-toan/huy?orderCode=${orderCode}`;

    // payOS payment-requests signature: sort these five fields alphabetically.
    const signatureMessage = [
      `amount=${amount}`,
      `cancelUrl=${cancelUrl}`,
      `description=${description}`,
      `orderCode=${orderCode}`,
      `returnUrl=${returnUrl}`,
    ].join("&");
    const signature = await hmacSha256Hex(signatureMessage, checksumKey);

    const payosPayload = {
      orderCode,
      amount,
      description,
      items: [{ name: String(course.title).slice(0, 100), quantity: 1, price: amount }],
      cancelUrl,
      returnUrl,
      expiredAt: Math.floor(Date.now() / 1000) + 15 * 60,
      signature,
    };

    const payosResponse = await fetch("https://api-merchant.payos.vn/v2/payment-requests", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-client-id": clientId,
        "x-api-key": apiKey,
      },
      body: JSON.stringify(payosPayload),
    });

    const payosResult = await payosResponse.json().catch(() => null);
    if (!payosResponse.ok || payosResult?.code !== "00" || !payosResult?.data?.paymentLinkId) {
      await admin.from("orders").update({ status: "failed" }).eq("id", order.id);
      console.error("payOS create payment failed", { orderCode, httpStatus: payosResponse.status, code: payosResult?.code });
      return Response.json({ error: "Could not create payment link. Please retry or contact support." }, { status: 502, headers });
    }

    const payment = payosResult.data;
    const expiresAt = new Date((payosPayload.expiredAt) * 1000).toISOString();
    const { error: savePaymentError } = await admin
      .from("orders")
      .update({
        payment_link_id: payment.paymentLinkId,
        checkout_url: payment.checkoutUrl,
        qr_code: payment.qrCode,
        expires_at: expiresAt,
      })
      .eq("id", order.id);

    if (savePaymentError) {
      console.error("Could not persist payOS response", { orderCode, message: savePaymentError.message });
      return Response.json({ error: "Payment link was created but could not be saved. Contact support with your order code." }, { status: 500, headers });
    }

    return Response.json({
      orderId: order.id,
      orderCode,
      amountVnd: amount,
      currency: "VND",
      description,
      checkoutUrl: payment.checkoutUrl,
      qrCode: payment.qrCode,
      expiresAt,
      message: "Payment link created. Access is granted only after a verified webhook.",
    }, { status: 200, headers });
  } catch (error) {
    console.error("create-payment error", error instanceof Error ? error.message : "Unknown error");
    return Response.json({ error: "Internal server error" }, { status: 500, headers });
  }
});
