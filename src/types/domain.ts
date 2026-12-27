import type {
  CourseCategory,
  CourseRow,
  EnrollmentRow,
  LessonRow,
  OrderRow,
  ProfileRow,
  SubmissionRow,
} from './database';

export type { CourseCategory };

export interface CourseDetail extends CourseRow {
  instructor_name: string;
  instructor_title: string;
  learning_mode: 'tu-hoc' | 'co-phan-hoi';
  level_label: string;
  duration_label: string;
  highlights: string[];
  faqs: Array<{ question: string; answer: string }>;
  is_demo?: boolean;
}

export interface RoadmapWeek {
  week: number;
  title: string;
  focus: string;
  practices: string[];
}

export interface VoiceCardItem {
  id: string;
  title: string;
  genre: string;
  sourceNote: string;
  excerpt: string;
  practicePrompt: string;
}

export interface LibraryPreviewItem {
  id: string;
  title: string;
  topic: CourseCategory;
  author: string;
  curator: string;
  verificationStatus: 'da-doi-chieu' | 'dang-bien-soan';
  accessLevel: 'cong-khai' | 'hoc-vien';
  sourceCitation: string;
  summary: string;
  publishedLabel: string;
}

export interface CommunitySpacePreview {
  id: string;
  name: string;
  topic: CourseCategory;
  description: string;
  cadence: string;
  guideline: string;
}

export interface RubricScores {
  clarity: number;       // Độ rõ phát âm (1-5)
  breathControl: number; // Kiểm soát hơi (1-5)
  articulation: number;  // Tròn vành / rõ chữ (1-5)
  rhythm: number;        // Nhịp điệu / ngắt nghỉ (1-5)
  expression: number;    // Biểu cảm / truyền tải (1-5)
}

export interface OrderWithCourse extends OrderRow {
  course_title: string;
  course_slug: string;
  user_name?: string;
}

export interface SubmissionWithMeta extends SubmissionRow {
  course_title: string;
  lesson_title: string;
  student_name: string;
}

export interface StudentEnrollmentView extends EnrollmentRow {
  course: CourseDetail;
  total_published_lessons: number;
  progress_percent: number;
  lessons: LessonRow[];
}

export interface AuthSessionUser {
  id: string;
  email: string;
  profile: ProfileRow;
}

export const CATEGORY_LABELS: Record<CourseCategory, string> = {
  'giong-noi': 'Giọng nói',
  'tra-viet': 'Trà Việt',
  'thu-phap': 'Thư pháp Việt',
  'thu-cong': 'Lao tác thủ công',
  'khai-van': 'Khai vấn & Chánh niệm',
};

export const ORDER_STATUS_META: Record<
  OrderRow['status'],
  { label: string; className: string }
> = {
  pending: { label: 'Chờ thanh toán', className: 'text-[#8C631C] bg-[#8C631C]/10' },
  paid: { label: 'Đã thanh toán', className: 'text-[#1F5B42] bg-[#1F5B42]/10' },
  cancelled: { label: 'Đã hủy', className: 'text-[#5A605B] bg-[#282C29]/8' },
  expired: { label: 'Hết hạn', className: 'text-[#9B362A] bg-[#9B362A]/10' },
  failed: { label: 'Không thành công', className: 'text-[#9B362A] bg-[#9B362A]/10' },
  refunded: { label: 'Đã hoàn tiền', className: 'text-[#5A605B] bg-[#282C29]/8' },
};

export const SUBMISSION_STATUS_META: Record<
  SubmissionRow['status'],
  { label: string; className: string }
> = {
  submitted: { label: 'Đã nộp', className: 'text-[#5A605B] bg-[#282C29]/8' },
  reviewing: { label: 'Đang xem', className: 'text-[#8C631C] bg-[#8C631C]/10' },
  needs_revision: { label: 'Cần chỉnh sửa', className: 'text-[#A7674C] bg-[#A7674C]/12' },
  accepted: { label: 'Đạt yêu cầu', className: 'text-[#1F5B42] bg-[#1F5B42]/10' },
};
