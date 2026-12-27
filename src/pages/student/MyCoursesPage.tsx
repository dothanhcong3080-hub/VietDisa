import { Link } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';
import { useAppData } from '../../features/learning/dataService';
import { calculateCourseProgress } from '../../lib/progress';
import { formatDateVN } from '../../lib/formatters';
import { EmptyState, SafeImage, Surface } from '../../components/ui/Primitives';

export function MyCoursesPage() {
  const { user } = useAuth();
  const { enrollments, courses, lessons } = useAppData();

  const myEnrollments = enrollments.filter((e) => e.user_id === user?.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium text-[#183B37]">Khóa học của tôi</h1>
        <p className="mt-1 text-sm text-[#5A605B]">
          Các khóa học đã được cấp quyền truy cập trong tài khoản của bạn.
        </p>
      </div>

      {myEnrollments.length === 0 ? (
        <EmptyState
          title="Chưa có khóa học đang hoạt động"
          description="Khi đơn thanh toán được PayOS xác thực, khóa học sẽ xuất hiện tự động tại đây."
          action={
            <Link to="/khoa-hoc" className="px-5 py-2.5 text-sm font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm">
              Khám phá danh mục
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {myEnrollments.map((enr) => {
            const course = courses.find((c) => c.id === enr.course_id);
            if (!course) return null;
            const courseLessons = lessons
              .filter((l) => l.course_id === course.id && l.is_published)
              .sort((a, b) => a.sort_order - b.sort_order);
            const prog = calculateCourseProgress(enr.completed_lesson_ids, courseLessons);
            const targetLesson =
              courseLessons.find((l) => l.id === enr.last_lesson_id) || courseLessons[0];

            return (
              <Surface key={enr.id} className="overflow-hidden flex flex-col">
                <div className="aspect-[16/9] bg-[#EBE4D6]">
                  <SafeImage
                    src={course.cover_image_url}
                    alt={course.title}
                    fallbackTitle={course.title}
                    className="w-full h-full"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <p className="text-xs text-[#5A605B]">
                    {enr.status === 'active' ? 'Đang có hiệu lực' : 'Đã hết hạn'} · Hạn {formatDateVN(enr.access_until)}
                  </p>
                  <h2 className="mt-2 font-display text-xl font-medium text-[#282C29]">{course.title}</h2>
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-[#5A605B] mb-1.5 tabular-nums">
                      <span>Tiến độ</span>
                      <span>
                        {prog.completedCount}/{prog.totalPublished} bài ({prog.percent}%)
                      </span>
                    </div>
                    <div className="h-2 bg-[#EBE4D6]">
                      <div className="h-full bg-[#183B37]" style={{ width: `${prog.percent}%` }} />
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#282C29]/10 flex items-center justify-between gap-3">
                    {targetLesson ? (
                      <Link
                        to={`/hoc-vien/hoc/${course.id}/${targetLesson.id}`}
                        className="px-4 py-2 text-xs font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm"
                      >
                        Vào không gian học
                      </Link>
                    ) : (
                      <span className="text-xs text-[#5A605B]">Chưa có bài học</span>
                    )}
                    <Link to="/hoc-vien/bai-tap" className="text-xs text-[#183B37] hover:underline">
                      Nộp bài tập
                    </Link>
                  </div>
                </div>
              </Surface>
            );
          })}
        </div>
      )}
    </div>
  );
}
