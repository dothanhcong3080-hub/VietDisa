import { DEMO_LIBRARY_ITEMS } from '../../lib/demo-data';
import { CATEGORY_LABELS } from '../../types/domain';
import { AlertBanner, Surface } from '../../components/ui/Primitives';

export function StudentLibraryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium text-[#183B37]">Tư liệu học tập</h1>
        <p className="mt-1 text-sm text-[#5A605B]">
          Tổng hợp tư liệu được phép truy cập dành cho học viên (Dữ liệu minh họa MVP).
        </p>
      </div>

      <AlertBanner tone="info">
        Khi triển khai đầy đủ ở giai đoạn tiếp theo, thư viện học viên sẽ phân quyền chi tiết theo từng khóa
        đã đăng ký.
      </AlertBanner>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {DEMO_LIBRARY_ITEMS.map((item) => (
          <Surface key={item.id} className="p-6">
            <p className="text-xs text-[#A7674C]">
              {CATEGORY_LABELS[item.topic]} · {item.accessLevel === 'hoc-vien' ? 'Dành cho học viên' : 'Công khai'}
            </p>
            <h2 className="mt-2 font-display text-xl font-medium text-[#282C29]">{item.title}</h2>
            <p className="mt-2 text-sm text-[#5A605B] leading-relaxed">{item.summary}</p>
            <p className="mt-4 pt-3 border-t border-[#282C29]/10 text-xs text-[#5A605B] italic">
              Nguồn: {item.sourceCitation}
            </p>
          </Surface>
        ))}
      </div>
    </div>
  );
}
