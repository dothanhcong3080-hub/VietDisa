import { WifiOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 sm:right-auto z-50 flex items-center justify-between gap-4 bg-[#282C29] text-[#F5F1E8] px-4 py-2.5 text-xs border border-[#B69A63]/40"
    >
      <span className="flex items-center gap-2">
        <WifiOff className="w-3.5 h-3.5 text-[#B69A63] shrink-0" aria-hidden="true" />
        Đang ngoại tuyến — chỉ hiển thị khung giao diện đã lưu.
      </span>
      <Link to="/offline" className="underline text-[#B69A63] whitespace-nowrap shrink-0">
        Chi tiết
      </Link>
    </div>
  );
}
