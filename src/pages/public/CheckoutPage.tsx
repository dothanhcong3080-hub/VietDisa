import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ExternalLink, RefreshCw, ShieldCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../../features/auth/AuthContext';
import { useAppData } from '../../features/learning/dataService';
import { fetchOrderStatusByCode, requestPayosPayment } from '../../features/payments/paymentService';
import { formatDateTimeVN, formatVnd } from '../../lib/formatters';
import { getPollBackoffDelayMs } from '../../lib/progress';
import { isSafeHttpUrl } from '../../lib/validators';
import type { OrderRow } from '../../types/database';
import { ORDER_STATUS_META } from '../../types/domain';
import { AlertBanner, Button, EmptyState, Surface } from '../../components/ui/Primitives';

const DEMO_QR_PAYLOAD =
  '00020101021238570010A000000727012700069704220113DEMO-VIETDISA520400005303704540712900005802VN62180814DEMO ONLY 000063040000';

export function CheckoutPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, demoMode } = useAuth();
  const { getCourseBySlug } = useAppData();

  const courseSlug = params.get('course') || 'thanh-am-tu-tai';
  const course = getCourseBySlug(courseSlug);

  const [order, setOrder] = useState<OrderRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [pollAttempt, setPollAttempt] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Bounded backoff polling in LIVE mode only when order is pending
  useEffect(() => {
    if (demoMode || !order || order.status !== 'pending') return;
    const delay = getPollBackoffDelayMs(pollAttempt);
    if (delay === null) return;

    const timer = window.setTimeout(async () => {
      const res = await fetchOrderStatusByCode(order.order_code);
      if (res.order) {
        setOrder(res.order);
        if (res.order.status === 'paid') {
          navigate(`/thanh-toan/ket-qua?orderCode=${res.order.order_code}`);
          return;
        }
      }
      setPollAttempt((a) => a + 1);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [demoMode, order, pollAttempt, navigate]);

  if (!course || course.price_vnd <= 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <EmptyState
          title="Khóa học chưa sẵn sàng thanh toán"
          description="Khóa học bạn chọn hiện chưa có mức học phí hợp lệ hoặc đang trong giai đoạn biên soạn."
          action={
            <Link to="/khoa-hoc" className="px-5 py-2.5 text-sm font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm">
              Xem danh mục khóa học
            </Link>
          }
        />
      </div>
    );
  }

  const handleCreateLiveOrder = async () => {
    setError(null);
    setMessage(null);
    if (!user) {
      navigate(`/dang-nhap?next=${encodeURIComponent(`/thanh-toan?course=${course.slug}`)}`);
      return;
    }
    setCreating(true);
    const res = await requestPayosPayment(course.id);
    setCreating(false);
    if (!res.ok || !res.order) {
      setError(res.error || 'Chưa thể khởi tạo yêu cầu thanh toán.');
      return;
    }
    setOrder(res.order);
    setPollAttempt(0);
    setMessage('Đã tạo đơn hàng chờ thanh toán. Vui lòng quét mã VietQR để hoàn tất.');
  };

  // Button "Tôi đã chuyển khoản" strictly REFRESHES order status from server — NEVER sets paid
  const handleRefreshStatus = async () => {
    setError(null);
    if (demoMode) {
      setMessage(
        'Trạng thái vẫn là "Chờ thanh toán" (DEMO). Giao diện không tự chuyển sang đã thanh toán; trong hệ thống thật, chỉ webhook PayOS có chữ ký hợp lệ mới mở quyền học.'
      );
      return;
    }
    if (!order) return;
    setRefreshing(true);
    const res = await fetchOrderStatusByCode(order.order_code);
    setRefreshing(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    if (res.order) {
      setOrder(res.order);
      if (res.order.status === 'paid') {
        navigate(`/thanh-toan/ket-qua?orderCode=${res.order.order_code}`);
      } else {
        setMessage('Hệ thống chưa nhận được xác nhận thanh toán từ PayOS. Vui lòng đợi ít phút và kiểm tra lại.');
      }
    }
  };

  const statusMeta = ORDER_STATUS_META[order?.status || 'pending'];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-16">
      <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#183B37]">
        Xác nhận đăng ký & Thanh toán
      </h1>
      <p className="mt-2 text-sm text-[#5A605B]">
        Quyền học được kích hoạt sau khi hệ thống nhận và xác thực thông báo thanh toán từ PayOS.
      </p>

      {demoMode && (
        <AlertBanner tone="warning" title="DEMO — không phát sinh thanh toán" className="mt-6">
          Ứng dụng chưa cấu hình biến môi trường Supabase / PayOS. Mã QR bên dưới chỉ mang tính minh họa
          giao diện và đã được vô hiệu hóa giao dịch thật.
        </AlertBanner>
      )}

      {error && <AlertBanner tone="error" className="mt-6">{error}</AlertBanner>}
      {message && <AlertBanner tone="info" className="mt-6">{message}</AlertBanner>}

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Order Summary */}
        <Surface className="lg:col-span-6 p-6 sm:p-8">
          <p className="text-xs text-[#5A605B]">Thông tin đơn hàng</p>
          <h2 className="mt-1 font-display text-2xl font-medium text-[#282C29]">{course.title}</h2>
          <p className="mt-1 text-sm text-[#5A605B]">{course.subtitle}</p>

          <dl className="mt-6 space-y-3 py-5 border-y border-[#282C29]/10 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[#5A605B]">Mã đơn</dt>
              <dd className="font-mono font-medium text-[#282C29] tabular-nums">
                {order ? order.order_code : demoMode ? 'DEMO-100058' : 'Cấp khi tạo đơn'}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#5A605B]">Trạng thái</dt>
              <dd className={`text-xs font-medium px-2 py-0.5 rounded-sm ${statusMeta.className}`}>
                {statusMeta.label}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#5A605B]">Số tiền (VND)</dt>
              <dd className="font-mono text-lg font-medium text-[#183B37] tabular-nums">
                {formatVnd(order ? order.amount_vnd : course.price_vnd)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#5A605B]">Thời hạn truy cập</dt>
              <dd className="font-medium text-[#282C29] tabular-nums">{course.access_days} ngày</dd>
            </div>
            {order?.expires_at && (
              <div className="flex justify-between gap-4">
                <dt className="text-[#5A605B]">Hạn hiệu lực QR</dt>
                <dd className="font-mono text-xs text-[#282C29] tabular-nums">
                  {formatDateTimeVN(order.expires_at)}
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-6 flex items-start gap-2.5 text-xs text-[#5A605B] leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#183B37] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Giá thanh toán luôn được máy chủ lấy trực tiếp từ cơ sở dữ liệu khóa học (không tin dữ liệu
              giá từ trình duyệt).
            </span>
          </div>

          <div className="mt-6 space-y-3">
            {!demoMode && !order && (
              <Button size="lg" className="w-full" onClick={() => void handleCreateLiveOrder()} disabled={creating}>
                {creating ? 'Đang tạo yêu cầu PayOS...' : 'Tạo mã VietQR thanh toán'}
              </Button>
            )}

            <Button
              size="md"
              variant="secondary"
              className="w-full"
              onClick={() => void handleRefreshStatus()}
              disabled={refreshing}
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
              Tôi đã chuyển khoản (Kiểm tra trạng thái)
            </Button>

            <div className="flex items-center justify-between text-xs pt-2">
              <Link to={`/thanh-toan/huy?orderCode=${order?.order_code || 'DEMO'}`} className="text-[#5A605B] hover:text-[#9B362A]">
                Hủy & quay lại
              </Link>
              <Link to={`/thanh-toan/ket-qua?orderCode=${order?.order_code || '100058'}`} className="text-[#183B37] hover:underline">
                Trang tra cứu đơn hàng
              </Link>
            </div>
          </div>
        </Surface>

        {/* QR Code Area */}
        <Surface className="lg:col-span-6 p-6 sm:p-8 flex flex-col items-center text-center">
          <p className="text-xs font-medium text-[#5A605B]">Mã VietQR (qua PayOS Payment Requests)</p>
          <div className="relative mt-5 p-4 border border-[#282C29]/15 bg-[#FFFFFF] inline-block">
            {demoMode ? (
              <div className="relative">
                <div className="opacity-35 grayscale select-none pointer-events-none">
                  <QRCodeSVG value={DEMO_QR_PAYLOAD} size={220} level="M" />
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="bg-[#282C29]/92 text-[#F5F1E8] px-3 py-1.5 text-[11px] font-medium tracking-[0.06em] rotate-[-10deg] whitespace-nowrap shadow-sm">
                    DEMO · KHÔNG THANH TOÁN
                  </span>
                </div>
              </div>
            ) : order?.qr_code ? (
              <QRCodeSVG value={order.qr_code} size={220} level="M" />
            ) : (
              <div className="w-[220px] h-[220px] flex items-center justify-center text-xs text-[#5A605B] px-4">
                Nhấn “Tạo mã VietQR thanh toán” để máy chủ cấp payload QR từ PayOS.
              </div>
            )}
          </div>

          {!demoMode && order?.checkout_url && isSafeHttpUrl(order.checkout_url) && (
            <a
              href={order.checkout_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm hover:bg-[#122D2A]"
            >
              Mở trang thanh toán PayOS
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          )}

          <p className="mt-5 text-xs text-[#5A605B] max-w-sm leading-relaxed">
            Không sử dụng ảnh chụp màn hình hoặc tham số URL để xác nhận đã thanh toán. Mọi đơn hàng được
            đối soát tự động qua chữ ký HMAC-SHA256 từ webhook PayOS.
          </p>
        </Surface>
      </div>
    </div>
  );
}
