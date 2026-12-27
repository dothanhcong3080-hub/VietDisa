import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatVnd } from '../../lib/formatters';
import { CATEGORY_LABELS, type CourseDetail } from '../../types/domain';
import { SafeImage } from '../ui/Primitives';

export function CourseCard({ course }: { course: CourseDetail }) {
  const isAvailable = course.price_vnd > 0;
  return (
    <article className="group flex flex-col bg-[#FFFEFA] border border-[#282C29]/12 transition-colors hover:border-[#183B37]/40">
      <Link to={`/khoa-hoc/${course.slug}`} className="block aspect-[4/3] overflow-hidden bg-[#EBE4D6]">
        <SafeImage
          src={course.cover_image_url}
          alt={course.title}
          fallbackTitle={course.title}
          className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        />
      </Link>
      <div className="p-6 flex flex-col flex-1">
        <p className="text-xs text-[#5A605B] tracking-[0.02em]">
          <span>{CATEGORY_LABELS[course.category]}</span>{' '}
          <span className="mx-1 text-[#B69A63]" aria-hidden="true">·</span>{' '}
          <span>{course.level_label}</span>
        </p>

        <h3 className="mt-2 font-display text-xl font-medium text-[#282C29] leading-snug">
          <Link to={`/khoa-hoc/${course.slug}`} className="hover:text-[#183B37] transition-colors">
            {course.title}
          </Link>
        </h3>

        <p className="mt-2 text-sm text-[#5A605B] leading-relaxed line-clamp-2 flex-1">
          {course.subtitle}
        </p>

        <div className="mt-5 pt-4 border-t border-[#282C29]/10 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="font-mono text-sm font-medium text-[#183B37] tabular-nums">
              {isAvailable ? formatVnd(course.price_vnd) : 'Đang biên soạn'}
            </p>
            {course.is_demo && isAvailable && (
              <p className="text-[11px] text-[#8C631C]">Giá minh họa (DEMO)</p>
            )}
          </div>
          <Link
            to={`/khoa-hoc/${course.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#183B37] hover:text-[#A7674C] transition-colors whitespace-nowrap shrink-0"
          >
            Xem chi tiết
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
