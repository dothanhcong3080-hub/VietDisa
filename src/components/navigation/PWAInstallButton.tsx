import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex items-center gap-2 text-xs font-medium border border-[#183B37]/25 text-[#183B37] hover:bg-[#183B37] hover:text-[#F5F1E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer rounded-sm ${
          compact ? 'px-3 py-1.5' : 'px-4 py-2'
        }`}
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        Cài đặt ứng dụng
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-2 text-xs font-medium border border-[#183B37]/25 text-[#183B37] hover:bg-[#183B37] hover:text-[#F5F1E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer rounded-sm ${
            compact ? 'px-3 py-1.5' : 'px-4 py-2'
          }`}
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          Cài đặt trên iPhone
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#282C29]/50 p-4"
          >
            <div className="bg-[#FFFEFA] border border-[#282C29]/15 max-w-sm w-full p-6">
              <div className="flex items-start justify-between gap-4">
                <h3 id="ios-install-title" className="font-display text-lg font-medium text-[#282C29]">
                  Thêm vào màn hình chính
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Đóng hướng dẫn cài đặt"
                  className="p-1 text-[#5A605B] hover:text-[#282C29] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2 text-sm text-[#5A605B] list-decimal list-inside leading-relaxed">
                <li>Nhấn biểu tượng <strong>Chia sẻ</strong> trên thanh công cụ Safari.</li>
                <li>Cuộn xuống và chọn <strong>Thêm vào MH chính</strong>.</li>
                <li>Xác nhận <strong>Thêm</strong> để mở VietDisa Space như ứng dụng.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full py-2.5 text-sm font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm cursor-pointer hover:bg-[#122D2A]"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
