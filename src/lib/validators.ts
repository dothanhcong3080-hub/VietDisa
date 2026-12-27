import { z } from 'zod';
import {
  ALLOWED_SUBMISSION_EXTENSIONS,
  ALLOWED_SUBMISSION_MIMES,
  MAX_SUBMISSION_BYTES,
} from './env';

export const loginSchema = z.object({
  email: z.string().trim().email('Vui lòng nhập email hợp lệ.'),
  password: z.string().min(6, 'Mật khẩu cần tối thiểu 6 ký tự.'),
});

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Vui lòng nhập họ và tên đầy đủ.'),
  email: z.string().trim().email('Vui lòng nhập email hợp lệ.'),
  password: z.string().min(8, 'Mật khẩu cần tối thiểu 8 ký tự để bảo đảm an toàn.'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Mật khẩu xác nhận không khớp.',
  path: ['confirmPassword'],
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Vui lòng nhập email đã đăng ký.'),
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Họ tên tối thiểu 2 ký tự.').max(120),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^[0-9+\s.-]{8,16}$/.test(val),
      'Số điện thoại chưa đúng định dạng.'
    ),
});

export function validateSubmissionFile(file: {
  name: string;
  size: number;
  type: string;
}): { ok: true } | { ok: false; error: string } {
  if (!file.name || file.size <= 0) {
    return { ok: false, error: 'Tệp tin rỗng hoặc không hợp lệ.' };
  }
  if (file.size > MAX_SUBMISSION_BYTES) {
    return {
      ok: false,
      error: 'Dung lượng tệp vượt quá giới hạn 50MB. Vui lòng nén hoặc cắt ngắn bản ghi.',
    };
  }
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!ALLOWED_SUBMISSION_EXTENSIONS.includes(ext)) {
    return {
      ok: false,
      error: 'Định dạng không được hỗ trợ. Chấp nhận: mp3, wav, m4a, pdf, jpg, png.',
    };
  }
  if (file.type && !ALLOWED_SUBMISSION_MIMES.includes(file.type.toLowerCase())) {
    return {
      ok: false,
      error: 'Loại nội dung (MIME) không phù hợp với tệp bài tập.',
    };
  }
  return { ok: true };
}

/** Strict storage path convention: {user_id}/{course_id}/{uuid-filename} */
export function buildSubmissionStoragePath(
  userId: string,
  courseId: string,
  originalFilename: string,
  uuid: string
): string {
  const safeName = originalFilename
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'bai-tap';
  return `${userId}/${courseId}/${uuid}-${safeName}`;
}

export function isSafeHttpUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
