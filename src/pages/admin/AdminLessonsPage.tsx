import React, { useState } from 'react';
import { useAuth } from '../../features/auth/AuthContext';
import { useAppData } from '../../features/learning/dataService';
import { formatDuration } from '../../lib/formatters';
import { AlertBanner, Button, FieldLabel, Surface } from '../../components/ui/Primitives';

export function AdminLessonsPage() {
  const { user } = useAuth();
  const { courses, lessons, addDemoLesson } = useAppData();

  const isAdmin = user?.profile.role === 'admin';
  const manageableCourses = courses.filter((c) => isAdmin || c.instructor_id === user?.id);

  const [courseId, setCourseId] = useState(manageableCourses[0]?.id || '');
  const [sectionTitle, setSectionTitle] = useState('Phần 5. Dưỡng');
  const [title, setTitle] = useState('');
  const [isPreview, setIsPreview] = useState(false);
  const [saved, setSaved] = useState(false);

  const courseLessons = lessons
    .filter((l) => l.course_id === courseId)
    .sort((a, b) => a.sort_order - b.sort_order);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !courseId) return;
    addDemoLesson({
      course_id: courseId,
      section_title: sectionTitle.trim() || 'Phần bổ sung',
      title: title.trim(),
      lesson_type: 'reading',
      content_md: `### ${title.trim()}\n\nNội dung bài học minh họa được tạo từ giao diện quản trị.`,
      video_provider: 'none',
      video_asset_id: null,
      video_url: null,
      duration_seconds: 480,
      resources: [],
      sort_order: courseLessons.length + 1,
      is_preview: isPreview,
      is_published: true,
    });
    setTitle('');
    setSaved(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium text-[#183B37]">Quản lý nội dung bài học</h1>
        <p className="mt-1 text-sm text-[#5A605B]">
          Sắp xếp 5 phần nội dung giáo trình và đánh dấu bài học xem thử (is_preview).
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="lesson-course-select" className="text-sm font-medium text-[#282C29]">Khóa học:</label>
        <select
          id="lesson-course-select"
          value={courseId}
          onChange={(e) => {
            setCourseId(e.target.value);
            setSaved(false);
          }}
          className="px-3.5 py-2 text-sm bg-[#FFFEFA] border border-[#282C29]/20 rounded-sm"
        >
          {manageableCourses.map((c) => (
            <option key={c.id} value={c.id}>{c.title}</option>
          ))}
        </select>
      </div>

      <Surface className="p-6">
        <h2 className="font-display text-lg font-medium text-[#282C29] mb-4">Thêm bài học mới (minh họa)</h2>
        {saved && <AlertBanner tone="success" className="mb-4">Đã thêm bài học vào danh sách khóa học.</AlertBanner>}
        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <FieldLabel htmlFor="nl-section">Chương / Phần</FieldLabel>
            <input
              id="nl-section"
              value={sectionTitle}
              onChange={(e) => setSectionTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#F5F1E8]/50 border border-[#282C29]/20 rounded-sm"
            />
          </div>
          <div className="md:col-span-5">
            <FieldLabel htmlFor="nl-title" required>Tên bài học</FieldLabel>
            <input
              id="nl-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Thực hành lắng nghe sâu mỗi sáng"
              className="w-full px-3 py-2 text-sm bg-[#F5F1E8]/50 border border-[#282C29]/20 rounded-sm"
            />
          </div>
          <div className="md:col-span-3 flex items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs text-[#282C29] cursor-pointer">
              <input
                type="checkbox"
                checked={isPreview}
                onChange={(e) => setIsPreview(e.target.checked)}
              />
              Học thử
            </label>
            <Button type="submit" size="sm">Thêm bài</Button>
          </div>
        </form>
      </Surface>

      <Surface className="overflow-x-auto">
        <table className="w-full text-sm text-left min-w-[640px]">
          <thead className="border-b border-[#282C29]/12 text-xs text-[#5A605B] bg-[#F5F1E8]/50">
            <tr>
              <th className="py-3 px-4 font-medium">Thứ tự</th>
              <th className="py-3 px-4 font-medium">Phần</th>
              <th className="py-3 px-4 font-medium">Tiêu đề bài học</th>
              <th className="py-3 px-4 font-medium">Thời lượng</th>
              <th className="py-3 px-4 font-medium">Quyền xem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#282C29]/10">
            {courseLessons.map((l) => (
              <tr key={l.id} className="hover:bg-[#F5F1E8]/40">
                <td className="py-3 px-4 font-mono tabular-nums text-[#5A605B]">{l.sort_order}</td>
                <td className="py-3 px-4 text-[#5A605B]">{l.section_title}</td>
                <td className="py-3 px-4 font-medium text-[#282C29]">{l.title}</td>
                <td className="py-3 px-4 font-mono text-xs tabular-nums text-[#5A605B]">
                  {formatDuration(l.duration_seconds)}
                </td>
                <td className="py-3 px-4 text-xs">
                  {l.is_preview ? (
                    <span className="text-[#1F5B42] font-medium">Xem thử</span>
                  ) : (
                    <span className="text-[#5A605B]">Yêu cầu đăng ký</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Surface>
    </div>
  );
}
