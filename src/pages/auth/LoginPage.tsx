import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';
import { loginSchema } from '../../lib/validators';
import { AlertBanner, Button, FieldLabel, Surface } from '../../components/ui/Primitives';

export function LoginPage() {
  const { signIn, signInDemoRole, demoMode } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const nextPath = params.get('next');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Thông tin chưa hợp lệ.');
      return;
    }
    setSubmitting(true);
    const res = await signIn(parsed.data.email, parsed.data.password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Đăng nhập chưa thành công.');
      return;
    }
    if (nextPath && nextPath.startsWith('/')) {
      navigate(nextPath);
    } else if (res.role === 'admin' || res.role === 'instructor') {
      navigate('/quan-tri');
    } else {
      navigate('/hoc-vien');
    }
  };

  const handleDemo = (role: 'student' | 'instructor' | 'admin') => {
    signInDemoRole(role);
    if (nextPath && nextPath.startsWith('/')) {
      navigate(nextPath);
    } else if (role === 'student') {
      navigate('/hoc-vien');
    } else {
      navigate('/quan-tri');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 lg:py-20">
      <div className="text-center mb-8">
        <p className="font-display text-xl font-semibold tracking-[0.08em] text-[#183B37]">
          VIETDISA SPACE
        </p>
        <h1 className="mt-4 font-display text-3xl font-medium text-[#282C29]">Đăng nhập</h1>
        <p className="mt-2 text-sm text-[#5A605B]">
          Tiếp tục hành trình học tập và thực hành di sản Việt.
        </p>
      </div>

      <Surface className="p-6 sm:p-8">
        {error && <AlertBanner tone="error" className="mb-5">{error}</AlertBanner>}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
          <div>
            <FieldLabel htmlFor="login-email" required>Email</FieldLabel>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ban@example.vn"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F5F1E8]/50 border border-[#282C29]/20 rounded-sm focus:border-[#183B37] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="text-sm font-medium text-[#282C29]">
                Mật khẩu <span className="text-[#9B362A]" aria-hidden="true">*</span>
              </label>
              <Link to="/quen-mat-khau" className="text-xs text-[#183B37] hover:underline">
                Quên mật khẩu?
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F5F1E8]/50 border border-[#282C29]/20 rounded-sm focus:border-[#183B37] focus:outline-none"
            />
          </div>

          <Button type="submit" size="lg" className="w-full mt-2" disabled={submitting}>
            {submitting ? 'Đang xác thực...' : 'Đăng nhập'}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-[#5A605B]">
          Chưa có tài khoản?{' '}
          <Link to="/dang-ky" className="font-medium text-[#183B37] hover:underline">
            Đăng ký học viên
          </Link>
        </p>

        {demoMode && (
          <div className="mt-7 pt-6 border-t border-[#282C29]/12">
            <p className="text-xs font-medium text-[#8C631C] mb-2">
              Dữ liệu minh họa — Chọn vai trò để xem giao diện
            </p>
            <p className="text-xs text-[#5A605B] mb-3 leading-relaxed">
              Chế độ này chỉ mở dữ liệu mẫu trên trình duyệt, không tạo phiên đăng nhập thật trên máy chủ.
            </p>
            <div className="grid grid-cols-1 gap-2">
              <Button variant="secondary" size="sm" onClick={() => handleDemo('student')}>
                Xem với vai trò Học viên (Minh An)
              </Button>
              <Button variant="secondary" size="sm" onClick={() => handleDemo('instructor')}>
                Xem với vai trò Giảng viên (Đỗ Thành Công)
              </Button>
              <Button variant="secondary" size="sm" onClick={() => handleDemo('admin')}>
                Xem với vai trò Quản trị viên (Admin)
              </Button>
            </div>
          </div>
        )}
      </Surface>
    </div>
  );
}
