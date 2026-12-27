import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Lock, PlayCircle } from 'lucide-react';
import { ROADMAP_21_DAYS, VOICE_CARDS } from '../../lib/demo-data';
import { formatDuration, formatVnd } from '../../lib/formatters';
import { useAuth } from '../../features/auth/AuthContext';
import { useAppData } from '../../features/learning/dataService';
import { CATEGORY_LABELS } from '../../types/domain';
import { AlertBanner, Button, EmptyState, SafeImage } from '../../components/ui/Primitives';

export function CourseDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, demoMode } = useAuth();
  const { getCourseBySlug, getLessonsByCourse, getEnrollmentForUserCourse } = useAppData();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const course = getCourseBySlug(slug || 'thanh-am-tu-tai');
  const lessons = useMemo(
    () => (course ? getLessonsByCourse(course.id).filter((l) => l.is_published) : []),
    [course, getLessonsByCourse]
  );

  const groupedSections = useMemo(() => {
    const map = new Map<string, typeof lessons>();
    for (const l of lessons) {
      const list = map.get(l.section_title) || [];
      list.push(l);
      map.set(l.section_title, list);
    }
    return Array.from(map.entries());
  }, [lessons]);

  if (!course) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <EmptyState
          title="Không tìm thấy khóa học"
          description="Khóa học này có thể chưa được xuất bản hoặc đường dẫn không còn hiệu lực."
          action={
            <Link to="/khoa-hoc" className="px-5 py-2.5 text-sm font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm">
              Quay lại danh mục
            </Link>
          }
        />
      </div>
    );
  }

  const enrollment = user ? getEnrollmentForUserCourse(user.id, course.id) : null;
  const isEnrolled = enrollment?.status === 'active';
  const isVoiceCourse = course.slug === 'thanh-am-tu-tai';
  const firstLesson = lessons[0];
  const isAvailable = course.price_vnd > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      <Link
        to="/khoa-hoc"
        className="inline-flex items-center gap-2 text-xs font-medium text-[#5A605B] hover:text-[#183B37] mb-8"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        Quay lại danh mục khóa học
      </Link>

      {/* Hero Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-7">
          <p className="text-xs text-[#A7674C] font-medium tracking-[0.04em]">
            {CATEGORY_LABELS[course.category]} · {course.level_label} · {course.duration_label}
          </p>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-[#183B37] leading-[1.15]">
            {course.title}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#5A605B] leading-relaxed">
            {course.subtitle}
          </p>
          <p className="mt-5 text-sm sm:text-base text-[#282C29] leading-relaxed">
            {course.description}
          </p>

          <div className="mt-6 aspect-[16/10] border border-[#282C29]/12 overflow-hidden bg-[#EBE4D6]">
            <SafeImage
              src={course.cover_image_url}
              alt={course.title}
              fallbackTitle={course.title}
              className="w-full h-full"
            />
          </div>

          {/* Learning Highlights */}
          <section className="mt-12">
            <h2 className="font-display text-2xl font-medium text-[#282C29]">Bạn sẽ rèn luyện điều gì</h2>
            <ul className="mt-5 space-y-3 border-t border-[#282C29]/12 pt-5">
              {course.highlights.map((item, idx) => (
                <li key={idx} className="flex gap-3 text-sm sm:text-base text-[#5A605B] leading-relaxed">
                  <span className="font-mono text-xs text-[#B69A63] mt-1 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 5-part curriculum */}
          {groupedSections.length > 0 && (
            <section className="mt-14">
              <h2 className="font-display text-2xl font-medium text-[#282C29]">
                Cấu trúc chương trình (5 phần giáo trình gốc)
              </h2>
              <div className="mt-6 border border-[#282C29]/12 bg-[#FFFEFA] divide-y divide-[#282C29]/10">
                {groupedSections.map(([sectionTitle, sectionLessons]) => (
                  <div key={sectionTitle} className="p-5 sm:p-6">
                    <h3 className="font-display text-lg font-medium text-[#183B37]">
                      {sectionTitle}
                    </h3>
                    <ul className="mt-3 divide-y divide-[#282C29]/8">
                      {sectionLessons.map((lesson) => {
                        const accessible = lesson.is_preview || isEnrolled;
                        return (
                          <li key={lesson.id} className="py-3 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3 min-w-0">
                              {accessible ? (
                                <PlayCircle className="w-4 h-4 text-[#183B37] shrink-0" aria-hidden="true" />
                              ) : (
                                <Lock className="w-4 h-4 text-[#5A605B]/70 shrink-0" aria-hidden="true" />
                              )}
                              <span className="text-sm text-[#282C29] truncate">{lesson.title}</span>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <span className="hidden sm:inline text-xs text-[#5A605B] tabular-nums">
                                {formatDuration(lesson.duration_seconds)}
                              </span>
                              {lesson.is_preview ? (
                                <Link
                                  to={`/hoc-vien/hoc/${course.id}/${lesson.id}`}
                                  className="text-xs font-medium text-[#183B37] underline underline-offset-4 whitespace-nowrap"
                                >
                                  Học thử
                                </Link>
                              ) : isEnrolled ? (
                                <Link
                                  to={`/hoc-vien/hoc/${course.id}/${lesson.id}`}
                                  className="text-xs font-medium text-[#183B37] hover:underline whitespace-nowrap"
                                >
                                  Vào học
                                </Link>
                              ) : (
                                <span className="text-xs text-[#5A605B] whitespace-nowrap">Khóa</span>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 21-day roadmap & Voice Cards specifically for Thanh Âm & Tự Tại */}
          {isVoiceCourse && (
            <>
              <section className="mt-14">
                <h2 className="font-display text-2xl font-medium text-[#282C29]">
                  Phụ lục: Lộ trình thực hành 21 ngày
                </h2>
                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  {ROADMAP_21_DAYS.map((week) => (
                    <div key={week.week} className="bg-[#FFFEFA] border border-[#282C29]/12 p-5">
                      <p className="font-display text-base font-medium text-[#183B37]">{week.title}</p>
                      <p className="mt-2 text-xs text-[#A7674C] leading-relaxed">{week.focus}</p>
                      <ul className="mt-4 space-y-2 text-xs text-[#5A605B] leading-relaxed">
                        {week.practices.map((p, i) => (
                          <li key={i}>— {p}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              <section className="mt-14">
                <h2 className="font-display text-2xl font-medium text-[#282C29]">
                  Thẻ luyện đọc (Voice Cards)
                </h2>
                <p className="mt-2 text-sm text-[#5A605B]">
                  Các văn bản phù hợp quyền sử dụng để luyện hơi thở, ngắt nhịp và biểu đạt chân thật.
                </p>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {VOICE_CARDS.map((card) => (
                    <div key={card.id} className="bg-[#FFFEFA] border border-[#282C29]/12 p-5">
                      <p className="text-xs text-[#5A605B]">{card.genre}</p>
                      <h3 className="mt-1 font-display text-lg font-medium text-[#282C29]">{card.title}</h3>
                      <p className="mt-3 text-sm italic text-[#282C29]/85 leading-relaxed">“{card.excerpt}”</p>
                      <p className="mt-3 pt-3 border-t border-[#282C29]/8 text-xs text-[#5A605B] leading-relaxed">
                        Gợi ý thực hành: {card.practicePrompt}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* Safety disclaimer */}
          <AlertBanner tone="info" title="Lưu ý về phạm vi giáo dục" className="mt-12">
            Nội dung khóa học chỉ trình bày dưới góc độ giáo dục và thực hành giọng nói thường nhật, không
            đưa ra cam kết điều trị y khoa. Vui lòng tham khảo chuyên gia phù hợp nếu bạn gặp vấn đề kéo dài
            về sức khỏe thanh quản, hô hấp hoặc tâm lý.
          </AlertBanner>

          {/* FAQ */}
          {course.faqs.length > 0 && (
            <section className="mt-14">
              <h2 className="font-display text-2xl font-medium text-[#282C29]">Câu hỏi thường gặp</h2>
              <div className="mt-5 border-t border-[#282C29]/12 divide-y divide-[#282C29]/12">
                {course.faqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={idx} className="py-4">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full flex items-center justify-between gap-4 text-left text-sm sm:text-base font-medium text-[#282C29] cursor-pointer"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 text-[#5A605B] transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-3 text-sm text-[#5A605B] leading-relaxed max-w-2xl">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Sticky Registration Panel */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="bg-[#FFFEFA] border border-[#282C29]/15 p-6 sm:p-8">
            <p className="text-xs text-[#5A605B]">
              {course.learning_mode === 'co-phan-hoi'
                ? 'Khóa tự học có phản hồi từ giảng viên'
                : 'Khóa tự học chủ động'}
            </p>
            <div className="mt-2">
              <p className="font-mono text-3xl font-medium text-[#183B37] tabular-nums">
                {isAvailable ? formatVnd(course.price_vnd) : 'Đang biên soạn'}
              </p>
              {demoMode && isAvailable && (
                <p className="mt-1 text-xs text-[#8C631C]">
                  Dữ liệu minh họa — khi live giá lấy từ bảng courses trên Supabase.
                </p>
              )}
            </div>

            <dl className="mt-6 space-y-3 py-5 border-y border-[#282C29]/10 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#5A605B]">Giảng viên</dt>
                <dd className="font-medium text-[#282C29] text-right">{course.instructor_name}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#5A605B]">Thời hạn truy cập</dt>
                <dd className="font-medium text-[#282C29] tabular-nums">{course.access_days} ngày</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#5A605B]">Số bài đã xuất bản</dt>
                <dd className="font-medium text-[#282C29] tabular-nums">{lessons.length} bài</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#5A605B]">Thanh toán</dt>
                <dd className="font-medium text-[#282C29] text-right">VietQR qua PayOS</dd>
              </div>
            </dl>

            <div className="mt-6 space-y-3">
              {isEnrolled && firstLesson ? (
                <Button
                  size="lg"
                  className="w-full"
                  onClick={() => navigate(`/hoc-vien/hoc/${course.id}/${firstLesson.id}`)}
                >
                  Tiếp tục học ngay
                </Button>
              ) : isAvailable ? (
                <Button
                  size="lg"
                  className="w-full"
                  onClick={() => navigate(`/thanh-toan?course=${course.slug}`)}
                >
                  Đăng ký khóa học
                </Button>
              ) : (
                <Button size="lg" variant="secondary" className="w-full" disabled>
                  Chưa mở đăng ký
                </Button>
              )}

              {firstLesson?.is_preview && (
                <Button
                  size="md"
                  variant="secondary"
                  className="w-full"
                  onClick={() => navigate(`/hoc-vien/hoc/${course.id}/${firstLesson.id}`)}
                >
                  Xem bài học thử miễn phí
                </Button>
              )}
            </div>

            <p className="mt-5 text-xs text-[#5A605B] leading-relaxed">
              Quyền học chỉ được kích hoạt sau khi hệ thống nhận và xác thực chữ ký thông báo thanh toán
              từ PayOS.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
