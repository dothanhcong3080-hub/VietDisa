import { DEMO_COMMUNITY_SPACES } from '../../lib/demo-data';
import { CATEGORY_LABELS } from '../../types/domain';
import { AlertBanner, SectionHeading } from '../../components/ui/Primitives';

export function CommunityPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
      <SectionHeading
        kicker="Đang hoàn thiện · Dữ liệu minh họa"
        title="Bạn học VietDisa"
        description="Không gian đồng hành theo từng chuyên đề học tập, đề cao sự tôn trọng, lắng nghe và thực hành đều đặn."
      />

      <AlertBanner tone="warning" title="Trạng thái triển khai MVP" className="mt-8">
        Cộng đồng Bạn học VietDisa chưa kích hoạt bảng bài đăng/bình luận trong phiên bản 6 bảng cốt lõi này.
        Trang dưới đây giới thiệu cấu trúc không gian và quy tắc ứng xử dự kiến.
      </AlertBanner>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        {DEMO_COMMUNITY_SPACES.map((space) => (
          <div key={space.id} className="bg-[#FFFEFA] border border-[#282C29]/12 p-6 flex flex-col">
            <p className="text-xs text-[#A7674C]">{CATEGORY_LABELS[space.topic]}</p>
            <h2 className="mt-2 font-display text-xl font-medium text-[#282C29]">{space.name}</h2>
            <p className="mt-3 text-sm text-[#5A605B] leading-relaxed flex-1">{space.description}</p>
            <div className="mt-5 pt-4 border-t border-[#282C29]/10 text-xs text-[#5A605B] space-y-1.5">
              <p><strong className="text-[#282C29]">Nhịp sinh hoạt:</strong> {space.cadence}</p>
              <p><strong className="text-[#282C29]">Quy tắc:</strong> {space.guideline}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
