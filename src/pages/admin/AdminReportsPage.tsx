import { useAppData } from '../../features/learning/dataService';
import { formatVnd } from '../../lib/formatters';
import { CATEGORY_LABELS } from '../../types/domain';
import { Surface } from '../../components/ui/Primitives';

export function AdminReportsPage() {
  const { courses, orders, enrollments, submissions } = useAppData();

  const paidOrders = orders.filter((o) => o.status === 'paid');
  const totalRevenue = paidOrders.reduce((s, o) => s + o.amount_vnd, 0);
  const reviewedCount = submissions.filter(
    (s) => s.status === 'accepted' || s.status === 'needs_revision'
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium text-[#183B37]">Báo cáo cơ bản</h1>
        <p className="mt-1 text-sm text-[#5A605B]">
          Tổng hợp chỉ số vận hành từ dữ liệu hiện có (Dữ liệu minh họa khi chưa kết nối Supabase).
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Surface className="p-5">
          <p className="text-xs text-[#5A605B]">Tổng doanh thu đã xác thực</p>
          <p className="mt-2 font-mono text-2xl font-medium text-[#1F5B42] tabular-nums">
            {formatVnd(totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-[#5A605B] tabular-nums">{paidOrders.length} đơn paid</p>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs text-[#5A605B]">Lượt ghi danh đang hoạt động</p>
          <p className="mt-2 font-mono text-2xl font-medium text-[#183B37] tabular-nums">
            {enrollments.filter((e) => e.status === 'active').length}
          </p>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs text-[#5A605B]">Tỷ lệ bài nộp đã phản hồi</p>
          <p className="mt-2 font-mono text-2xl font-medium text-[#282C29] tabular-nums">
            {reviewedCount}/{submissions.length}
          </p>
        </Surface>
      </div>

      <Surface className="p-6">
        <h2 className="font-display text-lg font-medium text-[#282C29] mb-4">Phân bổ khóa học theo lĩnh vực</h2>
        <div className="space-y-3">
          {courses.map((c) => {
            const count = enrollments.filter((e) => e.course_id === c.id).length;
            return (
              <div key={c.id} className="flex items-center justify-between py-2 border-b border-[#282C29]/8 text-sm">
                <div>
                  <span className="font-medium text-[#282C29]">{c.title}</span>
                  <span className="ml-2 text-xs text-[#5A605B]">· {CATEGORY_LABELS[c.category]}</span>
                </div>
                <span className="font-mono text-xs tabular-nums text-[#183B37]">
                  {count} ghi danh
                </span>
              </div>
            );
          })}
        </div>
      </Surface>
    </div>
  );
}
