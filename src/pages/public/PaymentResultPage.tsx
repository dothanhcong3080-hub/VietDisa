import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { useAppData } from '../../features/learning/dataService';
import { fetchOrderStatusByCode } from '../../features/payments/paymentService';
import { formatDateTimeVN, formatVnd } from '../../lib/formatters';
import { resolveOrderDisplayStatus } from '../../lib/progress';
import type { OrderRow } from '../../types/database';
import { ORDER_STATUS_META } from '../../types/domain';
import { AlertBanner, Button, Surface } from '../../components/ui/Primitives';

export function PaymentResultPage() {
  const [params] = useSearchParams();
  const { demoMode, refreshOrderDemo, getCourseById } = useAppData();

  const orderCodeRaw = params.get('orderCode') || '';
  const orderCode = Number(orderCodeRaw);
  // Deliberately ignore any ?status=paid or ?success=true in URL!
  const [order, setOrder] = useState<OrderRow | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStatus = async () => {
    if (!Number.isInteger(orderCode) || orderCode <= 0) {
      setError('Mã đơn hàng không hợp lệ.');
      return;
    }
    setError(null);
    if (demoMode) {
      const found = refreshOrderDemo(orderCode);
      setOrder(found);
      if (!found) setError('Không tìm thấy đơn minh họa này.');
      return;
    }
    setLoading(true);
    const res = await fetchOrderStatusByCode(orderCode);
    setLoading(false);
    if (res.error) setError(res.error);
    else setOrder(res.order);
  };

  useEffect(() => {
    void loadStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderCodeRaw]);

  const safeStatus = resolveOrderDisplayStatus(order?.status || 'pending', params.get('status'));
  const statusMeta = ORDER_STATUS_META[safeStatus as OrderRow['status']];
  const course = order ? getCourseById(order.course_id) : undefined;

  return (
    <div className="max-w-2xl mx-auto px-4 py-14 lg:py-20">
      <h1 className="font-display text-3xl font-medium text-[#183B37]">
        Tra cứu trạng thái đơn hàng
      </h1>
      <p className="mt-2 text-sm text-[#5A605B]">
        Trang này chỉ đọc trạng thái xác thực từ cơ sở dữ liệu. Tham số trên đường dẫn không thể tự cấp quyền học.
      </p>

      {error && <AlertBanner tone="error" className="mt-6">{error}</AlertBanner>}

      {order && (
        <Surface className="mt-8 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#282C29]/10">
            <div>
              <p className="text-xs text-[#5A605B]">Mã đơn hàng</p>
              <p className="font-mono text-xl font-medium text-[#282C29] tabular-nums">{order.order_code}</p>
            </div>
            <span className={`px-3 py-1 text-xs font-medium rounded-sm ${statusMeta.className}`}>
              {statusMeta.label}
            </span>
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[#5A605B]">Khóa học</dt>
              <dd className="font-medium text-[#282C29]">{course?.title || 'Khóa học VietDisa'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#5A605B]">Số tiền</dt>
              <dd className="font-mono font-medium text-[#183B37] tabular-nums">{formatVnd(order.amount_vnd)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#5A605B]">Thời điểm tạo</dt>
              <dd className="font-mono text-xs text-[#282C29] tabular-nums">{formatDateTimeVN(order.created_at)}</dd>
            </div>
            {order.paid_at && (
              <div className="flex justify-between gap-4">
                <dt className="text-[#5A605B]">Xác nhận lúc</dt>
                <dd className="font-mono text-xs text-[#1F5B42] tabular-nums">{formatDateTimeVN(order.paid_at)}</dd>
              </div>
            )}
          </dl>

          {safeStatus !== 'paid' && (
            <AlertBanner tone="warning" className="mt-6">
              Quyền học chưa được kích hoạt. Nếu bạn vừa chuyển khoản, hãy nhấn làm mới sau vài giây.
            </AlertBanner>
          )}

          <div className="mt-7 flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => void loadStatus()} disabled={loading}>
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              Làm mới trạng thái
            </Button>
            {safeStatus === 'paid' && (
              <Link
                to="/hoc-vien/khoa-hoc-cua-toi"
                className="inline-flex items-center px-5 py-2.5 text-sm font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm"
              >
                Vào khóa học của tôi
              </Link>
            )}
          </div>
        </Surface>
      )}
    </div>
  );
}
