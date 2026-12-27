import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { DEMO_IMAGES } from '../../lib/demo-data';
import { formatVnd } from '../../lib/formatters';
import { useAppData } from '../../features/learning/dataService';
import { CourseCard } from '../../components/course/CourseCard';
import { SafeImage, SectionHeading } from '../../components/ui/Primitives';

const PILLARS = [
  {
    index: '01.',
    title: 'Tri thức',
    description:
      'Tiếp cận nền tảng văn hóa Việt qua tài liệu có nguồn trích dẫn rõ ràng, khiêm cung và dễ kiểm chứng.',
  },
  {
    index: '02.',
    title: 'Kỹ năng',
    description:
      'Tách nhỏ phương pháp thành từng bước cụ thể — từ hơi thở, khẩu hình đến điều thủy, đường nét và lao tác thủ công.',
  },
  {
    index: '03.',
    title: 'Thực hành',
    description:
      'Rèn luyện đều đặn mỗi ngày, lưu lại tiến trình và nhận phản hồi định hướng để chuyển hóa thành nếp sống.',
  },
];

export function HomePage() {
  const { courses, demoMode } = useAppData();
  const featured = courses.find((c) => c.slug === 'thanh-am-tu-tai') || courses[0];
  const upcoming = courses.filter((c) => c.is_published && c.id !== featured?.id);

  return (
    <div className="paper-grain">
      {/* 1. Hero — Split 2-column balanced heritage composition */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-10 pb-16 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-[0.08em] text-[#A7674C]">
              VietDisa Space · Di sản & Thực hành
            </p>
            <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-[50px] font-medium text-[#183B37] leading-[1.15] tracking-[-0.02em]">
              Học tập và thực hành{' '}
              <span className="sm:whitespace-nowrap">di sản Việt</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#5A605B] leading-relaxed max-w-xl">
              Hiểu để trân trọng – Học để thực hành – Thực hành để tiếp nối.
              Một không gian học tập tĩnh tại cho giọng nói chân thật, trà Việt, thư pháp và các thao tác thủ công.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/khoa-hoc"
                className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm hover:bg-[#122D2A] transition-colors whitespace-nowrap"
              >
                Khám phá khóa học
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/khoa-hoc/thanh-am-tu-tai"
                className="inline-flex items-center px-5 py-3.5 text-sm font-medium text-[#183B37] border border-[#183B37]/25 rounded-sm hover:border-[#183B37] transition-colors whitespace-nowrap"
              >
                Xem Thanh Âm & Tự Tại
              </Link>
            </div>
            {demoMode && (
              <p className="mt-6 text-xs text-[#8C631C]">
                Bản xem trước vận hành với dữ liệu minh họa — các giao dịch thanh toán thật đang tạm tắt.
              </p>
            )}
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/11] lg:aspect-auto lg:h-full min-h-[300px] border border-[#282C29]/12 overflow-hidden bg-[#EBE4D6]">
              <SafeImage
                src={DEMO_IMAGES.heroStudy}
                alt="Không gian thư phòng VietDisa với giấy dó, ấm trà và bút lông"
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Program — Thanh Âm & Tự Tại */}
      {featured && (
        <section className="border-y border-[#282C29]/12 bg-[#FFFEFA]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
              <div className="lg:col-span-6">
                <div className="aspect-[4/3] lg:h-full border border-[#282C29]/10 overflow-hidden bg-[#EBE4D6]">
                  <SafeImage
                    src={featured.cover_image_url}
                    alt={featured.title}
                    className="w-full h-full"
                  />
                </div>
              </div>
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-medium tracking-[0.06em] text-[#A7674C]">
                  Chương trình đầu tiên · {featured.duration_label}
                </p>
                <h2 className="mt-3 font-display text-3xl sm:text-4xl font-medium text-[#282C29] leading-tight">
                  {featured.title}
                </h2>
                <p className="mt-4 text-base text-[#5A605B] leading-relaxed">
                  {featured.description}
                </p>

                <dl className="mt-7 grid grid-cols-2 gap-6 py-5 border-y border-[#282C29]/10">
                  <div>
                    <dt className="text-xs text-[#5A605B]">Giảng viên</dt>
                    <dd className="mt-1 text-sm font-medium text-[#282C29]">{featured.instructor_name}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A605B]">Hình thức học</dt>
                    <dd className="mt-1 text-sm font-medium text-[#282C29]">Tự học có phản hồi</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A605B]">Cấu trúc</dt>
                    <dd className="mt-1 text-sm font-medium text-[#282C29]">5 phần giáo trình gốc</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A605B]">Học phí tham khảo</dt>
                    <dd className="mt-1 font-mono text-sm font-medium text-[#183B37] tabular-nums">
                      {formatVnd(featured.price_vnd)}
                      {demoMode && <span className="block font-sans text-[11px] font-normal text-[#8C631C]">Dữ liệu minh họa</span>}
                    </dd>
                  </div>
                </dl>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link
                    to={`/khoa-hoc/${featured.slug}`}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm hover:bg-[#122D2A] transition-colors"
                  >
                    Tìm hiểu lộ trình
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to={`/hoc-vien/hoc/${featured.id}/22222222-2222-4222-8222-222222222101`}
                    className="text-sm font-medium text-[#183B37] underline underline-offset-4 hover:text-[#A7674C]"
                  >
                    Xem bài học thử
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. Three Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
        <SectionHeading
          kicker="Phương pháp tiếp cận"
          title="Ba trụ cột học tập"
          description="VietDisa Space xây dựng theo cấu trúc đa lĩnh vực để từng bước mở rộng từ giọng nói sang trà Việt, thư pháp Việt và lao tác thủ công."
        />
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
          {PILLARS.map((pillar) => (
            <div key={pillar.title} className="pt-6 border-t border-[#282C29]/20">
              <p className="font-mono text-xs text-[#B69A63]">{pillar.index}</p>
              <h3 className="mt-2 font-display text-2xl font-medium text-[#282C29]">
                {pillar.title}
              </h3>
              <p className="mt-3 text-sm text-[#5A605B] leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Roadmap Categories */}
      {upcoming.length > 0 && (
        <section className="border-t border-[#282C29]/12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeading
              kicker="Lộ trình đa lĩnh vực"
              title="Những không gian sắp mở"
            />
            <Link
              to="/khoa-hoc"
              className="text-sm font-medium text-[#183B37] hover:text-[#A7674C] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              Toàn bộ danh mục
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
            {upcoming.map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        </section>
      )}

      {/* 5. Founder Note */}
      <section className="border-t border-[#282C29]/12 bg-[#FFFEFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <div className="aspect-[3/4] max-w-sm mx-auto lg:mx-0 border border-[#282C29]/12 overflow-hidden bg-[#EBE4D6]">
                <SafeImage
                  src={DEMO_IMAGES.founderHands}
                  alt="Đôi tay rót trà và sắp xếp trang giấy dó trong không gian VietDisa"
                  className="w-full h-full"
                />
              </div>
            </div>
            <div className="lg:col-span-7">
              <p className="text-xs font-medium tracking-[0.06em] text-[#A7674C]">
                Lời người sáng lập
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-medium text-[#282C29] leading-tight">
                Bắt đầu từ những việc nhỏ, làm đều bằng sự chân thành
              </h2>
              <div className="mt-6 space-y-4 text-base text-[#5A605B] leading-[1.75] max-w-2xl">
                <p>
                  Tôi không xem di sản là thứ chỉ để trưng bày sau tủ kính. Dù là một hơi thở
                  chậm khi cất giọng, một chén trà ấm pha đúng nước, hay vài nét bút mộc trên
                  tờ giấy dó — điều quý nhất nằm ở khoảnh khắc mình thật sự ngồi xuống và thực hành.
                </p>
                <p>
                  VietDisa Space được dựng nên như một thư phòng chung nhỏ bé, nơi chúng ta bớt
                  vội vã, học cách lắng nghe và giữ lại những nếp sống tử tế cho chính mình.
                </p>
              </div>
              <div className="mt-8 pt-5 border-t border-[#282C29]/12">
                <p className="font-display text-lg font-medium text-[#282C29]">Đỗ Thành Công</p>
                <p className="text-sm text-[#5A605B]">
                  Nghệ danh Đỗ Công / Đỗ Gia · Người sáng lập Thư Trà Quán & VietDisa Space
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
