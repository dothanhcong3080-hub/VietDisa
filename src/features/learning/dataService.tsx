import React, { createContext, useContext, useState } from 'react';
import {
  DEMO_COURSES,
  DEMO_ENROLLMENTS,
  DEMO_LESSONS,
  DEMO_ORDERS,
  DEMO_STUDENTS_LIST,
  DEMO_SUBMISSIONS,
} from '../../lib/demo-data';
import { computeRubricAverage } from '../../lib/progress';
import { getSupabaseClient, isDemoMode } from '../../lib/supabase';
import { buildSubmissionStoragePath } from '../../lib/validators';
import type {
  CourseRow,
  EnrollmentRow,
  LessonRow,
  OrderRow,
  ProfileRow,
  SubmissionRow,
  SubmissionStatus,
  UserRole,
} from '../../types/database';
import type { CourseDetail, RubricScores } from '../../types/domain';

interface AppDataContextValue {
  demoMode: boolean;
  courses: CourseDetail[];
  lessons: LessonRow[];
  enrollments: EnrollmentRow[];
  orders: OrderRow[];
  submissions: SubmissionRow[];
  directoryUsers: Array<ProfileRow & { email: string; enrolled_courses: number }>;
  markLessonCompleted: (courseId: string, lessonId: string, userId: string) => Promise<{ ok: boolean; error?: string }>;
  submitPractice: (params: {
    userId: string;
    courseId: string;
    lessonId: string | null;
    file: File;
    studentNote: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  reviewSubmission: (params: {
    submissionId: string;
    reviewerId: string;
    status: SubmissionStatus;
    rubric: RubricScores;
    feedback: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  updateProfile: (userId: string, fullName: string, phone: string) => Promise<{ ok: boolean; error?: string }>;
  updateCoursePublished: (courseId: string, isPublished: boolean) => void;
  updateCoursePrice: (courseId: string, priceVnd: number) => void;
  addDemoLesson: (lesson: Omit<LessonRow, 'id' | 'created_at' | 'updated_at'>) => void;
  updateDemoUserRole: (userId: string, role: UserRole) => void;
  refreshOrderDemo: (orderCode: number) => OrderRow | null;
  getCourseBySlug: (slug: string) => CourseDetail | undefined;
  getCourseById: (id: string) => CourseDetail | undefined;
  getLessonsByCourse: (courseId: string) => LessonRow[];
  getEnrollmentForUserCourse: (userId: string, courseId: string) => EnrollmentRow | null;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const demoMode = isDemoMode();
  const [courses, setCourses] = useState<CourseDetail[]>(DEMO_COURSES);
  const [lessons, setLessons] = useState<LessonRow[]>(DEMO_LESSONS);
  const [enrollments, setEnrollments] = useState<EnrollmentRow[]>(DEMO_ENROLLMENTS);
  const [orders] = useState<OrderRow[]>(DEMO_ORDERS);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>(DEMO_SUBMISSIONS);
  const [directoryUsers, setDirectoryUsers] = useState(DEMO_STUDENTS_LIST);

  const getCourseBySlug = (slug: string) => courses.find((c) => c.slug === slug);
  const getCourseById = (id: string) => courses.find((c) => c.id === id);
  const getLessonsByCourse = (courseId: string) =>
    lessons.filter((l) => l.course_id === courseId).sort((a, b) => a.sort_order - b.sort_order);

  const getEnrollmentForUserCourse = (userId: string, courseId: string) =>
    enrollments.find((e) => e.user_id === userId && e.course_id === courseId) || null;

  const markLessonCompleted = async (courseId: string, lessonId: string, userId: string) => {
    if (!demoMode) {
      const supabase = getSupabaseClient();
      if (!supabase) return { ok: false, error: 'Chưa cấu hình Supabase.' };
      const { data, error } = await supabase.rpc('mark_lesson_completed', {
        p_course_id: courseId,
        p_lesson_id: lessonId,
      });
      if (error) return { ok: false, error: error.message };
      if (data?.completed_lesson_ids) {
        setEnrollments((prev) =>
          prev.map((e) =>
            e.user_id === userId && e.course_id === courseId
              ? {
                  ...e,
                  completed_lesson_ids: data.completed_lesson_ids,
                  last_lesson_id: lessonId,
                  completed_at: data.completed_at ?? null,
                }
              : e
          )
        );
      }
      return { ok: true };
    }

    // Demo mode update (mirrors RPC behavior strictly for active enrollment)
    let found = false;
    setEnrollments((prev) =>
      prev.map((e) => {
        if (e.user_id === userId && e.course_id === courseId && e.status === 'active') {
          found = true;
          const nextIds = e.completed_lesson_ids.includes(lessonId)
            ? e.completed_lesson_ids
            : [...e.completed_lesson_ids, lessonId];
          const totalPub = lessons.filter((l) => l.course_id === courseId && l.is_published).length;
          return {
            ...e,
            completed_lesson_ids: nextIds,
            last_lesson_id: lessonId,
            completed_at: totalPub > 0 && nextIds.length >= totalPub ? new Date().toISOString() : null,
          };
        }
        return e;
      })
    );
    if (!found) {
      return { ok: false, error: 'Bạn chưa có quyền học hoạt động cho khóa học này.' };
    }
    return { ok: true };
  };

  const submitPractice = async (params: {
    userId: string;
    courseId: string;
    lessonId: string | null;
    file: File;
    studentNote: string;
  }) => {
    const enrollment = getEnrollmentForUserCourse(params.userId, params.courseId);
    if (!enrollment || enrollment.status !== 'active') {
      return { ok: false, error: 'Chỉ học viên đã đăng ký khóa học còn hiệu lực mới có thể nộp bài.' };
    }

    const uuid = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `demo-${Date.now()}`;
    const storagePath = buildSubmissionStoragePath(params.userId, params.courseId, params.file.name, uuid);

    if (!demoMode) {
      const supabase = getSupabaseClient();
      if (!supabase) return { ok: false, error: 'Chưa cấu hình Supabase.' };
      const { error: uploadErr } = await supabase.storage
        .from('student-submissions')
        .upload(storagePath, params.file, { contentType: params.file.type, upsert: false });
      if (uploadErr) return { ok: false, error: uploadErr.message };

      const { data: row, error: dbErr } = await supabase
        .from('submissions')
        .insert({
          user_id: params.userId,
          course_id: params.courseId,
          lesson_id: params.lessonId,
          storage_path: storagePath,
          original_filename: params.file.name,
          content_type: params.file.type || 'application/octet-stream',
          size_bytes: params.file.size,
          student_note: params.studentNote.trim(),
        })
        .select('*')
        .single();
      if (dbErr || !row) return { ok: false, error: dbErr?.message || 'Không lưu được thông tin bài nộp.' };
      setSubmissions((prev) => [row as SubmissionRow, ...prev]);
      return { ok: true };
    }

    // Demo mode stores metadata only (never stores audio/video base64 in database)
    const demoSub: SubmissionRow = {
      id: uuid,
      user_id: params.userId,
      course_id: params.courseId,
      lesson_id: params.lessonId,
      storage_path: storagePath,
      original_filename: params.file.name,
      content_type: params.file.type || 'audio/mpeg',
      size_bytes: params.file.size,
      student_note: params.studentNote.trim(),
      status: 'submitted',
      score: null,
      feedback: null,
      reviewed_by: null,
      reviewed_at: null,
      created_at: new Date().toISOString(),
    };
    setSubmissions((prev) => [demoSub, ...prev]);
    return { ok: true };
  };

  const reviewSubmission = async (params: {
    submissionId: string;
    reviewerId: string;
    status: SubmissionStatus;
    rubric: RubricScores;
    feedback: string;
  }) => {
    const score = computeRubricAverage(params.rubric);
    const reviewedAt = new Date().toISOString();

    if (!demoMode) {
      const supabase = getSupabaseClient();
      if (!supabase) return { ok: false, error: 'Chưa cấu hình Supabase.' };
      const { error } = await supabase
        .from('submissions')
        .update({
          status: params.status,
          score,
          feedback: params.feedback.trim(),
          reviewed_by: params.reviewerId,
          reviewed_at: reviewedAt,
        })
        .eq('id', params.submissionId);
      if (error) return { ok: false, error: error.message };
    }

    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === params.submissionId
          ? {
              ...s,
              status: params.status,
              score,
              feedback: params.feedback.trim(),
              reviewed_by: params.reviewerId,
              reviewed_at: reviewedAt,
            }
          : s
      )
    );
    return { ok: true };
  };

  const updateProfile = async (userId: string, fullName: string, phone: string) => {
    if (!demoMode) {
      const supabase = getSupabaseClient();
      if (!supabase) return { ok: false, error: 'Chưa cấu hình Supabase.' };
      // Never update role field from client
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: fullName.trim(), phone: phone.trim() || null })
        .eq('id', userId);
      if (error) return { ok: false, error: error.message };
    }
    setDirectoryUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, full_name: fullName.trim(), phone: phone.trim() || null } : u))
    );
    return { ok: true };
  };

  const updateCoursePublished = (courseId: string, isPublished: boolean) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, is_published: isPublished, updated_at: new Date().toISOString() } : c))
    );
  };

  const updateCoursePrice = (courseId: string, priceVnd: number) => {
    const safePrice = Math.max(0, Math.round(priceVnd));
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, price_vnd: safePrice, updated_at: new Date().toISOString() } : c))
    );
  };

  const addDemoLesson = (lessonInput: Omit<LessonRow, 'id' | 'created_at' | 'updated_at'>) => {
    const next: LessonRow = {
      ...lessonInput,
      id: `demo-lesson-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setLessons((prev) => [...prev, next]);
  };

  const updateDemoUserRole = (userId: string, role: UserRole) => {
    // Admin demo management only; live mode must go through server admin API
    setDirectoryUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
  };

  const refreshOrderDemo = (orderCode: number) => {
    return orders.find((o) => o.order_code === orderCode) || null;
  };

  return (
    <AppDataContext.Provider
      value={{
        demoMode,
        courses,
        lessons,
        enrollments,
        orders,
        submissions,
        directoryUsers,
        markLessonCompleted,
        submitPractice,
        reviewSubmission,
        updateProfile,
        updateCoursePublished,
        updateCoursePrice,
        addDemoLesson,
        updateDemoUserRole,
        refreshOrderDemo,
        getCourseBySlug,
        getCourseById,
        getLessonsByCourse,
        getEnrollmentForUserCourse,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}
