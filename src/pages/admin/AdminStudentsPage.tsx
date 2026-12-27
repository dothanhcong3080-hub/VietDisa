import { useState } from 'react';
import { useAuth } from '../../features/auth/AuthContext';
import { useAppData } from '../../features/learning/dataService';
import { formatDateVN } from '../../lib/formatters';
import type { UserRole } from '../../types/database';
import { AlertBanner, Surface } from '../../components/ui/Primitives';

export function AdminStudentsPage() {
  const { user, demoMode } = useAuth();
  const { directoryUsers, updateDemoUserRole } = useAppData();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');

  const isAdmin = user?.profile.role === 'admin';
  const filtered = directoryUsers.filter((u) => {
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      u.full_name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q);
    return matchRole && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium text-[#183B37]">Học viên & Vai trò</h1>
        <p className="mt-1 text-sm text-[#5A605B]">
          Danh sách tài khoản học viên và phân quyền (student / instructor / admin).
        </p>
      </div>

      {isAdmin && (
        <AlertBanner tone="info">
          Trong chế độ Live, việc thay đổi vai trò phải thực hiện qua hàm máy chủ / quyền admin trên Supabase,
          không cho phép tài khoản tự nâng quyền từ phía trình duyệt.
        </AlertBanner>
      )}

      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex flex-wrap gap-2">
          {(['all', 'student', 'instructor', 'admin'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`px-3.5 py-2 text-xs font-medium rounded-sm border cursor-pointer ${
                roleFilter === r
                  ? 'bg-[#183B37] text-[#F5F1E8] border-[#183B37]'
                  : 'bg-[#FFFEFA] text-[#5A605B] border-[#282C29]/15'
              }`}
            >
              {r === 'all' ? 'Tất cả' : r}
            </button>
          ))}
        </div>
        <div className="w-full sm:w-64">
          <label htmlFor="student-search" className="sr-only">Tìm học viên</label>
          <input
            id="student-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tên hoặc email..."
            className="w-full px-3 py-2 text-sm bg-[#FFFEFA] border border-[#282C29]/18 rounded-sm"
          />
        </div>
      </div>

      <Surface className="overflow-x-auto">
        <table className="w-full text-sm text-left min-w-[680px]">
          <thead className="border-b border-[#282C29]/12 text-xs text-[#5A605B] bg-[#F5F1E8]/50">
            <tr>
              <th className="py-3 px-4 font-medium">Họ tên</th>
              <th className="py-3 px-4 font-medium">Email</th>
              <th className="py-3 px-4 font-medium text-right">Khóa đã ghi danh</th>
              <th className="py-3 px-4 font-medium">Ngày tham gia</th>
              <th className="py-3 px-4 font-medium">Vai trò</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#282C29]/10">
            {filtered.map((u) => (
              <tr key={u.id} className="hover:bg-[#F5F1E8]/40">
                <td className="py-3.5 px-4 font-medium text-[#282C29]">{u.full_name}</td>
                <td className="py-3.5 px-4 text-[#5A605B] font-mono text-xs">{u.email}</td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#282C29]">
                  {u.enrolled_courses}
                </td>
                <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-[#5A605B]">
                  {formatDateVN(u.created_at)}
                </td>
                <td className="py-3.5 px-4">
                  {isAdmin && demoMode ? (
                    <select
                      aria-label={`Vai trò của ${u.full_name}`}
                      value={u.role}
                      onChange={(e) => updateDemoUserRole(u.id, e.target.value as UserRole)}
                      className="px-2 py-1 text-xs font-mono bg-[#F5F1E8] border border-[#282C29]/20 rounded-sm"
                    >
                      <option value="student">student</option>
                      <option value="instructor">instructor</option>
                      <option value="admin">admin</option>
                    </select>
                  ) : (
                    <span className="font-mono text-xs text-[#183B37]">{u.role}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Surface>
    </div>
  );
}
