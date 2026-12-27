import { WifiOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AlertBanner, Button } from '../../components/ui/Primitives';

export function OfflinePage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <div className="w-12 h-12 mx-auto flex items-center justify-center border border-[#282C29]/15 bg-[#FFFEFA] text-[#183B37]">
        <WifiOff className="w-5 h-5" aria-hidden="true" />
      </div>
      <h1 className="mt-6 font-display text-3xl font-medium text-[#282C29]">
        Kết nối Internet tạm gián đoạn
      </h1>
      <p className="mt-3 text-sm sm:text-base text-[#5A605B] leading-relaxed">
        Để bảo vệ quyền riêng tư và tính toàn vẹn dữ liệu, VietDisa Space chỉ lưu bộ nhớ đệm cho khung giao
        diện công khai và tài nguyên tĩnh.
      </p>
      <AlertBanner tone="info" title="Các tác vụ cần kết nối Internet" className="mt-8 text-left">
        Đăng nhập, xem bài học trả phí, phát video/âm thanh bảo vệ, nộp bài tập thực hành, tạo đơn thanh
        toán PayOS và tra cứu mã VietQR đều không được lưu ngoại tuyến.
      </AlertBanner>
      <div className="mt-8 flex justify-center gap-4">
        <Button onClick={() => window.location.reload()}>Thử kết nối lại</Button>
        <Link to="/" className="inline-flex items-center px-5 py-2.5 text-sm font-medium border border-[#282C29]/20 bg-[#FFFEFA] text-[#282C29] rounded-sm">
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}
