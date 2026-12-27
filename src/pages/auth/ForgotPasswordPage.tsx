import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';
import { forgotPasswordSchema } from '../../lib/validators';
import { AlertBanner, Button, FieldLabel, Surface } from '../../components/ui/Primitives';

export function ForgotPasswordPage() {
  const { resetPassword, demoMode } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSent(false);
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Email chưa hợp lệ.');
      return;
    }
    const res = await resetPassword(parsed.data.email);
    if (!res.ok) setError(res.error || 'Chưa thể gửi liên kết đặt lại mật khẩu.');
    else setSent(true);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 lg:py-20">
      <div className="text-center mb-8">
        <h1 className="font-display text-3xl font-medium text-[#282C29]">Khôi phục mật khẩu</h1>
        <p className="mt-2 text-sm text-[#5A605B]">
          Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu từ Supabase Auth.
        </p>
      </div>

      <Surface className="p-6 sm:p-8">
        {demoMode && (
          <AlertBanner tone="warning" className="mb-5">
            Chế độ minh họa không gửi email khôi phục thật.
          </AlertBanner>
        )}
        {error && <AlertBanner tone="error" className="mb-5">{error}</AlertBanner>}
        {sent && (
          <AlertBanner tone="success" className="mb-5">
            Nếu email tồn tại trong hệ thống, liên kết đặt lại mật khẩu đã được gửi.
          </AlertBanner>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
          <div>
            <FieldLabel htmlFor="fp-email" required>Email</FieldLabel>
            <input
              id="fp-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ban@example.vn"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F5F1E8]/50 border border-[#282C29]/20 rounded-sm focus:border-[#183B37] focus:outline-none"
            />
          </div>
          <Button type="submit" size="lg" className="w-full">
            Gửi liên kết đặt lại
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-[#5A605B]">
          <Link to="/dang-nhap" className="text-[#183B37] hover:underline">
            Quay lại đăng nhập
          </Link>
        </p>
      </Surface>
    </div>
  );
}
