import React, { useState } from 'react';
import { useAuth } from '../../features/auth/AuthContext';
import { useAppData } from '../../features/learning/dataService';
import { profileSchema } from '../../lib/validators';
import { AlertBanner, Button, FieldLabel, Surface } from '../../components/ui/Primitives';

export function ProfilePage() {
  const { user, updateLocalProfile } = useAuth();
  const { updateProfile } = useAppData();

  const [fullName, setFullName] = useState(user?.profile.full_name || '');
  const [phone, setPhone] = useState(user?.profile.phone || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setSaved(false);
    const parsed = profileSchema.safeParse({ fullName, phone });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Thông tin chưa hợp lệ.');
      return;
    }
    setSaving(true);
    const res = await updateProfile(user.id, parsed.data.fullName, parsed.data.phone);
    setSaving(false);
    if (!res.ok) {
      setError(res.error || 'Không thể lưu hồ sơ.');
      return;
    }
    updateLocalProfile({ full_name: parsed.data.fullName, phone: parsed.data.phone || null });
    setSaved(true);
  };

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium text-[#183B37]">Hồ sơ cá nhân</h1>
        <p className="mt-1 text-sm text-[#5A605B]">
          Email được đồng bộ từ Supabase Auth. Vai trò tài khoản được bảo vệ bởi máy chủ.
        </p>
      </div>

      <Surface className="p-6 sm:p-8">
        {error && <AlertBanner tone="error" className="mb-4">{error}</AlertBanner>}
        {saved && <AlertBanner tone="success" className="mb-4">Đã lưu thay đổi hồ sơ.</AlertBanner>}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <FieldLabel htmlFor="prof-email">Email (chỉ đọc)</FieldLabel>
            <input
              id="prof-email"
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full px-3.5 py-2.5 text-sm bg-[#EBE4D6]/60 border border-[#282C29]/15 text-[#5A605B] rounded-sm"
            />
          </div>
          <div>
            <FieldLabel htmlFor="prof-name" required>Họ và tên</FieldLabel>
            <input
              id="prof-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F5F1E8]/50 border border-[#282C29]/20 rounded-sm focus:border-[#183B37] focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel htmlFor="prof-phone">Số điện thoại</FieldLabel>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0901234567"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F5F1E8]/50 border border-[#282C29]/20 rounded-sm focus:border-[#183B37] focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel htmlFor="prof-role">Vai trò (chỉ xem)</FieldLabel>
            <input
              id="prof-role"
              type="text"
              value={user?.profile.role || 'student'}
              disabled
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#EBE4D6]/60 border border-[#282C29]/15 text-[#5A605B] rounded-sm"
            />
          </div>

          <Button type="submit" disabled={saving}>
            {saving ? 'Đang lưu...' : 'Lưu thông tin'}
          </Button>
        </form>
      </Surface>
    </div>
  );
}
