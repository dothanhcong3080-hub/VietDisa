import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import { useAppData } from '../../features/learning/dataService';
import { calculateCourseProgress } from '../../lib/progress';
import { formatDateVN } from '../../lib/formatters';
import { SUBMISSION_STATUS_META } from '../../types/domain';
import { EmptyState, Surface } from '../../components/ui/Primitives';

export function StudentDashboardPage() {
  const { user } = useAuth();
  const { courses, enrollments, lessons, orders, submissions } = useAppData();

  const myEnrollments = enrollments.filter((e) => e.user_id === user?.id && e.status === 'active');
  const mySubmissions = submissions.filter((s) => s.user_id === user?.id);
  const myOrders = orders.filter((o) => o.user_id === user?.id);
  const needsReviewCount = mySubmissions.filter((s) => s.status === 'needs_revision').length;

  const primaryEnrollment = myEnrollments[0];
  const primaryCourse = primaryEnrollment
    ? courses.find((c) => c.id === primaryEnrollment.course_id)
    : undefined;
  const primaryCourseLessons = primaryCourse
    ? lessons.filter((l) => l.course_id === primaryCourse.id && l.is_published)
    : [];
  const primaryProgress = primaryEnrollment
    ? calculateCourseProgress(primaryEnrollment.completed_lesson_ids, primaryCourseLessons)
    : { completedCount: 0, totalPublished: 0, percent: 0 };
  const resumeLesson =
    primaryCourseLessons.find((l) => l.id === primaryEnrollment?.last_lesson_id) ||
    primaryCourseLessons[0];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-[#A7674C] font-medium">Không gian học viên</p>
        <h1 className="mt-1 font-display text-3xl font-medium text-[#183B37]">
          Xin chào, {user?.profile.full_name}
        </h1>
        <p className="mt-1 text-sm text-[#5A605B]">
          Dành một khoảng yên tĩnh mỗi ngày để hơi thở và sự thực hành được tiếp nối.
        </p>
      </div>

      {/* Overview Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Surface className="p-5">
          <p className="text-xs text-[#5A605B]">Khóa học của tôi</p>
          <p className="mt-2 font-mono text-2xl font-medium text-[#183B37] tabular-nums">
            {myEnrollments.length}
          </p>
          <Link to="/hoc-vien/khoa-hoc-cua-toi" className="mt-2 inline-block text-xs text-[#183B37] hover:underline">
            Xem danh sách
          </Link>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs text-[#5A605B]">Bài tập cần xem lại</p>
          <p className="mt-2 font-mono text-2xl font-medium text-[#A7674C] tabular-nums">
            {needsReviewCount}
          </p>
          <Link to="/hoc-vien/bai-tap" className="mt-2 inline-block text-xs text-[#183B37] hover:underline">
            Tổng số đã nộp: {mySubmissions.length}
          </Link>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs text-[#5A605B]">Lịch sử đơn hàng</p>
          <p className="mt-2 font-mono text-2xl font-medium text-[#282C29] tabular-nums">
            {myOrders.length}
          </p>
          <Link to="/hoc-vien/don-hang" className="mt-2 inline-block text-xs text-[#183B37] hover:underline">
            Tra cứu giao dịch
          </Link>
        </Surface>
      </div>

      {/* Continue Learning Card */}
      <section>
        <h2 className="font-display text-xl font-medium text-[#282C29] mb-4">Tiếp tục học</h2>
        {primaryCourse && resumeLesson ? (
          <Surface className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="min-w-0 flex-1">
              <p className="text-xs text-[#5A605B]">
                Hạn học đến {formatDateVN(primaryEnrollment.access_until)}
              </p>
              <h3 className="mt-1 font-display text-2xl font-medium text-[#282C29]">
                {primaryCourse.title}
              </h3>
              <p className="mt-1 text-sm text-[#5A605B] truncate">
                Bài gần nhất: {resumeLesson.title}
              </p>

              <div className="mt-4 max-w-md">
                <div className="flex justify-between text-xs text-[#5A605B] mb-1.5 tabular-nums">
                  <span>Tiến độ hoàn thành</span>
                  <span>
                    {primaryProgress.completedCount}/{primaryProgress.totalPublished} bài ({primaryProgress.percent}%)
                  </span>
                </div>
                <div className="h-2 bg-[#EBE4D6] overflow-hidden">
                  <div
                    className="h-full bg-[#183B37] transition-all duration-300"
                    style={{ width: `${primaryProgress.percent}%` }}
                  />
                </div>
              </div>
            </div>

            <Link
              to={`/hoc-vien/hoc/${primaryCourse.id}/${resumeLesson.id}`}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm hover:bg-[#122D2A] whitespace-nowrap shrink-0"
            >
              Tiếp tục bài học
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </Surface>
        ) : (
          <EmptyState
            title="Bạn chưa đăng ký khóa học nào"
            description="Hãy khám phá chương trình Thanh Âm & Tự Tại hoặc xem các bài học thử miễn phí."
            action={
              <Link
                to="/khoa-hoc"
                className="px-5 py-2.5 text-sm font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm"
              >
                Khám phá khóa học
              </Link>
            }
          />
        )}
      </section>

      {/* Recent Submissions */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-medium text-[#282C29]">Bài tập gần đây</h2>
          <Link to="/hoc-vien/bai-tap" className="text-xs font-medium text-[#183B37] hover:underline">
            Xem tất cả & Nộp bài mới
          </Link>
        </div>
        {mySubmissions.length === 0 ? (
          <EmptyState
            title="Chưa có bài nộp thực hành"
            description="Khi sẵn sàng, bạn có thể gửi bản ghi âm bài tập luyện hơi hoặc bài đọc Voice Cards để giảng viên góp ý."
          />
        ) : (
          <Surface className="divide-y divide-[#282C29]/10">
            {mySubmissions.slice(0, 3).map((sub) => {
              const meta = SUBMISSION_STATUS_META[sub.status];
              return (
                <div key={sub.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#282C29] truncate">{sub.original_filename}</p>
                    <p className="text-xs text-[#5A605B] mt-0.5 tabular-nums">
                      Nộp ngày {formatDateVN(sub.created_at)}
                      {sub.score !== null ? ` · Điểm rubric: ${sub.score}/5` : ''}
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 text-xs font-medium rounded-sm self-start sm:self-auto ${meta.className}`}>
                    {meta.label}
                  </span>
                </div>
              );
            })}
          </Surface>
        )}
      </section>
    </div>
  );
}
