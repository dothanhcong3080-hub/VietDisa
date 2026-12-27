import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import { PWAInstallButton } from '../navigation/PWAInstallButton';

const NAV_LINKS = [
  { to: '/khoa-hoc', label: 'Khóa học' },
  { to: '/thu-vien', label: 'Thư viện' },
  { to: '/cong-dong', label: 'Cộng đồng' },
];

export function PublicLayout({ children }: { children?: React.ReactNode }) {
  const { user, demoMode } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardPath =
    user?.profile.role === 'admin' || user?.profile.role === 'instructor'
      ? '/quan-tri'
      : '/hoc-vien';

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F1E8] text-[#282C29]">
      {/* Strict 3-zone top navigation bar */}
      <header className="sticky top-0 z-40 bg-[#F5F1E8]/95 backdrop-blur-sm border-b border-[#282C29]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line wordmark */}
          <Link
            to="/"
            className="font-display text-lg font-semibold tracking-[0.08em] text-[#183B37] whitespace-nowrap shrink-0"
          >
            VIETDISA SPACE
          </Link>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-8 text-sm font-medium text-[#5A605B]"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b ${
                    isActive
                      ? 'text-[#183B37] border-[#183B37]'
                      : 'border-transparent hover:text-[#183B37] hover:border-[#183B37]/40'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="hidden md:flex items-center shrink-0">
            <Link
              to={user ? dashboardPath : '/dang-nhap'}
              className="inline-flex items-center justify-center px-5 py-2 text-sm font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm hover:bg-[#122D2A] transition-colors whitespace-nowrap shrink-0"
            >
              {user ? 'Không gian học' : 'Đăng nhập'}
            </Link>
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#282C29] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile navigation drawer */}
        {mobileOpen && (
          <nav
            aria-label="Điều hướng di động"
            className="md:hidden border-t border-[#282C29]/12 bg-[#FFFEFA] px-4 py-4 space-y-1"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block py-3 px-2 text-sm font-medium border-b border-[#282C29]/8 ${
                    isActive ? 'text-[#183B37]' : 'text-[#5A605B]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 flex flex-col gap-3">
              <Link
                to={user ? dashboardPath : '/dang-nhap'}
                onClick={() => setMobileOpen(false)}
                className="w-full text-center py-3 text-sm font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm"
              >
                {user ? 'Không gian học' : 'Đăng nhập'}
              </Link>
              <PWAInstallButton compact />
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">{children ?? <Outlet />}</main>

      <footer className="border-t border-[#282C29]/12 bg-[#EBE4D6]/60 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5">
              <p className="font-display text-lg font-semibold tracking-[0.06em] text-[#183B37]">
                VIETDISA SPACE
              </p>
              <p className="mt-3 text-sm text-[#5A605B] leading-relaxed max-w-sm">
                Hiểu để trân trọng – Học để thực hành – Thực hành để tiếp nối.
                Không gian học tập đa lĩnh vực về di sản văn hóa Việt Nam.
              </p>
              {demoMode && (
                <p className="mt-4 text-xs text-[#664A15]">
                  Bản xem trước vận hành với dữ liệu minh họa (chưa kết nối Supabase/PayOS).
                </p>
              )}
              <div className="mt-5">
                <PWAInstallButton compact />
              </div>
            </div>

            <div className="md:col-span-3">
              <p className="text-sm font-semibold text-[#282C29] mb-3">Khám phá</p>
              <ul className="space-y-2.5 text-sm text-[#5A605B]">
                <li><Link to="/khoa-hoc" className="hover:text-[#183B37]">Danh mục khóa học</Link></li>
                <li><Link to="/khoa-hoc/thanh-am-tu-tai" className="hover:text-[#183B37]">Thanh Âm & Tự Tại</Link></li>
                <li><Link to="/thu-vien" className="hover:text-[#183B37]">Thư viện tri thức</Link></li>
                <li><Link to="/cong-dong" className="hover:text-[#183B37]">Bạn học VietDisa</Link></li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <p className="text-sm font-semibold text-[#282C29] mb-3">Thông tin & Liên hệ</p>
              <ul className="space-y-2.5 text-sm text-[#5A605B]">
                <li>Công ty TNHH Đầu tư và Phát triển Di sản Việt (VietDisa)</li>
                <li>Điều khoản sử dụng · Chính sách bảo mật dữ liệu học viên</li>
                <li>Lưu ý: Nội dung thực hành giọng nói mang tính giáo dục, không thay thế tư vấn y khoa.</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#282C29]/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[#5A605B]">
            <span>© 2026 VietDisa Space. Múi giờ chuẩn Asia/Ho_Chi_Minh.</span>
            <Link to="/offline" className="hover:text-[#183B37]">Trạng thái ứng dụng ngoại tuyến</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
