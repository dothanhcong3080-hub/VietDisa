import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  FileText,
  List,
  Lock,
  Play,
  X,
} from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import { useAppData } from '../../features/learning/dataService';
import { formatDuration } from '../../lib/formatters';
import { calculateCourseProgress, canAccessLesson } from '../../lib/progress';
import { AlertBanner, Button, EmptyState, Surface } from '../../components/ui/Primitives';

export function LessonPlayerPage() {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getCourseById, getLessonsByCourse, getEnrollmentForUserCourse, markLessonCompleted } =
    useAppData();

  const [mobileListOpen, setMobileListOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const course = courseId ? getCourseById(courseId) : undefined;
  const courseLessons = useMemo(
    () => (course ? getLessonsByCourse(course.id).filter((l) => l.is_published) : []),
    [course, getLessonsByCourse]
  );

  const enrollment = user && course ? getEnrollmentForUserCourse(user.id, course.id) : null;
  const currentIndex = courseLessons.findIndex((l) => l.id === lessonId);
  const currentLesson = currentIndex >= 0 ? courseLessons[currentIndex] : courseLessons[0];

  const sections = useMemo(() => {
    const map = new Map<string, typeof courseLessons>();
    for (const l of courseLessons) {
      const list = map.get(l.section_title) || [];
      list.push(l);
      map.set(l.section_title, list);
    }
    return Array.from(map.entries());
  }, [courseLessons]);

  if (!course || !currentLesson) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <EmptyState
          title="Không tìm thấy bài học"
          description="Đường dẫn bài học không tồn tại hoặc khóa học chưa xuất bản nội dung."
          action={
            <Link to="/khoa-hoc" className="px-5 py-2.5 text-sm font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm">
              Xem danh mục khóa học
            </Link>
          }
        />
      </div>
    );
  }

  const allowed = canAccessLesson({
    lesson: currentLesson,
    enrollment,
    role: user?.profile.role || null,
    userId: user?.id || null,
    courseInstructorId: course.instructor_id,
  });

  const completedIds = enrollment?.completed_lesson_ids || [];
  const isCompleted = completedIds.includes(currentLesson.id);
  const progress = calculateCourseProgress(completedIds, courseLessons);
  const prevLesson = currentIndex > 0 ? courseLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < courseLessons.length - 1
      ? courseLessons[currentIndex + 1]
      : null;

  const handleMarkDone = async () => {
    if (!user || !enrollment) return;
    setSaving(true);
    setFeedbackMsg(null);
    const res = await markLessonCompleted(course.id, currentLesson.id, user.id);
    setSaving(false);
    if (res.ok) {
      setFeedbackMsg('Đã ghi nhận hoàn thành bài học.');
    } else {
      setFeedbackMsg(res.error || 'Chưa thể cập nhật tiến độ.');
    }
  };

  const renderSidebarContent = (onPick?: () => void) => (
    <div className="space-y-5">
      <div className="pb-4 border-b border-[#282C29]/10">
        <Link
          to={user ? '/hoc-vien/khoa-hoc-cua-toi' : `/khoa-hoc/${course.slug}`}
          className="inline-flex items-center gap-1.5 text-xs text-[#5A605B] hover:text-[#183B37]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Quay lại khóa học
        </Link>
        <h2 className="mt-2 font-display text-lg font-medium text-[#183B37]">{course.title}</h2>
        {enrollment && (
          <div className="mt-3">
            <div className="flex justify-between text-xs text-[#5A605B] mb-1 tabular-nums">
              <span>Tiến độ</span>
              <span>{progress.completedCount}/{progress.totalPublished} ({progress.percent}%)</span>
            </div>
            <div className="h-1.5 bg-[#EBE4D6]">
              <div className="h-full bg-[#183B37]" style={{ width: `${progress.percent}%` }} />
            </div>
          </div>
        )}
      </div>

      {sections.map(([sectionTitle, list]) => (
        <div key={sectionTitle}>
          <p className="text-xs font-semibold text-[#282C29] mb-2">{sectionTitle}</p>
          <ul className="space-y-1">
            {list.map((l) => {
              const active = l.id === currentLesson.id;
              const done = completedIds.includes(l.id);
              const lessonAllowed = canAccessLesson({
                lesson: l,
                enrollment,
                role: user?.profile.role || null,
                userId: user?.id || null,
                courseInstructorId: course.instructor_id,
              });
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onPick?.();
                      navigate(`/hoc-vien/hoc/${course.id}/${l.id}`);
                    }}
                    className={`w-full text-left flex items-start gap-2.5 px-2.5 py-2 text-xs rounded-sm cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#183B37] text-[#F5F1E8]'
                        : 'text-[#5A605B] hover:bg-[#282C29]/6 hover:text-[#282C29]'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${active ? 'text-[#B69A63]' : 'text-[#1F5B42]'}`}
                        aria-hidden="true"
                      />
                    ) : lessonAllowed ? (
                      <Circle className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-60" aria-hidden="true" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-60" aria-hidden="true" />
                    )}
                    <span className="leading-snug flex-1">{l.title}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F1E8] flex flex-col lg:flex-row">
      {/* Desktop Lesson Sidebar */}
      <aside className="hidden lg:block lg:w-80 lg:shrink-0 border-r border-[#282C29]/12 bg-[#FFFEFA] p-5 overflow-y-auto lg:h-screen lg:sticky lg:top-0">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Top Strip */}
      <div className="lg:hidden sticky top-0 z-30 h-14 px-4 flex items-center justify-between bg-[#FFFEFA] border-b border-[#282C29]/12">
        <button
          type="button"
          onClick={() => setMobileListOpen(true)}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#183B37] cursor-pointer"
        >
          <List className="w-4 h-4" aria-hidden="true" />
          Danh sách bài học
        </button>
        <span className="font-mono text-xs text-[#5A605B] tabular-nums">
          {currentIndex + 1}/{courseLessons.length}
        </span>
      </div>

      {/* Mobile Drawer */}
      {mobileListOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-[#282C29]/45" onClick={() => setMobileListOpen(false)} aria-hidden="true" />
          <div className="relative w-80 max-w-[88vw] bg-[#FFFEFA] h-full p-5 overflow-y-auto">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobileListOpen(false)}
                aria-label="Đóng danh sách bài"
                className="p-1.5 text-[#5A605B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderSidebarContent(() => setMobileListOpen(false))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-12 py-8 lg:py-12 max-w-4xl mx-auto w-full">
        <p className="text-xs text-[#A7674C] font-medium">
          {currentLesson.section_title} · {formatDuration(currentLesson.duration_seconds)}
          {currentLesson.is_preview ? ' · Bài học thử' : ''}
        </p>
        <h1 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-medium text-[#183B37] leading-tight">
          {currentLesson.title}
        </h1>

        {!allowed ? (
          <Surface className="mt-8 p-8 text-center">
            <Lock className="w-8 h-8 mx-auto text-[#5A605B]" aria-hidden="true" />
            <h2 className="mt-4 font-display text-2xl font-medium text-[#282C29]">
              Bài học dành cho học viên đã đăng ký
            </h2>
            <p className="mt-2 text-sm text-[#5A605B] max-w-md mx-auto leading-relaxed">
              Vui lòng đăng nhập bằng tài khoản có quyền học hợp lệ hoặc đăng ký khóa học để mở toàn bộ
              5 phần giáo trình.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to={`/thanh-toan?course=${course.slug}`}
                className="px-5 py-2.5 text-sm font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm"
              >
                Đăng ký khóa học
              </Link>
              {!user && (
                <Link
                  to={`/dang-nhap?next=${encodeURIComponent(`/hoc-vien/hoc/${course.id}/${currentLesson.id}`)}`}
                  className="px-5 py-2.5 text-sm font-medium border border-[#282C29]/20 bg-[#FFFEFA] text-[#282C29] rounded-sm"
                >
                  Đăng nhập
                </Link>
              )}
            </div>
          </Surface>
        ) : (
          <div className="mt-7 space-y-8">
            {/* Responsive Video Placeholder / Player */}
            {currentLesson.lesson_type === 'video' && (
              <div className="aspect-video bg-[#183B37] text-[#F5F1E8] border border-[#282C29]/15 flex flex-col items-center justify-center p-6 text-center">
                {currentLesson.video_url ? (
                  <p className="text-sm">Trình phát video sẵn sàng kết nối provider ({currentLesson.video_provider}).</p>
                ) : (
                  <>
                    <div className="w-12 h-12 rounded-full border border-[#B69A63]/60 flex items-center justify-center mb-3">
                      <Play className="w-5 h-5 text-[#B69A63] ml-0.5" aria-hidden="true" />
                    </div>
                    <p className="font-display text-lg">Khung phát video bài giảng (Dữ liệu minh họa)</p>
                    <p className="mt-1.5 text-xs text-[#F5F1E8]/75 max-w-md">
                      Khi kết nối Bunny Stream / Mux / Cloudflare Stream ở chế độ Live, URL ký ngắn hạn sẽ được nạp tại đây và không bị PWA cache.
                    </p>
                  </>
                )}
              </div>
            )}

            {/* Safe Markdown content (no raw dangerouslySetInnerHTML) */}
            <Surface className="p-6 sm:p-8">
              <div className="prose prose-stone max-w-none text-sm sm:text-base leading-[1.75] text-[#282C29] [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-medium [&_h3]:text-[#183B37] [&_h3]:mt-6 [&_h3]:mb-2 [&_h3:first-child]:mt-0 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-4 [&_li]:mb-1.5 [&_blockquote]:border-y [&_blockquote]:border-[#B69A63]/40 [&_blockquote]:py-3 [&_blockquote]:px-4 [&_blockquote]:my-4 [&_blockquote]:bg-[#F5F1E8]/60 [&_blockquote]:text-sm [&_blockquote]:italic">
                <ReactMarkdown>{currentLesson.content_md}</ReactMarkdown>
              </div>
            </Surface>

            {/* Attached Resources */}
            {currentLesson.resources.length > 0 && (
              <section>
                <h2 className="font-display text-lg font-medium text-[#282C29] mb-3">Tài liệu đính kèm</h2>
                <Surface className="divide-y divide-[#282C29]/10">
                  {currentLesson.resources.map((res, idx) => (
                    <div key={idx} className="p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="w-4 h-4 text-[#183B37] shrink-0" aria-hidden="true" />
                        <span className="text-sm text-[#282C29] truncate">{res.title}</span>
                      </div>
                      <span className="text-xs text-[#5A605B] shrink-0">{res.note || res.type.toUpperCase()}</span>
                    </div>
                  ))}
                </Surface>
              </section>
            )}

            {feedbackMsg && <AlertBanner tone="success">{feedbackMsg}</AlertBanner>}

            {/* Completion + Prev/Next Bar */}
            <div className="pt-6 border-t border-[#282C29]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              {enrollment ? (
                <Button
                  variant={isCompleted ? 'secondary' : 'primary'}
                  onClick={() => void handleMarkDone()}
                  disabled={saving || isCompleted}
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  {isCompleted ? 'Đã hoàn thành bài học' : saving ? 'Đang lưu...' : 'Đánh dấu hoàn thành'}
                </Button>
              ) : (
                <Link
                  to={`/thanh-toan?course=${course.slug}`}
                  className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm"
                >
                  Đăng ký để lưu tiến độ
                </Link>
              )}

              <div className="flex items-center gap-3">
                {prevLesson && (
                  <Link
                    to={`/hoc-vien/hoc/${course.id}/${prevLesson.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#282C29]/20 bg-[#FFFEFA] text-[#282C29] rounded-sm hover:border-[#183B37]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    Bài trước
                  </Link>
                )}
                {nextLesson && (
                  <Link
                    to={`/hoc-vien/hoc/${course.id}/${nextLesson.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#282C29]/20 bg-[#FFFEFA] text-[#282C29] rounded-sm hover:border-[#183B37]"
                  >
                    Bài tiếp
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
