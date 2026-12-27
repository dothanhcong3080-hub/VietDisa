import { getSupabaseClient, isDemoMode } from '../../lib/supabase';
import type { OrderRow } from '../../types/database';

export interface CreatePaymentResult {
  ok: boolean;
  demo?: boolean;
  order?: OrderRow;
  error?: string;
}

/**
 * Calls Supabase Edge Function `create-payment` with caller JWT.
 * Server reads authoritative `price_vnd` from DB — client NEVER sends amount.
 * In DEMO MODE, real payment is completely disabled.
 */
export async function requestPayosPayment(courseId: string): Promise<CreatePaymentResult> {
  if (isDemoMode()) {
    return {
      ok: false,
      demo: true,
      error:
        'Chế độ minh họa (DEMO MODE) đã tắt giao dịch thật. Vui lòng cấu hình Supabase và PayOS trên máy chủ để tạo mã thanh toán thực.',
    };
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return { ok: false, error: 'Chưa cấu hình kết nối Supabase.' };
  }

  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) {
    return { ok: false, error: 'Bạn cần đăng nhập trước khi khởi tạo đơn thanh toán.' };
  }

  const { data, error } = await supabase.functions.invoke('create-payment', {
    body: { courseId },
  });

  if (error || !data?.orderId) {
    return {
      ok: false,
      error: error?.message || data?.error || 'Không thể khởi tạo yêu cầu thanh toán PayOS.',
    };
  }

  return {
    ok: true,
    order: {
      id: data.orderId,
      order_code: Number(data.orderCode),
      user_id: sessionData.session!.user.id,
      course_id: courseId,
      amount_vnd: Number(data.amountVnd),
      currency: 'VND',
      status: 'pending',
      provider: 'payos',
      payment_link_id: data.paymentLinkId ?? null,
      checkout_url: data.checkoutUrl ?? null,
      qr_code: data.qrCode ?? null,
      provider_reference: null,
      expires_at: data.expiresAt ?? null,
      paid_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  };
}

/**
 * Fetches authoritative order status strictly from Supabase `orders` table.
 * NEVER trusts returnUrl query strings or marks paid on client.
 */
export async function fetchOrderStatusByCode(
  orderCode: number
): Promise<{ status: OrderRow['status'] | null; order: OrderRow | null; error?: string }> {
  if (isDemoMode()) {
    return { status: null, order: null };
  }
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { status: null, order: null, error: 'Chưa cấu hình Supabase.' };
  }
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('order_code', orderCode)
    .single();
  if (error || !data) {
    return { status: null, order: null, error: 'Không tìm thấy đơn hàng hoặc bạn không có quyền xem.' };
  }
  return { status: data.status as OrderRow['status'], order: data as OrderRow };
}
