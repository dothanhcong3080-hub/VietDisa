import { useState } from 'react';
import { useAuth } from '../../features/auth/AuthContext';
import { useAppData } from '../../features/learning/dataService';
import { RUBRIC_CRITERIA } from '../../lib/demo-data';
import { formatDateTimeVN, formatFileSize } from '../../lib/formatters';
import { computeRubricAverage } from '../../lib/progress';
import type { SubmissionStatus } from '../../types/database';
import { SUBMISSION_STATUS_META, type RubricScores } from '../../types/domain';
import { AlertBanner, Button, EmptyState, FieldLabel, Surface } from '../../components/ui/Primitives';

const DEFAULT_RUBRIC: RubricScores = {
  clarity: 4,
  breathControl: 4,
  articulation: 4,
  rhythm: 4,
  expression: 4,
};

export function SubmissionQueuePage() {
  const { user, demoMode } = useAuth();
  const { courses, lessons, submissions, directoryUsers, reviewSubmission } = useAppData();

  const isAdmin = user?.profile.role === 'admin';
  const manageableCourseIds = new Set(
    courses.filter((c) => isAdmin || c.instructor_id === user?.id).map((c) => c.id)
  );
  const queue = submissions.filter((s) => manageableCourseIds.has(s.course_id));

  const [selectedId, setSelectedId] = useState<string>(queue[0]?.id || '');
  const [rubric, setRubric] = useState<RubricScores>(DEFAULT_RUBRIC);
  const [status, setStatus] = useState<SubmissionStatus>('accepted');
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const selected = queue.find((s) => s.id === selectedId) || queue[0];
  const avgScore = computeRubricAverage(rubric);

  const handleSave = async () => {
    if (!selected || !user) return;
    setSaving(true);
    setNotice(null);
    const res = await reviewSubmission({
      submissionId: selected.id,
      reviewerId: user.id,
      status,
      rubric,
      feedback,
    });
    setSaving(false);
    if (res.ok) {
      setNotice(`Đã lưu phản hồi (${avgScore}/5) và chuyển trạng thái sang "${SUBMISSION_STATUS_META[status].label}".`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium text-[#183B37]">Hàng đợi chấm bài</h1>
        <p className="mt-1 text-sm text-[#5A605B]">
          Rubric học tập nội bộ gồm 5 tiêu chí (thang 1–5), không phải thang đo y khoa.
        </p>
      </div>

      {queue.length === 0 ? (
        <EmptyState
          title="Chưa có bài nộp cần phản hồi"
          description="Khi học viên gửi bản ghi âm thực hành, bài nộp sẽ hiển thị tại đây."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Submission List */}
          <Surface className="lg:col-span-5 divide-y divide-[#282C29]/10">
            {queue.map((sub) => {
              const student = directoryUsers.find((u) => u.id === sub.user_id);
              const meta = SUBMISSION_STATUS_META[sub.status];
              const active = selected?.id === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(sub.id);
                    setFeedback(sub.feedback || '');
                    setStatus(sub.status === 'submitted' ? 'accepted' : sub.status);
                    setNotice(null);
                  }}
                  className={`w-full text-left p-4 transition-colors cursor-pointer ${
                    active ? 'bg-[#183B37]/8' : 'hover:bg-[#F5F1E8]/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-[#282C29] truncate">{sub.original_filename}</p>
                    <span className={`px-2 py-0.5 text-[11px] font-medium rounded-sm shrink-0 ${meta.className}`}>
                      {meta.label}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#5A605B]">
                    {student?.full_name || 'Học viên'} · {formatDateTimeVN(sub.created_at)}
                  </p>
                  {sub.score !== null && (
                    <p className="mt-1 font-mono text-xs text-[#183B37] tabular-nums">
                      Điểm rubric: {sub.score}/5
                    </p>
                  )}
                </button>
              );
            })}
          </Surface>

          {/* Rubric Grading Panel */}
          {selected && (
            <Surface className="lg:col-span-7 p-6 space-y-6">
              <div className="pb-4 border-b border-[#282C29]/10">
                <p className="text-xs text-[#A7674C]">
                  {courses.find((c) => c.id === selected.course_id)?.title}
                </p>
                <h2 className="mt-1 font-display text-xl font-medium text-[#282C29]">
                  {selected.original_filename}
                </h2>
                <p className="mt-1 text-xs text-[#5A605B] tabular-nums">
                  {lessons.find((l) => l.id === selected.lesson_id)?.title || 'Bài tập chung'} ·{' '}
                  {formatFileSize(selected.size_bytes)}
                </p>
                {selected.student_note && (
                  <p className="mt-3 p-3 bg-[#F5F1E8]/70 text-sm text-[#282C29] border border-[#282C29]/10">
                    Ghi chú học viên: {selected.student_note}
                  </p>
                )}
              </div>

              {/* Audio player slot (signed URL in Live Mode) */}
              <div className="p-4 bg-[#EBE4D6]/60 border border-[#282C29]/12 text-xs text-[#5A605B]">
                {demoMode
                  ? 'Trình phát âm thanh bảo vệ (Dữ liệu minh họa): Khi kết nối Supabase Storage private bucket, máy chủ sẽ cấp signed URL ngắn hạn sau khi kiểm tra quyền giảng viên.'
                  : 'Đang chờ signed URL ngắn hạn từ bucket student-submissions.'}
              </div>

              {/* 5-criterion learning rubric */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#282C29]">Rubric học tập (1–5)</h3>
                  <span className="font-mono text-sm font-medium text-[#183B37] tabular-nums">
                    Trung bình: {avgScore}/5
                  </span>
                </div>
                {RUBRIC_CRITERIA.map((c) => (
                  <div key={c.key} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center py-2 border-b border-[#282C29]/8">
                    <div className="sm:col-span-7">
                      <label htmlFor={`rubric-${c.key}`} className="text-sm font-medium text-[#282C29]">
                        {c.label}
                      </label>
                      <p className="text-xs text-[#5A605B]">{c.desc}</p>
                    </div>
                    <div className="sm:col-span-5 flex items-center gap-3">
                      <input
                        id={`rubric-${c.key}`}
                        type="range"
                        min={1}
                        max={5}
                        step={1}
                        value={rubric[c.key]}
                        onChange={(e) =>
                          setRubric((prev) => ({ ...prev, [c.key]: Number(e.target.value) }))
                        }
                        className="flex-1 accent-[#183B37]"
                      />
                      <span className="font-mono text-sm w-6 text-right tabular-nums text-[#183B37]">
                        {rubric[c.key]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <FieldLabel htmlFor="review-status">Trạng thái phản hồi</FieldLabel>
                <select
                  id="review-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as SubmissionStatus)}
                  className="w-full px-3 py-2 text-sm bg-[#F5F1E8]/50 border border-[#282C29]/20 rounded-sm"
                >
                  <option value="reviewing">Đang xem (reviewing)</option>
                  <option value="needs_revision">Cần chỉnh sửa (needs_revision)</option>
                  <option value="accepted">Đạt yêu cầu (accepted)</option>
                </select>
              </div>

              <div>
                <FieldLabel htmlFor="review-feedback">Nhận xét chi tiết gửi học viên</FieldLabel>
                <textarea
                  id="review-feedback"
                  rows={4}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Ghi nhận điểm tiến bộ và 1–2 gợi ý thực hành cụ thể cho tuần tới..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F5F1E8]/50 border border-[#282C29]/20 rounded-sm focus:border-[#183B37] focus:outline-none"
                />
              </div>

              {notice && <AlertBanner tone="success">{notice}</AlertBanner>}

              <Button onClick={() => void handleSave()} disabled={saving}>
                {saving ? 'Đang lưu...' : 'Lưu phản hồi & điểm'}
              </Button>
            </Surface>
          )}
        </div>
      )}
    </div>
  );
}
