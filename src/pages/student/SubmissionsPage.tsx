import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import { useAppData } from '../../features/learning/dataService';
import { formatDateTimeVN, formatFileSize } from '../../lib/formatters';
import { validateSubmissionFile } from '../../lib/validators';
import { SUBMISSION_STATUS_META } from '../../types/domain';
import { AlertBanner, Button, EmptyState, FieldLabel, Surface } from '../../components/ui/Primitives';

export function SubmissionsPage() {
  const { user, demoMode } = useAuth();
  const { courses, enrollments, lessons, submissions, submitPractice } = useAppData();

  const myEnrollments = enrollments.filter((e) => e.user_id === user?.id && e.status === 'active');
  const enrolledCourses = myEnrollments
    .map((e) => courses.find((c) => c.id === e.course_id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const [courseId, setCourseId] = useState(enrolledCourses[0]?.id || '');
  const [lessonId, setLessonId] = useState('');
  const [studentNote, setStudentNote] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const courseLessons = lessons.filter((l) => l.course_id === courseId && l.is_published);
  const mySubmissions = submissions.filter((s) => s.user_id === user?.id);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0] || null;
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const validation = validateSubmissionFile(file);
    if (!validation.ok) {
      setError(validation.error);
      setSelectedFile(null);
      e.target.value = '';
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!user) return;
    if (!courseId) {
      setError('Vui lòng chọn khóa học đã đăng ký.');
      return;
    }
    if (!selectedFile) {
      setError('Vui lòng chọn tệp bài tập (mp3, wav, m4a, pdf, jpg, png tối đa 50MB).');
      return;
    }
    const check = validateSubmissionFile(selectedFile);
    if (!check.ok) {
      setError(check.error);
      return;
    }
    setUploading(true);
    const res = await submitPractice({
      userId: user.id,
      courseId,
      lessonId: lessonId || null,
      file: selectedFile,
      studentNote,
    });
    setUploading(false);
    if (!res.ok) {
      setError(res.error || 'Không thể gửi bài tập.');
      return;
    }
    setSelectedFile(null);
    setStudentNote('');
    setSuccess(
      demoMode
        ? 'Đã ghi nhận thông tin bài nộp vào danh sách minh họa (tệp âm thanh không lưu base64 vào cơ sở dữ liệu).'
        : 'Đã tải tệp lên private bucket student-submissions và lưu bài nộp.'
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-medium text-[#183B37]">Bài tập thực hành</h1>
        <p className="mt-1 text-sm text-[#5A605B]">
          Tệp bài tập được lưu trong bucket riêng tư (private) theo đường dẫn{' '}
          <span className="font-mono text-xs">{`{user_id}/{course_id}/{uuid-filename}`}</span>, tối đa 50MB.
        </p>
      </div>

      {/* Upload Form */}
      <Surface className="p-6 sm:p-8">
        <h2 className="font-display text-xl font-medium text-[#282C29] mb-4">Gửi bài thực hành mới</h2>

        {enrolledCourses.length === 0 ? (
          <AlertBanner tone="warning">
            Bạn cần có ít nhất một khóa học đang còn hiệu lực để nộp bài thực hành.
          </AlertBanner>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            {error && <AlertBanner tone="error">{error}</AlertBanner>}
            {success && <AlertBanner tone="success">{success}</AlertBanner>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="sub-course" required>Khóa học</FieldLabel>
                <select
                  id="sub-course"
                  value={courseId}
                  onChange={(e) => {
                    setCourseId(e.target.value);
                    setLessonId('');
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F5F1E8]/50 border border-[#282C29]/20 rounded-sm"
                >
                  {enrolledCourses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <FieldLabel htmlFor="sub-lesson">Bài học tương ứng</FieldLabel>
                <select
                  id="sub-lesson"
                  value={lessonId}
                  onChange={(e) => setLessonId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F5F1E8]/50 border border-[#282C29]/20 rounded-sm"
                >
                  <option value="">-- Không chọn cụ thể --</option>
                  {courseLessons.map((l) => (
                    <option key={l.id} value={l.id}>{l.title}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="sub-file" required>
                Tệp ghi âm hoặc tài liệu (mp3, wav, m4a, pdf, jpg, png · ≤ 50MB)
              </FieldLabel>
              <input
                id="sub-file"
                type="file"
                accept=".mp3,.wav,.m4a,.pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                className="w-full text-sm text-[#5A605B] file:mr-4 file:py-2 file:px-4 file:border file:border-[#183B37]/25 file:bg-[#F5F1E8] file:text-[#183B37] file:text-xs file:font-medium file:rounded-sm file:cursor-pointer"
              />
              {selectedFile && (
                <p className="mt-1.5 text-xs text-[#1F5B42] tabular-nums">
                  Đã chọn: {selectedFile.name} ({formatFileSize(selectedFile.size)})
                </p>
              )}
            </div>

            <div>
              <FieldLabel htmlFor="sub-note">Ghi chú gửi giảng viên</FieldLabel>
              <textarea
                id="sub-note"
                rows={3}
                value={studentNote}
                onChange={(e) => setStudentNote(e.target.value)}
                placeholder="Cảm nhận về hơi thở, chỗ nào bạn thấy khó hoặc muốn giảng viên chú ý..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#F5F1E8]/50 border border-[#282C29]/20 rounded-sm focus:border-[#183B37] focus:outline-none"
              />
            </div>

            <Button type="submit" disabled={uploading}>
              <Upload className="w-4 h-4" aria-hidden="true" />
              {uploading ? 'Đang gửi bài...' : 'Gửi bài tập'}
            </Button>
          </form>
        )}
      </Surface>

      {/* History */}
      <section>
        <h2 className="font-display text-xl font-medium text-[#282C29] mb-4">Lịch sử nộp bài</h2>
        {mySubmissions.length === 0 ? (
          <EmptyState
            title="Chưa có bài nộp nào"
            description="Sau khi gửi bài, trạng thái và phản hồi của giảng viên sẽ hiển thị tại đây."
          />
        ) : (
          <Surface className="divide-y divide-[#282C29]/10">
            {mySubmissions.map((sub) => {
              const meta = SUBMISSION_STATUS_META[sub.status];
              return (
                <div key={sub.id} className="p-5 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <p className="text-sm font-medium text-[#282C29]">{sub.original_filename}</p>
                    <span className={`px-2.5 py-1 text-xs font-medium rounded-sm self-start sm:self-auto ${meta.className}`}>
                      {meta.label}
                    </span>
                  </div>
                  <p className="text-xs text-[#5A605B] tabular-nums">
                    {formatDateTimeVN(sub.created_at)} · {formatFileSize(sub.size_bytes)}
                    {sub.score !== null ? ` · Điểm rubric học tập: ${sub.score}/5` : ''}
                  </p>
                  {sub.student_note && (
                    <p className="text-sm text-[#5A605B]">Ghi chú của bạn: {sub.student_note}</p>
                  )}
                  {sub.feedback && (
                    <div className="mt-2 p-3.5 bg-[#F5F1E8]/80 border border-[#282C29]/10 text-sm text-[#282C29]">
                      <p className="text-xs font-medium text-[#183B37] mb-1">Phản hồi từ giảng viên</p>
                      <p className="leading-relaxed">{sub.feedback}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </Surface>
        )}
      </section>
    </div>
  );
}
