import type { EnrollmentRow, LessonRow, UserRole } from '../types/database';
import type { RubricScores } from '../types/domain';

/** Calculates real course completion percentage strictly from published lessons */
export function calculateCourseProgress(
  completedLessonIds: string[],
  lessons: Pick<LessonRow, 'id' | 'is_published'>[]
): { completedCount: number; totalPublished: number; percent: number } {
  const publishedIds = new Set(lessons.filter((l) => l.is_published).map((l) => l.id));
  const totalPublished = publishedIds.size;
  if (totalPublished === 0) {
    return { completedCount: 0, totalPublished: 0, percent: 0 };
  }
  const uniqueCompleted = new Set(completedLessonIds.filter((id) => publishedIds.has(id)));
  const completedCount = uniqueCompleted.size;
  const percent = Math.min(100, Math.round((completedCount / totalPublished) * 100));
  return { completedCount, totalPublished, percent };
}

/** Pure RBAC guard check for lessons: preview or active enrollment or instructor/admin */
export function canAccessLesson(params: {
  lesson: Pick<LessonRow, 'is_preview' | 'is_published' | 'course_id'>;
  enrollment: Pick<EnrollmentRow, 'status' | 'access_until' | 'course_id'> | null;
  role: UserRole | null;
  userId: string | null;
  courseInstructorId: string;
  nowIso?: string;
}): boolean {
  const { lesson, enrollment, role, userId, courseInstructorId, nowIso } = params;
  if (role === 'admin') return true;
  if (role === 'instructor' && userId && userId === courseInstructorId) return true;
  if (!lesson.is_published) return false;
  if (lesson.is_preview) return true;
  if (!enrollment || enrollment.course_id !== lesson.course_id) return false;
  if (enrollment.status !== 'active') return false;
  const now = nowIso ? new Date(nowIso).getTime() : Date.now();
  return new Date(enrollment.access_until).getTime() > now;
}

/** Average score from 5 internal learning rubric criteria (1-5 each) */
export function computeRubricAverage(scores: RubricScores): number {
  const values = [
    scores.clarity,
    scores.breathControl,
    scores.articulation,
    scores.rhythm,
    scores.expression,
  ];
  const sum = values.reduce((acc, v) => acc + v, 0);
  return Math.round((sum / values.length) * 100) / 100;
}

/** Returns bounded exponential backoff delay for order status polling */
export function getPollBackoffDelayMs(attempt: number): number | null {
  const MAX_ATTEMPTS = 8;
  if (attempt >= MAX_ATTEMPTS) return null;
  const base = 3000;
  return Math.min(20000, Math.round(base * Math.pow(1.4, attempt)));
}

/** Strictly ensures returnUrl query flags never elevate order status */
export function resolveOrderDisplayStatus(
  serverStatus: string,
  _returnUrlParam?: string | null
): string {
  const allowed = new Set(['pending', 'paid', 'cancelled', 'expired', 'failed', 'refunded']);
  return allowed.has(serverStatus) ? serverStatus : 'pending';
}
