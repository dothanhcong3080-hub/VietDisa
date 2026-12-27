import { useState } from 'react';
import { DEMO_LIBRARY_ITEMS } from '../../lib/demo-data';
import { CATEGORY_LABELS, type CourseCategory } from '../../types/domain';
import { AlertBanner, SectionHeading } from '../../components/ui/Primitives';

export function LibraryPage() {
  const [topic, setTopic] = useState<'all' | CourseCategory>('all');
  const items = DEMO_LIBRARY_ITEMS.filter((item) => topic === 'all' || item.topic === topic);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
      <SectionHeading
        kicker="Đang hoàn thiện · Dữ liệu minh họa"
        title="Thư viện tri thức VietDisa"
        description="Không gian lưu trữ bài viết khảo cứu, tư liệu gốc có trích dẫn nguồn, tác giả, người giám tuyển và trạng thái kiểm chứng."
      />

      <AlertBanner tone="warning" title="Phạm vi phiên bản MVP" className="mt-8">
        Thư viện tri thức hiện hiển thị dữ liệu mẫu để minh họa cấu trúc biên tập. Ở phiên bản đầu tiên,
        chúng tôi không giả lập CRUD và không lưu bài viết vào bảng lessons.
      </AlertBanner>

      <div className="mt-8 flex flex-wrap gap-2 pb-5 border-b border-[#282C29]/12">
        {(['all', 'giong-noi', 'tra-viet'] as const).map((val) => (
          <button
            key={val}
            type="button"
            onClick={() => setTopic(val)}
            className={`px-4 py-2 text-xs font-medium rounded-sm border cursor-pointer ${
              topic === val
                ? 'bg-[#183B37] text-[#F5F1E8] border-[#183B37]'
                : 'bg-[#FFFEFA] text-[#5A605B] border-[#282C29]/15 hover:border-[#183B37]/40'
            }`}
          >
            {val === 'all' ? 'Tất cả chủ đề' : CATEGORY_LABELS[val]}
          </button>
        ))}
      </div>

      <div className="mt-8 divide-y divide-[#282C29]/12 border-b border-[#282C29]/12">
        {items.map((item) => (
          <article key={item.id} className="py-7 grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-3 text-xs text-[#5A605B] space-y-1">
              <p className="font-medium text-[#183B37]">{CATEGORY_LABELS[item.topic]}</p>
              <p>{item.publishedLabel}</p>
              <p>
                {item.verificationStatus === 'da-doi-chieu'
                  ? 'Đã đối chiếu nguồn'
                  : 'Đang biên soạn'}
              </p>
              <p>{item.accessLevel === 'cong-khai' ? 'Quyền xem: Công khai' : 'Quyền xem: Học viên'}</p>
            </div>
            <div className="lg:col-span-9">
              <h2 className="font-display text-xl sm:text-2xl font-medium text-[#282C29]">
                {item.title}
              </h2>
              <p className="mt-2.5 text-sm text-[#5A605B] leading-relaxed max-w-3xl">
                {item.summary}
              </p>
              <p className="mt-3 text-xs text-[#5A605B]">
                Tác giả: <span className="text-[#282C29]">{item.author}</span>
                <span className="mx-2 text-[#B69A63]" aria-hidden="true">·</span>
                Giám tuyển: <span className="text-[#282C29]">{item.curator}</span>
                <span className="mx-2 text-[#B69A63]" aria-hidden="true">·</span>
                Nguồn: <span className="italic">{item.sourceCitation}</span>
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
