import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import type { UserRole } from '../types/database';
import { EmptyState } from '../components/ui/Primitives';

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F1E8] text-sm text-[#5A605B]">
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/dang-nhap?next=${next}`} replace />;
  }

  return <>{children}</>;
}

export function RequireRole({
  allowed,
  children,
}: {
  allowed: UserRole[];
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F1E8] text-sm text-[#5A605B]">
        Đang xác minh quyền truy cập...
      </div>
    );
  }

  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/dang-nhap?next=${next}`} replace />;
  }

  if (!allowed.includes(user.profile.role)) {
    return (
      <div className="min-h-screen bg-[#F5F1E8] flex items-center justify-center px-4">
        <div className="max-w-lg w-full">
          <EmptyState
            title="Không có quyền truy cập"
            description="Khu vực này chỉ dành cho giảng viên hoặc quản trị viên được phân quyền trên máy chủ."
            action={
              <Link
                to="/hoc-vien"
                className="px-5 py-2.5 text-sm font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm"
              >
                Về không gian học viên
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
