import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';
import { registerSchema } from '../../lib/validators';
import { AlertBanner, Button, FieldLabel, Surface } from '../../components/ui/Primitives';

export function RegisterPage() {
  const { signUp, demoMode } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const parsed = registerSchema.safeParse({ fullName, email, password, confirmPassword });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Thông tin đăng ký chưa hợp lệ.');
      return;
    }
    setSubmitting(true);
    const res = await signUp(parsed.data.fullName, parsed.data.email, parsed.data.password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Chưa thể tạo tài khoản.');
      return;
    }
    setSuccess(
      res.needsEmailConfirm
        ? 'Đăng ký thành công. Vui lòng kiểm tra email để xác nhận tài khoản trước khi đăng nhập.'
        : 'Tài khoản học viên đã được khởi tạo thành công.'
    );
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 lg:py-20">
      <div className="text-center mb-8">
        <p className="font-display text-xl font-semibold tracking-[0.08em] text-[#183B37]">
          VIETDISA SPACE
        </p>
        <h1 className="mt-4 font-display text-3xl font-medium text-[#282C29]">Đăng ký học viên</h1>
        <p className="mt-2 text-sm text-[#5A605B]">
          Mọi tài khoản mới mặc định có vai trò học viên (không tự cấp quyền quản trị).
        </p>
      </div>

      <Surface className="p-6 sm:p-8">
        {demoMode && (
          <AlertBanner tone="warning" className="mb-5">
            Đang ở Chế độ minh họa: biểu mẫu chỉ kiểm tra dữ liệu đầu vào, không tạo tài khoản thật.
          </AlertBanner>
        )}
        {error && <AlertBanner tone="error" className="mb-5">{error}</AlertBanner>}
        {success && <AlertBanner tone="success" className="mb-5">{success}</AlertBanner>}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
          <div>
            <FieldLabel htmlFor="reg-name" required>Họ và tên</FieldLabel>
            <input
              id="reg-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nguyễn Minh An"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F5F1E8]/50 border border-[#282C29]/20 rounded-sm focus:border-[#183B37] focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel htmlFor="reg-email" required>Email</FieldLabel>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ban@example.vn"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F5F1E8]/50 border border-[#282C29]/20 rounded-sm focus:border-[#183B37] focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel htmlFor="reg-password" required>Mật khẩu (tối thiểu 8 ký tự)</FieldLabel>
            <input
              id="reg-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F5F1E8]/50 border border-[#282C29]/20 rounded-sm focus:border-[#183B37] focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel htmlFor="reg-confirm" required>Xác nhận mật khẩu</FieldLabel>
            <input
              id="reg-confirm"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F5F1E8]/50 border border-[#282C29]/20 rounded-sm focus:border-[#183B37] focus:outline-none"
            />
          </div>

          <Button type="submit" size="lg" className="w-full mt-2" disabled={submitting}>
            {submitting ? 'Đang gửi yêu cầu...' : 'Tạo tài khoản học viên'}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-[#5A605B]">
          Đã có tài khoản?{' '}
          <Link to="/dang-nhap" className="font-medium text-[#183B37] hover:underline">
            Đăng nhập
          </Link>
        </p>
      </Surface>
    </div>
  );
}
