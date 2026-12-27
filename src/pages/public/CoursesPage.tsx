import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useAppData } from '../../features/learning/dataService';
import { CATEGORY_LABELS, type CourseCategory } from '../../types/domain';
import { CourseCard } from '../../components/course/CourseCard';
import { EmptyState, SectionHeading } from '../../components/ui/Primitives';

const FILTER_OPTIONS: Array<{ value: 'all' | CourseCategory; label: string }> = [
  { value: 'all', label: 'Tất cả lĩnh vực' },
  { value: 'giong-noi', label: CATEGORY_LABELS['giong-noi'] },
  { value: 'tra-viet', label: CATEGORY_LABELS['tra-viet'] },
  { value: 'thu-phap', label: CATEGORY_LABELS['thu-phap'] },
  { value: 'thu-cong', label: CATEGORY_LABELS['thu-cong'] },
];

export function CoursesPage() {
  const { courses, demoMode } = useAppData();
  const [category, setCategory] = useState<'all' | CourseCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses
      .filter((c) => c.is_published)
      .filter((c) => category === 'all' || c.category === category)
      .filter(
        (c) =>
          !q ||
          c.title.toLowerCase().includes(q) ||
          c.subtitle.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      );
  }, [courses, category, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
      <SectionHeading
        kicker="Danh mục học tập"
        title="Khóa học tại VietDisa Space"
        description={
          demoMode
            ? 'Hiển thị dữ liệu minh họa cho kiến trúc đa lĩnh vực. Mức học phí thực tế sẽ được đồng bộ trực tiếp từ cơ sở dữ liệu khi triển khai chính thức.'
            : 'Các chương trình học tập và thực hành di sản Việt.'
        }
      />

      {/* Interactive Filter Bar */}
      <div className="mt-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#282C29]/12">
        <div role="tablist" aria-label="Lọc theo lĩnh vực" className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((opt) => {
            const active = category === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(opt.value)}
                className={`px-4 py-2 text-xs font-medium rounded-sm border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#183B37] text-[#F5F1E8] border-[#183B37]'
                    : 'bg-[#FFFEFA] text-[#5A605B] border-[#282C29]/15 hover:border-[#183B37]/40 hover:text-[#183B37]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <label htmlFor="course-search" className="sr-only">Tìm kiếm khóa học</label>
          <Search className="w-4 h-4 text-[#5A605B] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            id="course-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tên hoặc chủ đề..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#FFFEFA] border border-[#282C29]/18 rounded-sm focus:border-[#183B37] focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-10">
        {filtered.length === 0 ? (
          <EmptyState
            title="Chưa tìm thấy khóa học phù hợp"
            description="Thử thay đổi bộ lọc lĩnh vực hoặc xóa từ khóa tìm kiếm."
            action={
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setQuery('');
                }}
                className="px-5 py-2 text-sm font-medium bg-[#183B37] text-[#F5F1E8] rounded-sm cursor-pointer"
              >
                Xem tất cả khóa học
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
