import { Link, useSearchParams } from 'react-router-dom';
import { AlertBanner } from '../../components/ui/Primitives';

export function PaymentCancelPage() {
  const [params] = useSearchParams();
  const orderCode = params.get('orderCode');

  return (
    <div className="max-w-xl mx-auto px-4 py-16 lg:py-24">
      <h1 className="font-display text-3xl font-medium text-[#282C29]">Đã tạm dừng thanh toán</h1>
      <p className="mt-3 text-sm sm:text-base text-[#5A605B] leading-relaxed">
        Bạn đã quay lại trước khi hoàn tất giao dịch{orderCode ? ` cho mã đơn ${orderCode}` : ''}. Trạng thái
        đơn hàng không bị thay đổi thành đã thanh toán.
      </p>
      <AlertBanner tone="info" className="mt-6">
        Nếu trước đó bạn đã chuyển khoản nhầm, hệ thống sẽ tự động cập nhật ngay khi nhận thông báo hợp lệ
        từ PayOS hoặc bạn có thể kiểm tra trong mục Đơn hàng.
      </AlertBanner>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to="/khoa-hoc/thanh-am-tu-tai"
          className="px-5 py-2.5 text-sm font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm"
        >
          Quay lại khóa học
        </Link>
        <Link
          to="/hoc-vien/don-hang"
          className="px-5 py-2.5 text-sm font-medium border border-[#282C29]/20 bg-[#FFFEFA] text-[#282C29] rounded-sm"
        >
          Lịch sử đơn hàng
        </Link>
      </div>
    </div>
  );
}
