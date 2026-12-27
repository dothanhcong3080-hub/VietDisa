import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  FileAudio,
  GraduationCap,
  Home,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  Receipt,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import { PWAInstallButton } from '../navigation/PWAInstallButton';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

const STUDENT_NAV: NavItem[] = [
  { to: '/hoc-vien', label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: '/hoc-vien/khoa-hoc-cua-toi', label: 'Khóa học của tôi', icon: GraduationCap },
  { to: '/hoc-vien/bai-tap', label: 'Bài tập đã nộp', icon: FileAudio },
  { to: '/hoc-vien/don-hang', label: 'Đơn hàng', icon: Receipt },
  { to: '/hoc-vien/thu-vien', label: 'Tư liệu học tập', icon: Library },
  { to: '/hoc-vien/ho-so', label: 'Hồ sơ cá nhân', icon: User },
];

const MANAGE_NAV: NavItem[] = [
  { to: '/quan-tri', label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: '/quan-tri/khoa-hoc', label: 'Quản lý khóa học', icon: BookOpen },
  { to: '/quan-tri/bai-hoc', label: 'Nội dung bài học', icon: Library },
  { to: '/quan-tri/bai-nop', label: 'Hàng đợi chấm bài', icon: ClipboardCheck },
  { to: '/quan-tri/hoc-vien', label: 'Học viên & vai trò', icon: Users },
  { to: '/quan-tri/don-hang', label: 'Đơn hàng PayOS', icon: Receipt },
  { to: '/quan-tri/bao-cao', label: 'Báo cáo cơ bản', icon: BarChart3 },
];

export function WorkspaceLayout({
  mode,
  children,
}: {
  mode: 'student' | 'manage';
  children?: React.ReactNode;
}) {
  const { user, signOut, demoMode } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isInstructor = user?.profile.role === 'instructor';
  const isAdmin = user?.profile.role === 'admin';

  // Students NEVER see admin/instructor menu items
  const items =
    mode === 'manage' && (isInstructor || isAdmin)
      ? MANAGE_NAV.filter((item) =>
          isAdmin ? true : item.to !== '/quan-tri/don-hang' && item.to !== '/quan-tri/bao-cao'
        )
      : STUDENT_NAV;

  const roleLabel =
    user?.profile.role === 'admin'
      ? 'Quản trị viên'
      : user?.profile.role === 'instructor'
      ? 'Giảng viên'
      : 'Học viên';

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const renderLinks = (onNavigate?: () => void) => (
    <div className="space-y-1">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-sm transition-colors ${
                isActive
                  ? 'bg-[#183B37] text-[#F5F1E8]'
                  : 'text-[#5A605B] hover:bg-[#282C29]/6 hover:text-[#282C29]'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.label}</span>
          </NavLink>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F1E8] text-[#282C29]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[#282C29]/12 bg-[#FFFEFA]">
        <div className="h-16 px-6 flex items-center border-b border-[#282C29]/10">
          <Link
            to="/"
            className="font-display text-base font-semibold tracking-[0.07em] text-[#183B37] whitespace-nowrap"
          >
            VIETDISA SPACE
          </Link>
        </div>

        <nav aria-label="Điều hướng không gian làm việc" className="flex-1 px-3 py-5 overflow-y-auto">
          {renderLinks()}
          <div className="mt-6 pt-5 border-t border-[#282C29]/10 space-y-1">
            <Link
              to="/"
              className="flex items-center gap-3 px-3 py-2.5 text-sm text-[#5A605B] hover:bg-[#282C29]/6 hover:text-[#282C29] rounded-sm"
            >
              <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Trang công khai</span>
            </Link>
            {(isAdmin || isInstructor) && mode === 'student' && (
              <Link
                to="/quan-tri"
                className="flex items-center gap-3 px-3 py-2.5 text-sm text-[#183B37] hover:bg-[#183B37]/8 rounded-sm font-medium"
              >
                <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Không gian giảng viên</span>
              </Link>
            )}
          </div>
        </nav>

        <div className="p-4 border-t border-[#282C29]/10 space-y-3">
          <div className="px-2">
            <p className="text-sm font-medium text-[#282C29] truncate">{user?.profile.full_name}</p>
            <p className="text-xs text-[#5A605B] truncate">
              {roleLabel} {demoMode ? '· Dữ liệu minh họa' : ''}
            </p>
          </div>
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-[#5A605B] hover:text-[#9B362A] hover:bg-[#9B362A]/6 rounded-sm cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-40 h-14 px-4 flex items-center justify-between border-b border-[#282C29]/12 bg-[#FFFEFA]">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Mở menu điều hướng"
            className="w-10 h-10 -ml-2 inline-flex items-center justify-center text-[#282C29] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link to="/" className="font-display text-sm font-semibold tracking-[0.06em] text-[#183B37]">
            VIETDISA SPACE
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            aria-label="Đăng xuất"
            className="w-10 h-10 -mr-2 inline-flex items-center justify-center text-[#5A605B] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </header>

        {/* Mobile Drawer */}
        {drawerOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-[#282C29]/45"
              onClick={() => setDrawerOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative w-72 max-w-[85vw] bg-[#FFFEFA] h-full flex flex-col border-r border-[#282C29]/15">
              <div className="h-14 px-4 flex items-center justify-between border-b border-[#282C29]/10">
                <span className="font-display text-sm font-semibold text-[#183B37]">
                  {mode === 'manage' ? 'Quản trị & Giảng dạy' : 'Không gian học viên'}
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Đóng menu"
                  className="p-2 text-[#5A605B] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3">
                {renderLinks(() => setDrawerOpen(false))}
              </div>
              <div className="p-4 border-t border-[#282C29]/10 space-y-2">
                <p className="text-xs text-[#5A605B]">{user?.profile.full_name} · {roleLabel}</p>
                <Link
                  to="/"
                  onClick={() => setDrawerOpen(false)}
                  className="block text-sm text-[#183B37] py-1.5"
                >
                  Về trang chủ
                </Link>
              </div>
            </aside>
          </div>
        )}

        <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 lg:py-8 max-w-6xl w-full mx-auto">
          {demoMode && (
            <p className="mb-5 text-xs text-[#664A15] border-b border-[#B69A63]/35 pb-2">
              Dữ liệu minh họa — Chưa kết nối Supabase/PayOS thật. Vai trò hiện tại: {roleLabel}.
            </p>
          )}
          {children ?? <Outlet />}
        </main>
      </div>
    </div>
  );
}
