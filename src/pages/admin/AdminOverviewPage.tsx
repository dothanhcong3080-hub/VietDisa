import { Link } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';
import { useAppData } from '../../features/learning/dataService';
import { formatDateTimeVN, formatVnd } from '../../lib/formatters';
import { ORDER_STATUS_META, SUBMISSION_STATUS_META } from '../../types/domain';
import { Surface } from '../../components/ui/Primitives';

export function AdminOverviewPage() {
  const { user } = useAuth();
  const { courses, directoryUsers, orders, submissions } = useAppData();

  const isAdmin = user?.profile.role === 'admin';
  const visibleCourses = isAdmin
    ? courses
    : courses.filter((c) => c.instructor_id === user?.id);
  const visibleCourseIds = new Set(visibleCourses.map((c) => c.id));
  const visibleSubmissions = isAdmin
    ? submissions
    : submissions.filter((s) => visibleCourseIds.has(s.course_id));

  const publishedCount = visibleCourses.filter((c) => c.is_published).length;
  const pendingOrders = orders.filter((o) => o.status === 'pending').length;
  const paidRevenue = orders
    .filter((o) => o.status === 'paid')
    .reduce((sum, o) => sum + o.amount_vnd, 0);
  const pendingSubmissions = visibleSubmissions.filter(
    (s) => s.status === 'submitted' || s.status === 'reviewing'
  ).length;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-[#A7674C] font-medium">
          {isAdmin ? 'Không gian quản trị (Admin)' : 'Không gian giảng viên'}
        </p>
        <h1 className="mt-1 font-display text-3xl font-medium text-[#183B37]">
          Tổng quan vận hành
        </h1>
        <p className="mt-1 text-sm text-[#5A605B]">
          {isAdmin
            ? 'Theo dõi người dùng, khóa học, đơn hàng PayOS và hàng đợi phản hồi bài tập.'
            : 'Chỉ hiển thị khóa học và bài nộp thuộc quyền phụ trách của bạn.'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {isAdmin && (
          <Surface className="p-5">
            <p className="text-xs text-[#5A605B]">Người dùng</p>
            <p className="mt-2 font-mono text-2xl font-medium text-[#282C29] tabular-nums">
              {directoryUsers.length}
            </p>
          </Surface>
        )}
        <Surface className="p-5">
          <p className="text-xs text-[#5A605B]">Khóa đang xuất bản</p>
          <p className="mt-2 font-mono text-2xl font-medium text-[#183B37] tabular-nums">
            {publishedCount}
          </p>
        </Surface>
        {isAdmin && (
          <Surface className="p-5">
            <p className="text-xs text-[#5A605B]">Đơn chờ thanh toán</p>
            <p className="mt-2 font-mono text-2xl font-medium text-[#8C631C] tabular-nums">
              {pendingOrders}
            </p>
          </Surface>
        )}
        {isAdmin && (
          <Surface className="p-5">
            <p className="text-xs text-[#5A605B]">Doanh thu đã xác thực</p>
            <p className="mt-2 font-mono text-xl font-medium text-[#1F5B42] tabular-nums">
              {formatVnd(paidRevenue)}
            </p>
          </Surface>
        )}
        <Surface className="p-5">
          <p className="text-xs text-[#5A605B]">Bài tập chờ chấm</p>
          <p className="mt-2 font-mono text-2xl font-medium text-[#A7674C] tabular-nums">
            {pendingSubmissions}
          </p>
        </Surface>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Surface className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-medium text-[#282C29]">Bài nộp gần nhất</h2>
            <Link to="/quan-tri/bai-nop" className="text-xs font-medium text-[#183B37] hover:underline">
              Mở hàng đợi
            </Link>
          </div>
          <div className="divide-y divide-[#282C29]/10">
            {visibleSubmissions.slice(0, 4).map((s) => {
              const meta = SUBMISSION_STATUS_META[s.status];
              return (
                <div key={s.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#282C29] truncate">{s.original_filename}</p>
                    <p className="text-xs text-[#5A605B] tabular-nums">{formatDateTimeVN(s.created_at)}</p>
                  </div>
                  <span className={`px-2 py-0.5 text-xs font-medium rounded-sm shrink-0 ${meta.className}`}>
                    {meta.label}
                  </span>
                </div>
              );
            })}
          </div>
        </Surface>

        {isAdmin && (
          <Surface className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-medium text-[#282C29]">Đơn hàng gần nhất</h2>
              <Link to="/quan-tri/don-hang" className="text-xs font-medium text-[#183B37] hover:underline">
                Xem toàn bộ
              </Link>
            </div>
            <div className="divide-y divide-[#282C29]/10">
              {orders.slice(0, 4).map((o) => {
                const meta = ORDER_STATUS_META[o.status];
                return (
                  <div key={o.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-sm font-medium text-[#282C29] tabular-nums">{o.order_code}</p>
                      <p className="font-mono text-xs text-[#5A605B] tabular-nums">{formatVnd(o.amount_vnd)}</p>
                    </div>
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-sm shrink-0 ${meta.className}`}>
                      {meta.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </Surface>
        )}
      </div>
    </div>
  );
}
