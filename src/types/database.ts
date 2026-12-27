export type UserRole = 'student' | 'instructor' | 'admin';

export type CourseCategory =
  | 'giong-noi'
  | 'tra-viet'
  | 'thu-phap'
  | 'thu-cong'
  | 'khai-van';

export type LessonType = 'video' | 'reading' | 'practice' | 'audio';

export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'cancelled'
  | 'expired'
  | 'failed'
  | 'refunded';

export type EnrollmentStatus = 'active' | 'expired' | 'revoked';

export type SubmissionStatus =
  | 'submitted'
  | 'reviewing'
  | 'needs_revision'
  | 'accepted';

export interface ProfileRow {
  id: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface CourseRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: CourseCategory;
  cover_image_url: string | null;
  instructor_id: string;
  price_vnd: number;
  compare_at_price_vnd: number | null;
  access_days: number;
  is_featured: boolean;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface LessonResource {
  title: string;
  type: 'pdf' | 'audio' | 'text' | 'link';
  url?: string;
  note?: string;
}

export interface LessonRow {
  id: string;
  course_id: string;
  section_title: string;
  title: string;
  lesson_type: LessonType;
  content_md: string;
  video_provider: 'bunny' | 'mux' | 'cloudflare' | 'vimeo' | 'youtube' | 'none' | null;
  video_asset_id: string | null;
  video_url: string | null;
  duration_seconds: number;
  resources: LessonResource[];
  sort_order: number;
  is_preview: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrderRow {
  id: string;
  order_code: number;
  user_id: string;
  course_id: string;
  amount_vnd: number;
  currency: 'VND';
  status: OrderStatus;
  provider: 'payos';
  payment_link_id: string | null;
  checkout_url: string | null;
  qr_code: string | null;
  provider_reference: string | null;
  expires_at: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface EnrollmentRow {
  id: string;
  user_id: string;
  course_id: string;
  order_id: string | null;
  status: EnrollmentStatus;
  enrolled_at: string;
  access_until: string;
  completed_lesson_ids: string[];
  last_lesson_id: string | null;
  completed_at: string | null;
}

export interface SubmissionRow {
  id: string;
  user_id: string;
  course_id: string;
  lesson_id: string | null;
  storage_path: string;
  original_filename: string;
  content_type: string;
  size_bytes: number;
  student_note: string;
  status: SubmissionStatus;
  score: number | null;
  feedback: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}

/** Strict 6-table Supabase Database Contract */
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: Partial<ProfileRow> & { id: string };
        Update: Partial<Omit<ProfileRow, 'id' | 'role' | 'created_at'>>;
      };
      courses: {
        Row: CourseRow;
        Insert: Omit<CourseRow, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<CourseRow, 'id' | 'created_at'>>;
      };
      lessons: {
        Row: LessonRow;
        Insert: Omit<LessonRow, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<LessonRow, 'id' | 'created_at'>>;
      };
      orders: {
        Row: OrderRow;
        Insert: never; // strictly via Edge Function
        Update: never; // strictly via webhook Edge Function
      };
      enrollments: {
        Row: EnrollmentRow;
        Insert: never; // strictly via webhook RPC
        Update: never; // strictly via RPC mark_lesson_completed
      };
      submissions: {
        Row: SubmissionRow;
        Insert: Omit<SubmissionRow, 'id' | 'status' | 'score' | 'feedback' | 'reviewed_by' | 'reviewed_at' | 'created_at'>;
        Update: Partial<Pick<SubmissionRow, 'status' | 'score' | 'feedback' | 'reviewed_by' | 'reviewed_at'>>;
      };
    };
  };
}
