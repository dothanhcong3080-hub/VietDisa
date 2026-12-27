import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCourseProgress,
  canAccessLesson,
  computeRubricAverage,
  getPollBackoffDelayMs,
  resolveOrderDisplayStatus,
} from './progress';
import {
  buildSubmissionStoragePath,
  isSafeHttpUrl,
  validateSubmissionFile,
} from './validators';
import { formatVnd } from './formatters';

test('formatVnd formats integer VND with no decimals', () => {
  const formatted = formatVnd(1290000);
  assert.ok(formatted.includes('1.290.000'));
  assert.ok(!formatted.includes(',00'));
  assert.equal(formatVnd(null), 'Chưa công bố');
});

test('calculateCourseProgress counts strictly published lessons and deduplicates', () => {
  const lessons = [
    { id: 'l1', is_published: true },
    { id: 'l2', is_published: true },
    { id: 'l3', is_published: true },
    { id: 'l4', is_published: true },
    { id: 'draft', is_published: false },
  ];
  const result = calculateCourseProgress(['l1', 'l1', 'l2', 'draft'], lessons);
  assert.equal(result.completedCount, 2);
  assert.equal(result.totalPublished, 4);
  assert.equal(result.percent, 50);
});

test('canAccessLesson enforces preview, active enrollment, expiry, and role rules', () => {
  const paidLesson = { is_preview: false, is_published: true, course_id: 'c1' };
  const previewLesson = { is_preview: true, is_published: true, course_id: 'c1' };
  const draftLesson = { is_preview: true, is_published: false, course_id: 'c1' };

  // Guest can view preview but not paid or draft
  assert.equal(
    canAccessLesson({ lesson: previewLesson, enrollment: null, role: null, userId: null, courseInstructorId: 'inst' }),
    true
  );
  assert.equal(
    canAccessLesson({ lesson: paidLesson, enrollment: null, role: null, userId: null, courseInstructorId: 'inst' }),
    false
  );
  assert.equal(
    canAccessLesson({ lesson: draftLesson, enrollment: null, role: null, userId: null, courseInstructorId: 'inst' }),
    false
  );

  // Student with expired enrollment cannot view paid lesson
  assert.equal(
    canAccessLesson({
      lesson: paidLesson,
      enrollment: { status: 'active', access_until: '2020-01-01T00:00:00Z', course_id: 'c1' },
      role: 'student',
      userId: 's1',
      courseInstructorId: 'inst',
      nowIso: '2026-12-27T00:00:00Z',
    }),
    false
  );

  // Student with active enrollment can view paid lesson
  assert.equal(
    canAccessLesson({
      lesson: paidLesson,
      enrollment: { status: 'active', access_until: '2027-01-01T00:00:00Z', course_id: 'c1' },
      role: 'student',
      userId: 's1',
      courseInstructorId: 'inst',
      nowIso: '2026-12-27T00:00:00Z',
    }),
    true
  );

  // Instructor owns course can access draft; unrelated instructor cannot
  assert.equal(
    canAccessLesson({
      lesson: draftLesson,
      enrollment: null,
      role: 'instructor',
      userId: 'inst',
      courseInstructorId: 'inst',
    }),
    true
  );
  assert.equal(
    canAccessLesson({
      lesson: draftLesson,
      enrollment: null,
      role: 'instructor',
      userId: 'other-inst',
      courseInstructorId: 'inst',
    }),
    false
  );
});

test('validateSubmissionFile enforces 50MB cap and allowed formats', () => {
  assert.equal(
    validateSubmissionFile({ name: 'bai-tap.m4a', size: 1024 * 1024, type: 'audio/m4a' }).ok,
    true
  );
  assert.equal(
    validateSubmissionFile({ name: 'qua-lon.mp3', size: 51 * 1024 * 1024, type: 'audio/mpeg' }).ok,
    false
  );
  assert.equal(
    validateSubmissionFile({ name: 'script.exe', size: 1000, type: 'application/x-msdownload' }).ok,
    false
  );
});

test('buildSubmissionStoragePath follows {user_id}/{course_id}/{uuid-filename}', () => {
  const path = buildSubmissionStoragePath('u-1', 'c-2', 'Bài Tập Lá Cỏ.M4A', 'uuid-99');
  assert.equal(path, 'u-1/c-2/uuid-99-bai-tap-la-co.m4a');
});

test('resolveOrderDisplayStatus never trusts returnUrl query params', () => {
  assert.equal(resolveOrderDisplayStatus('pending', 'paid'), 'pending');
  assert.equal(resolveOrderDisplayStatus('paid', 'cancelled'), 'paid');
  assert.equal(resolveOrderDisplayStatus('unknown', 'paid'), 'pending');
});

test('computeRubricAverage computes mean accurately', () => {
  assert.equal(
    computeRubricAverage({
      clarity: 4,
      breathControl: 5,
      articulation: 4,
      rhythm: 4,
      expression: 4,
    }),
    4.2
  );
});

test('getPollBackoffDelayMs bounds polling retries and stops', () => {
  assert.equal(getPollBackoffDelayMs(0), 3000);
  assert.ok((getPollBackoffDelayMs(3) ?? 0) > 3000);
  assert.equal(getPollBackoffDelayMs(8), null);
});

test('isSafeHttpUrl rejects javascript and data URLs', () => {
  assert.equal(isSafeHttpUrl('https://pay.payos.vn/web/abc'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
});
