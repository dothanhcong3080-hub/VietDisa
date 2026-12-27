import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';
import { useAppData } from '../../features/learning/dataService';
import { formatVnd } from '../../lib/formatters';
import { CATEGORY_LABELS } from '../../types/domain';
import { Button, Surface } from '../../components/ui/Primitives';

export function AdminCoursesPage() {
  const { user } = useAuth();
  const { courses, updateCoursePublished, updateCoursePrice } = useAppData();
  const [search, setSearch] = useState('');

  const isAdmin = user?.profile.role === 'admin';
  const filtered = courses
    .filter((c) => isAdmin || c.instructor_id === user?.id)
    .filter(
      (c) =>
        !search.trim() ||
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        CATEGORY_LABELS[c.category].toLowerCase().includes(search.toLowerCase())
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#183B37]">Quản lý khóa học</h1>
          <p className="mt-1 text-sm text-[#5A605B]">
            Cấu hình xuất bản và mức học phí lưu trên máy chủ (thay đổi trong bản này chỉ áp dụng ở bộ nhớ minh họa).
          </p>
        </div>
        <div className="w-full sm:w-64">
          <label htmlFor="admin-course-search" className="sr-only">Tìm khóa học</label>
          <input
            id="admin-course-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm khóa học..."
            className="w-full px-3 py-2 text-sm bg-[#FFFEFA] border border-[#282C29]/18 rounded-sm"
          />
        </div>
      </div>

      <Surface className="overflow-x-auto">
        <table className="w-full text-sm text-left min-w-[700px]">
          <thead className="border-b border-[#282C29]/12 text-xs text-[#5A605B] bg-[#F5F1E8]/50">
            <tr>
              <th className="py-3 px-4 font-medium">Tên khóa học</th>
              <th className="py-3 px-4 font-medium">Lĩnh vực</th>
              <th className="py-3 px-4 font-medium text-right">Học phí (VND)</th>
              <th className="py-3 px-4 font-medium">Trạng thái</th>
              <th className="py-3 px-4 font-medium text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#282C29]/10">
            {filtered.map((course) => (
              <tr key={course.id} className="hover:bg-[#F5F1E8]/40">
                <td className="py-3.5 px-4">
                  <p className="font-medium text-[#282C29]">{course.title}</p>
                  <p className="text-xs text-[#5A605B] font-mono">{course.slug}</p>
                </td>
                <td className="py-3.5 px-4 text-[#5A605B]">{CATEGORY_LABELS[course.category]}</td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#183B37]">
                  {formatVnd(course.price_vnd)}
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-2 py-0.5 text-xs font-medium rounded-sm ${
                      course.is_published
                        ? 'text-[#1F5B42] bg-[#1F5B42]/10'
                        : 'text-[#5A605B] bg-[#282C29]/8'
                    }`}
                  >
                    {course.is_published ? 'Đang xuất bản' : 'Bản nháp'}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => updateCoursePublished(course.id, !course.is_published)}
                  >
                    {course.is_published ? 'Ẩn khóa' : 'Xuất bản'}
                  </Button>
                  {isAdmin && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => updateCoursePrice(course.id, course.price_vnd === 0 ? 990000 : course.price_vnd)}
                    >
                      Đặt giá mẫu
                    </Button>
                  )}
                  <Link
                    to={`/khoa-hoc/${course.slug}`}
                    className="text-xs font-medium text-[#183B37] hover:underline ml-1"
                  >
                    Xem
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Surface>
    </div>
  );
}
