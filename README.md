# VIETDISA SPACE — PWA v1.0

**Định vị:** Học tập và thực hành di sản Việt  
**Khẩu hiệu:** Hiểu để trân trọng – Học để thực hành – Thực hành để tiếp nối.  
**Sản phẩm đầu tiên:** Thanh Âm & Tự Tại — Hành trình tìm lại nội lực và nuôi dưỡng giọng nói chân thật.

Ứng dụng được xây dựng bằng **React + TypeScript + Vite + Tailwind CSS**, tích hợp **Supabase** (PostgreSQL, Auth, RLS, private Storage, Edge Functions), **PayOS Payment Requests + VietQR**, và **PWA** với Service Worker an toàn.

---

## 1. Kiến trúc & Nguyên tắc bảo mật

- **Đúng 6 bảng nghiệp vụ cốt lõi** trong `supabase/migrations/001_core_schema.sql`:
  1. `profiles`
  2. `courses`
  3. `lessons`
  4. `orders`
  5. `enrollments`
  6. `submissions`
  *(Các bảng `auth.users`, `storage.buckets`, `storage.objects` thuộc hệ thống Supabase.)*
- **Chế độ minh họa (DEMO MODE):** Khi chưa khai báo `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY`, ứng dụng tự động chạy bằng dữ liệu mẫu có nhãn **“Dữ liệu minh họa”**, vô hiệu hóa thanh toán thật và gắn watermark **“DEMO — KHÔNG THANH TOÁN”** trên mã QR.
- **Không lộ khóa bí mật:** Không bao giờ đưa `SUPABASE_SERVICE_ROLE_KEY`, `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, hoặc `PAYOS_CHECKSUM_KEY` vào mã frontend hay biến `VITE_*`.
- **Xác thực thanh toán phía máy chủ:** Chỉ `supabase/functions/payos-webhook` (đã xác minh chữ ký HMAC-SHA256) mới được phép gọi RPC `mark_order_paid_and_enroll` để chuyển đơn sang `paid` và cấp quyền học (idempotent). Tham số `returnUrl` và nút *“Tôi đã chuyển khoản”* chỉ đọc lại trạng thái từ DB.
- **Lưu trữ bài tập riêng tư:** Bucket `student-submissions` được cấu hình `public = false`, giới hạn `50MB`, theo cấu trúc `{user_id}/{course_id}/{uuid-filename}`. Không lưu audio/video base64 trong DB.
- **Service Worker an toàn (`public/sw.js`):** Chỉ cache app shell và tài nguyên tĩnh công khai; bỏ qua hoàn toàn `/rest/v1`, `/auth/v1`, `/functions/v1`, `/storage/v1`, `/thanh-toan`, `/hoc-vien`, `/quan-tri`, `payos.vn`, và tệp video/âm thanh.

---

## 2. Cấu hình biến môi trường

Sao chép `.env.example` thành `.env` để chạy chế độ Live với Supabase:

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<supabase-anon-or-publishable-key>
```

> Lưu ý: Chỉ sử dụng **publishable / anon key** phía trình duyệt.

---

## 3. Triển khai Supabase Migration & Edge Functions

1. **Áp dụng migration 6 bảng + RLS + RPC + private bucket:**
   ```bash
   supabase db push
   # Hoặc chạy trực tiếp nội dung supabase/migrations/001_core_schema.sql trong SQL Editor của Supabase
   ```

2. **Khai báo secrets phía máy chủ cho Edge Functions (TUYỆT ĐỐI không đặt trong frontend):**
   ```bash
   supabase secrets set \
     SUPABASE_URL="https://<project-ref>.supabase.co" \
     SUPABASE_PUBLISHABLE_KEY="<publishable-key>" \
     SUPABASE_SERVICE_ROLE_KEY="<service-role-key>" \
     PAYOS_CLIENT_ID="<payos-client-id>" \
     PAYOS_API_KEY="<payos-api-key>" \
     PAYOS_CHECKSUM_KEY="<payos-checksum-key>" \
     APP_BASE_URL="https://ten-mien-cua-ban.vn"
   ```

3. **Deploy 2 Edge Functions:**
   ```bash
   supabase functions deploy create-payment
   supabase functions deploy payos-webhook --no-verify-jwt
   ```
   *(Đã cấu hình sẵn `verify_jwt = true` cho `create-payment` và `verify_jwt = false` cho `payos-webhook` trong `supabase/config.toml`.)*

4. **Đăng ký Webhook URL với PayOS:**
   ```
   https://<project-ref>.supabase.co/functions/v1/payos-webhook
   ```

5. **Phân quyền giảng viên / quản trị viên đầu tiên:**
   Sau khi đăng ký tài khoản bình thường (mặc định là `student`), cập nhật vai trò qua SQL Editor (quyền quản trị):
   ```sql
   update public.profiles set role = 'admin' where id = '<user-uuid>';
   update public.profiles set role = 'instructor' where id = '<instructor-uuid>';
   ```

---

## 4. Kiểm thử tự động & Build

```bash
# Chạy unit tests cho logic tiến độ, phân quyền, kiểm tra file, trạng thái đơn
npx --yes tsx --test src/lib/progress.test.ts

# Kiểm tra lint và build production
npm run lint
npm run build
```

---

## 5. Checklist nghiệm thu bảo mật (Live Mode)

1. Người chưa đăng nhập chỉ xem được danh mục và bài có `is_preview = true`.
2. Học viên không mở được bài trả phí khi chưa có `enrollments` hợp lệ (`status = 'active'`, `access_until > now()`).
3. Học viên A không đọc được `orders`, `profiles`, `submissions` của học viên B.
4. Học viên không thể tự sửa `profiles.role` (RLS `with check`).
5. `create-payment` yêu cầu JWT và lấy `price_vnd` từ DB (bỏ qua giá từ client).
6. Không tồn tại biến `PAYOS_*` hoặc `SERVICE_ROLE` trong bundle `dist/`.
7. Tham số URL `?status=paid` trên `/thanh-toan/ket-qua` không cấp quyền học.
8. `payos-webhook` từ chối chữ ký sai (401), sai số tiền (422), và xử lý lặp idempotent.
9. Tệp trong bucket `student-submissions` không truy cập công khai; dùng signed URL ngắn hạn.
10. PWA không cache API riêng tư, đơn hàng, QR hoặc video.
