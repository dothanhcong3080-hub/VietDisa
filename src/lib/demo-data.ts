import type {
  EnrollmentRow,
  LessonRow,
  OrderRow,
  ProfileRow,
  SubmissionRow,
} from '../types/database';
import type {
  CommunitySpacePreview,
  CourseDetail,
  LibraryPreviewItem,
  RoadmapWeek,
  VoiceCardItem,
} from '../types/domain';

export const DEMO_IMAGES = {
  heroStudy: '/src/assets/images/hero_vietdisa_study_1798388501466.jpg',
  thanhAm: '/src/assets/images/course_thanh_am_1798388501875.jpg',
  traViet: '/src/assets/images/course_tra_viet_1798388503882.jpg',
  thuPhap: '/src/assets/images/course_thu_phap_1798388503440.jpg',
  founderHands: '/src/assets/images/founder_study_hands_1798388504914.jpg',
};

export const DEMO_PROFILES: Record<'student' | 'instructor' | 'admin', ProfileRow> = {
  student: {
    id: '00000000-0000-4000-8000-000000000101',
    full_name: 'Nguyễn Minh An',
    phone: '0901234567',
    avatar_url: null,
    role: 'student',
    created_at: '2026-10-12T08:00:00Z',
    updated_at: '2026-12-01T08:00:00Z',
  },
  instructor: {
    id: '00000000-0000-4000-8000-000000000001',
    full_name: 'Đỗ Thành Công',
    phone: null,
    avatar_url: null,
    role: 'instructor',
    created_at: '2026-01-10T08:00:00Z',
    updated_at: '2026-12-01T08:00:00Z',
  },
  admin: {
    id: '00000000-0000-4000-8000-000000000099',
    full_name: 'Quản trị VietDisa Space',
    phone: null,
    avatar_url: null,
    role: 'admin',
    created_at: '2026-01-01T08:00:00Z',
    updated_at: '2026-12-01T08:00:00Z',
  },
};

export const DEMO_STUDENTS_LIST: Array<ProfileRow & { email: string; enrolled_courses: number }> = [
  {
    ...DEMO_PROFILES.student,
    email: 'minhan@example.vn',
    enrolled_courses: 1,
  },
  {
    id: '00000000-0000-4000-8000-000000000102',
    full_name: 'Trần Thu Hà',
    phone: '0912345678',
    avatar_url: null,
    role: 'student',
    email: 'thuha@example.vn',
    enrolled_courses: 1,
    created_at: '2026-10-20T09:15:00Z',
    updated_at: '2026-11-28T09:15:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000103',
    full_name: 'Lê Hoàng Nam',
    phone: '0987654321',
    avatar_url: null,
    role: 'student',
    email: 'hoangnam@example.vn',
    enrolled_courses: 1,
    created_at: '2026-11-05T14:30:00Z',
    updated_at: '2026-12-02T14:30:00Z',
  },
  {
    ...DEMO_PROFILES.instructor,
    email: 'giangvien@vietdisa.example',
    enrolled_courses: 0,
  },
  {
    ...DEMO_PROFILES.admin,
    email: 'admin@vietdisa.example',
    enrolled_courses: 0,
  },
];

export const DEMO_COURSES: CourseDetail[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    slug: 'thanh-am-tu-tai',
    title: 'Thanh Âm & Tự Tại',
    subtitle: 'Hành trình tìm lại nội lực và nuôi dưỡng giọng nói chân thật',
    description:
      'Không phải khóa bắt chước giọng MC hay kỹ xảo trình diễn. Chương trình tập trung vào nền tảng hơi thở, phát âm rõ ràng, khả năng biểu đạt chân thật, lắng nghe sâu và nếp thực hành đều đặn qua 5 phần giáo trình cùng lộ trình 21 ngày.',
    category: 'giong-noi',
    cover_image_url: DEMO_IMAGES.thanhAm,
    instructor_id: DEMO_PROFILES.instructor.id,
    instructor_name: 'Đỗ Thành Công',
    instructor_title: 'Người sáng lập VietDisa Space · Giảng viên chính',
    price_vnd: 1290000, // Dữ liệu minh họa — khi live sẽ lấy từ Supabase
    compare_at_price_vnd: null,
    access_days: 365,
    is_featured: true,
    is_published: true,
    published_at: '2026-10-01T00:00:00Z',
    created_at: '2026-09-15T00:00:00Z',
    updated_at: '2026-12-01T00:00:00Z',
    learning_mode: 'co-phan-hoi',
    level_label: 'Cơ bản đến trung cấp',
    duration_label: '5 phần · Lộ trình 21 ngày',
    is_demo: true,
    highlights: [
      'Nhận diện mối liên hệ giữa Thân – Tâm – Giọng và vẻ đẹp tự nhiên của giọng nói riêng.',
      'Thực hành nền tảng hơi thở và kiểm soát luồng hơi qua các bài tập Lá cỏ, Cá đớp mồi, Tiếng vọng.',
      'Chỉnh sửa nguyên âm, phụ âm, khẩu hình và dấu thanh theo hướng tròn vành, rõ chữ.',
      'Áp dụng công thức Đọc – Diễn – Cảm, kể chuyện bằng hình ảnh và sự chân thành.',
      'Nộp bản thu âm thực hành và nhận phản hồi định hướng từ giảng viên theo rubric học tập.',
    ],
    faqs: [
      {
        question: 'Khóa học này có giúp tôi nói giống phát thanh viên hay MC không?',
        answer:
          'Không. Thanh Âm & Tự Tại không dạy bắt chước khuôn mẫu giọng MC. Trọng tâm là giúp bạn quay về nền tảng hơi thở, phát âm rõ ràng và nuôi dưỡng chất giọng chân thật của chính mình.',
      },
      {
        question: 'Tôi cần chuẩn bị gì để bắt đầu thực hành?',
        answer:
          'Bạn chỉ cần một không gian yên tĩnh khoảng 15–20 phút mỗi ngày, một ly nước ấm, sổ ghi chép và điện thoại hoặc thiết bị ghi âm để nộp bài tập thực hành.',
      },
      {
        question: 'Nội dung về hơi thở và giữ giọng có phải tư vấn y khoa không?',
        answer:
          'Không. Các hướng dẫn chỉ mang tính giáo dục và thực hành giọng nói thường nhật. Nếu bạn có vấn đề kéo dài về thanh quản, hô hấp hoặc sức khỏe tâm lý, vui lòng tham khảo chuyên gia y tế phù hợp.',
      },
      {
        question: 'Khi nào tôi được mở quyền học sau khi thanh toán?',
        answer:
          'Trong chế độ vận hành thực tế (Live Mode), quyền học chỉ được kích hoạt tự động sau khi máy chủ nhận và xác thực chữ ký thông báo thanh toán từ PayOS. Trong chế độ minh họa (Demo Mode), giao dịch thật đang tắt hoàn toàn.',
      },
    ],
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    slug: 'nhap-mon-tra-viet',
    title: 'Nhập môn Trà Việt & Chánh niệm',
    subtitle: 'Dữ liệu minh họa · Dự kiến mở ở giai đoạn tiếp theo',
    description:
      'Chương trình nền tảng về trà Việt: phân biệt các vùng chè, kỹ thuật điều thủy và điều trà, quy trình 9 bước pha trà chánh niệm và thưởng trà bằng năm giác quan.',
    category: 'tra-viet',
    cover_image_url: DEMO_IMAGES.traViet,
    instructor_id: DEMO_PROFILES.instructor.id,
    instructor_name: 'Đỗ Công (Thư Trà Quán)',
    instructor_title: 'Người sáng lập Thư Trà Quán & VietDisa',
    price_vnd: 0,
    compare_at_price_vnd: null,
    access_days: 365,
    is_featured: false,
    is_published: true,
    published_at: '2026-11-01T00:00:00Z',
    created_at: '2026-10-15T00:00:00Z',
    updated_at: '2026-11-15T00:00:00Z',
    learning_mode: 'tu-hoc',
    level_label: 'Cơ bản · Sắp ra mắt',
    duration_label: 'Đang biên soạn',
    is_demo: true,
    highlights: [
      'Khám phá trà Shan Tuyết cổ thụ và bản sắc trà Việt mộc mạc.',
      'Hiểu nguyên tắc Nhất thủy – Nhì trà – Tam pha – Tứ ấm.',
      'Thực hành pha trà chánh niệm như một phương tiện sống chậm.',
    ],
    faqs: [
      {
        question: 'Khóa học Trà Việt đã mở đăng ký chưa?',
        answer:
          'Hiện tại chương trình đang ở giai đoạn biên soạn học liệu. Bạn có thể đọc trước các tư liệu giới thiệu trong Thư viện tri thức.',
      },
    ],
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    slug: 'thu-phap-viet-nen-tang',
    title: 'Thư pháp Việt: Đường nét & Tâm tĩnh',
    subtitle: 'Dữ liệu minh họa · Dự kiến mở ở giai đoạn tiếp theo',
    description:
      'Làm quen với bút lông, nghiên mực, giấy dó và các thế nét căn bản của chữ Việt thư pháp, gắn liền với sự lắng dịu của hơi thở và nhịp điệu bàn tay.',
    category: 'thu-phap',
    cover_image_url: DEMO_IMAGES.thuPhap,
    instructor_id: DEMO_PROFILES.instructor.id,
    instructor_name: 'Đỗ Gia',
    instructor_title: 'Nghệ nhân thực hành Thư – Trà',
    price_vnd: 0,
    compare_at_price_vnd: null,
    access_days: 365,
    is_featured: false,
    is_published: true,
    published_at: '2026-11-10T00:00:00Z',
    created_at: '2026-10-20T00:00:00Z',
    updated_at: '2026-11-20T00:00:00Z',
    learning_mode: 'tu-hoc',
    level_label: 'Cơ bản · Sắp ra mắt',
    duration_label: 'Đang biên soạn',
    is_demo: true,
    highlights: [
      'Cầm bút, ngồi thẳng và điều phối lực cổ tay trên giấy dó.',
      'Các nét căn bản và bố cục hài hòa cho chữ Việt.',
      'Thực hành viết chánh niệm mỗi ngày.',
    ],
    faqs: [],
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    slug: 'lao-tac-thu-cong-giay-do',
    title: 'Lao tác thủ công & Chế tác giấy dó',
    subtitle: 'Dữ liệu minh họa · Khảo cứu thực hành di sản',
    description:
      'Không gian học hỏi về các thao tác thủ công truyền thống: bồi tranh, đóng sổ giấy dó và giữ gìn các vật dụng đời thường bằng đôi tay.',
    category: 'thu-cong',
    cover_image_url: null,
    instructor_id: DEMO_PROFILES.instructor.id,
    instructor_name: 'Đỗ Thành Công',
    instructor_title: 'VietDisa ArtLab & HandLab',
    price_vnd: 0,
    compare_at_price_vnd: null,
    access_days: 365,
    is_featured: false,
    is_published: false,
    published_at: null,
    created_at: '2026-11-20T00:00:00Z',
    updated_at: '2026-11-20T00:00:00Z',
    learning_mode: 'co-phan-hoi',
    level_label: 'Bản nháp nội bộ',
    duration_label: 'Đang phát triển',
    is_demo: true,
    highlights: [
      'Giới thiệu vật liệu giấy dó, hồ nếp và dụng cụ bồi dán căn bản.',
      'Thực hành đóng một cuốn sổ tay nhỏ theo phương pháp thủ công.',
    ],
    faqs: [],
  },
];

export const DEMO_LESSONS: LessonRow[] = [
  // Phần 1: Khai Tâm
  {
    id: '22222222-2222-4222-8222-222222222101',
    course_id: DEMO_COURSES[0].id,
    section_title: 'Phần 1. Khai Tâm',
    title: 'Nhận diện giọng nói & Mối liên hệ Thân – Tâm – Giọng',
    lesson_type: 'video',
    content_md: `### Ý nghĩa bài học

Mỗi người đều có một chất giọng riêng được hình thành từ thể trạng, nhịp thở, thói quen sinh hoạt và đời sống nội tâm. Trước khi chỉnh bất kỳ kỹ thuật phát âm nào, ta cần lắng nghe và nhận diện giọng nói hiện tại của mình mà không vội phán xét.

### Ba trụ cột cần quan sát

1. **Thân (Tư thế & điểm tựa)**: Khi vai gồng cứng hoặc cổ cúi về trước, luồng hơi bị chẹn lại. Hãy ngồi vững trên hai ụ ngồi, thả lỏng hàm và hai vai.
2. **Tâm (Trạng thái hiện diện)**: Sự vội vã hay lo âu thường khiến nhịp nói gấp gáp, hơi thở nông ở vùng ngực.
3. **Giọng (Âm sắc chân thật)**: Khi Thân vững và Tâm dịu lại, âm thanh phát ra tự nhiên dày, ấm và có sức nặng hơn mà không cần gồng ép.

### Bài thực hành gợi ý (Học thử)
- Ghi âm một đoạn 60 giây giới thiệu về bản thân bằng giọng thường ngày.
- Nghe lại một lần trong yên lặng và ghi chú: *Mình đang nói nhanh hay chậm? Đoạn nào nghe thấy hơi thở bị hụt?*

> **Lưu ý an toàn**: Nội dung khóa học chỉ phục vụ mục đích giáo dục và thực hành giọng nói chung. Nếu bạn có dấu hiệu khàn tiếng kéo dài, đau rát cổ họng hoặc khó thở, hãy tạm ngưng luyện tập và thăm khám bác sĩ chuyên khoa.`,
    video_provider: 'none',
    video_asset_id: null,
    video_url: null,
    duration_seconds: 720,
    resources: [
      { title: 'Phiếu tự quan sát giọng nói đầu khóa (PDF mẫu)', type: 'pdf', note: 'Dữ liệu minh họa' },
    ],
    sort_order: 1,
    is_preview: true,
    is_published: true,
    created_at: '2026-10-01T00:00:00Z',
    updated_at: '2026-10-01T00:00:00Z',
  },
  {
    id: '22222222-2222-4222-8222-222222222102',
    course_id: DEMO_COURSES[0].id,
    section_title: 'Phần 1. Khai Tâm',
    title: 'Buông bỏ khuôn mẫu bắt chước & Trân trọng giọng nói riêng',
    lesson_type: 'reading',
    content_md: `### Không biến mình thành bản sao

Nhiều người tìm đến luyện giọng với mong muốn có giọng trầm vang như phát thanh viên hoặc sắc sảo như MC truyền hình. Tuy nhiên, khi cố mặc một "chiếc áo âm thanh" không vừa vặn, người nói dễ mỏi mệt và người nghe cũng cảm nhận sự gượng gạo.

### Nguyên tắc "Xả vai" trên hành trình luyện giọng
- Chấp nhận chất giọng vùng miền và âm vực tự nhiên của mình.
- Học kỹ thuật để giọng **rõ ràng hơn, bền bỉ hơn và truyền tải chân thành hơn**, không phải để che giấu bản sắc.
- Mỗi tuần chọn một khoảnh khắc trò chuyện bình thường để thử nói chậm hơn khoảng 10% và lắng nghe trọn vẹn câu trả lời của người đối diện.`,
    video_provider: 'none',
    video_asset_id: null,
    video_url: null,
    duration_seconds: 480,
    resources: [],
    sort_order: 2,
    is_preview: true,
    is_published: true,
    created_at: '2026-10-01T00:00:00Z',
    updated_at: '2026-10-01T00:00:00Z',
  },
  // Phần 2: Luyện Khí
  {
    id: '22222222-2222-4222-8222-222222222201',
    course_id: DEMO_COURSES[0].id,
    section_title: 'Phần 2. Luyện Khí',
    title: 'Hơi thở bụng tự nhiên & Kiểm soát luồng hơi',
    lesson_type: 'practice',
    content_md: `### Hơi thở là nhiên liệu của âm thanh

Để nói lâu không mệt và cuối câu không bị tụt hơi, hãy chuyển dần từ nhịp thở nông vùng ngực sang nhịp thở sâu mềm mại có sự phối hợp của cơ hoành.

### Thực hành căn bản
1. Đặt một tay lên ngực, một tay đặt nhẹ vùng bụng dưới rốn.
2. Hít vào chậm rãi bằng mũi trong 4 nhịp, cảm nhận bụng phình nhẹ ra, vai không nhô lên.
3. Thở ra đều bằng âm *"xì..."* mỏng và liên tục trong 8 nhịp (khi quen dần nâng lên 12 nhịp).
4. Lặp lại 5 vòng mỗi buổi sáng, dừng lại ngay nếu thấy chóng mặt.`,
    video_provider: 'none',
    video_asset_id: null,
    video_url: null,
    duration_seconds: 900,
    resources: [{ title: 'Nhịp đếm thở 4–8 (tài liệu hướng dẫn)', type: 'text', note: 'Minh họa' }],
    sort_order: 3,
    is_preview: false,
    is_published: true,
    created_at: '2026-10-01T00:00:00Z',
    updated_at: '2026-10-01T00:00:00Z',
  },
  {
    id: '22222222-2222-4222-8222-222222222202',
    course_id: DEMO_COURSES[0].id,
    section_title: 'Phần 2. Luyện Khí',
    title: 'Ba bài tập điều khí: Lá cỏ, Cá đớp mồi & Tiếng vọng',
    lesson_type: 'practice',
    content_md: `### 1. Bài tập "Lá cỏ"
Tưởng tượng trước môi là một ngọn cỏ mảnh (hoặc cầm một dải giấy mỏng). Thổi luồng hơi thật đều, nhẹ và liên tục sao cho ngọn cỏ rung đều ổn định, không bị quật gập đột ngột.

### 2. Bài tập "Cá đớp mồi"
Thực hành lấy hơi nhanh, êm và sâu qua miệng mở nhẹ tự nhiên (không rít hơi căng cổ họng), giữ nhịp nghỉ ngắn 1 giây rồi đẩy âm gọn gàng.

### 3. Bài tập "Tiếng vọng"
Đứng thẳng thả lỏng, phát âm *"m... / n... / ng..."* nhỏ nhẹ, cảm nhận độ rung nhẹ quanh môi và sống mũi trước khi mở rộng sang nguyên âm *"a – o – u"*.

### Yêu cầu nộp bài thực hành
Ghi âm 3 lượt thực hiện bài "Lá cỏ" (âm *xì*) và 1 lượt bài "Tiếng vọng", đính kèm ghi chú về cảm nhận vùng cổ họng và bụng.`,
    video_provider: 'none',
    video_asset_id: null,
    video_url: null,
    duration_seconds: 1080,
    resources: [{ title: 'Hướng dẫn ghi âm bài tập Luyện Khí', type: 'pdf', note: 'Dữ liệu minh họa' }],
    sort_order: 4,
    is_preview: false,
    is_published: true,
    created_at: '2026-10-01T00:00:00Z',
    updated_at: '2026-10-01T00:00:00Z',
  },
  // Phần 3: Luyện Hình
  {
    id: '22222222-2222-4222-8222-222222222301',
    course_id: DEMO_COURSES[0].id,
    section_title: 'Phần 3. Luyện Hình',
    title: 'Khẩu hình, nguyên âm, phụ âm & Sửa lỗi phát âm thường gặp',
    lesson_type: 'video',
    content_md: `### Điêu khắc âm thanh cho rõ chữ

Khẩu hình đóng vai trò như hộp cộng hưởng và khuôn đúc cho từng tiếng Việt. Khi hàm mở đủ độ và lưỡi đặt đúng vị trí, tiếng nói trở nên sáng rõ mà không cần phải hét lớn.

### Điểm cần chú ý
- **Nguyên âm mở (a, ă, â, e, ê)**: Hạ hàm tự nhiên, tránh bẹt khẩu hình sang ngang quá mức.
- **Nguyên âm tròn môi (o, ô, u, ư)**: Giữ môi mềm mại, gom âm gọn về phía trước.
- **Phụ âm dễ lẫn**: Tự rà soát theo vùng miền của riêng bạn (ví dụ *l/n*, *ch/tr*, *s/x*, *d/gi/r*) và luyện chậm từng cặp từ.`,
    video_provider: 'none',
    video_asset_id: null,
    video_url: null,
    duration_seconds: 960,
    resources: [],
    sort_order: 5,
    is_preview: false,
    is_published: true,
    created_at: '2026-10-01T00:00:00Z',
    updated_at: '2026-10-01T00:00:00Z',
  },
  {
    id: '22222222-2222-4222-8222-222222222302',
    course_id: DEMO_COURSES[0].id,
    section_title: 'Phần 3. Luyện Hình',
    title: 'Dấu thanh tiếng Việt & Luyện đọc chuẩn nhịp',
    lesson_type: 'practice',
    content_md: `### Sáu thanh điệu là âm nhạc của tiếng Việt

Sáu thanh (*ngang, huyền, sắc, hỏi, ngã, nặng*) tạo nên độ ngân và giai điệu rất giàu cảm xúc. Thực hành đọc chậm từng câu ngắn, chú ý giữ đúng đường nét cao độ của dấu *hỏi* và dấu *ngã* mà không gồng cổ họng.

### Bài đọc rèn nhịp
> *"Trà còn ấm trên bàn gỗ cũ. Nắng sớm qua khe liếp chạm nhẹ mặt giấy dó. Mỗi âm thanh cất lên khi tâm yên đều mang một khoảng lặng đi cùng."*`,
    video_provider: 'none',
    video_asset_id: null,
    video_url: null,
    duration_seconds: 840,
    resources: [{ title: 'Bảng cặp từ đối chiếu dấu thanh', type: 'pdf', note: 'Minh họa' }],
    sort_order: 6,
    is_preview: false,
    is_published: true,
    created_at: '2026-10-01T00:00:00Z',
    updated_at: '2026-10-01T00:00:00Z',
  },
  // Phần 4: Luyện Thần
  {
    id: '22222222-2222-4222-8222-222222222401',
    course_id: DEMO_COURSES[0].id,
    section_title: 'Phần 4. Luyện Thần',
    title: 'Công thức Đọc – Diễn – Cảm & Kể chuyện bằng hình ảnh',
    lesson_type: 'video',
    content_md: `### Từ đọc đúng đến nói chạm

- **Đọc (Nền tảng)**: Phát âm chính xác, ngắt nghỉ đúng nghĩa câu.
- **Diễn (Bố cục âm thanh)**: Biết đâu là điểm nhấn, chỗ nào nên chậm lại để người nghe kịp tiếp nhận.
- **Cảm (Nội lực thật)**: Gọi hình ảnh sống động trong tâm trí trước khi cất lời (*visual storytelling*). Khi bạn thật sự thấy khung cảnh, âm sắc tự nhiên biến chuyển mà không cần làm quá.

### Nhập vai và Xả vai
Khi kể chuyện hoặc trích đọc văn bản văn học, hãy mượn cảm xúc của nhân vật bằng sự đồng cảm, nhưng giữ cho tâm mình tỉnh táo và bình an khi khép lại câu chữ.`,
    video_provider: 'none',
    video_asset_id: null,
    video_url: null,
    duration_seconds: 1140,
    resources: [],
    sort_order: 7,
    is_preview: false,
    is_published: true,
    created_at: '2026-10-01T00:00:00Z',
    updated_at: '2026-10-01T00:00:00Z',
  },
  {
    id: '22222222-2222-4222-8222-222222222402',
    course_id: DEMO_COURSES[0].id,
    section_title: 'Phần 4. Luyện Thần',
    title: 'Lòng trắc ẩn trong giọng nói & Thực hành Voice Cards',
    lesson_type: 'practice',
    content_md: `### Lòng trắc ẩn khiến lời nói trở nên hiền hòa

Người nghe luôn cảm nhận được ý định phía sau câu nói. Một câu nói thẳng thắn nhưng đặt trên sự tôn trọng và mong muốn hiểu nhau sẽ dễ được đón nhận hơn lời nói bóng bẩy thiếu chân thành.

### Thực hành Voice Cards
Chọn một trong bốn thẻ luyện đọc ở phần Phụ lục: *Hịch Tướng Sĩ* (hào sảng), *Lời ru* (ấm áp), *Tản văn thiền* (tĩnh lặng), hoặc *Trích đoạn văn học* (tự sự). Ghi âm bản đọc hoàn chỉnh và nộp để giảng viên phản hồi.`,
    video_provider: 'none',
    video_asset_id: null,
    video_url: null,
    duration_seconds: 900,
    resources: [{ title: 'Bộ thẻ luyện đọc Voice Cards (trích lục)', type: 'text', note: 'Phụ lục khóa học' }],
    sort_order: 8,
    is_preview: false,
    is_published: true,
    created_at: '2026-10-01T00:00:00Z',
    updated_at: '2026-10-01T00:00:00Z',
  },
  // Phần 5: Dưỡng
  {
    id: '22222222-2222-4222-8222-222222222501',
    course_id: DEMO_COURSES[0].id,
    section_title: 'Phần 5. Dưỡng',
    title: 'Bảo vệ giọng, Tịnh khẩu & Lắng nghe sâu',
    lesson_type: 'reading',
    content_md: `### Dưỡng giọng trong đời sống thường nhật

- Uống đủ nước ấm theo từng ngụm nhỏ trong ngày; hạn chế lạm dụng đồ uống quá lạnh hoặc nói lớn kéo dài trong môi trường ồn.
- Thực hành **tịnh khẩu ngắn** (15–30 phút yên lặng mỗi sáng hoặc tối) để cho thanh đới và tâm trí được nghỉ ngơi.
- Luyện **lắng nghe sâu**: khi người khác đang nói, nghe trọn ý thay vì vội chuẩn bị câu phản đáp.

### Khép lại khóa học – Mở ra nếp sống
Duy trì 10–15 phút thực hành mỗi ngày sau khi kết thúc lộ trình 21 ngày để hơi thở và giọng nói tiếp tục trưởng thành theo thời gian.`,
    video_provider: 'none',
    video_asset_id: null,
    video_url: null,
    duration_seconds: 600,
    resources: [{ title: 'Nhật ký duy trì thực hành 21 ngày', type: 'pdf', note: 'Dữ liệu minh họa' }],
    sort_order: 9,
    is_preview: false,
    is_published: true,
    created_at: '2026-10-01T00:00:00Z',
    updated_at: '2026-10-01T00:00:00Z',
  },
];

export const ROADMAP_21_DAYS: RoadmapWeek[] = [
  {
    week: 1,
    title: 'Tuần 1 — Thanh lọc & xây nền',
    focus: 'Thở, tư thế, nhận diện giọng và thực hành tịnh khẩu ngắn mỗi ngày.',
    practices: [
      'Ngày 1–2: Ghi âm giọng mộc đầu khóa, quan sát tư thế ngồi và độ thả lỏng vai hàm.',
      'Ngày 3–5: Hơi thở bụng 4–8, bài tập Lá cỏ và Cá đớp mồi (10 phút mỗi sáng).',
      'Ngày 6–7: Thực hành Tiếng vọng và 20 phút tịnh khẩu nghỉ ngơi cho giọng.',
    ],
  },
  {
    week: 2,
    title: 'Tuần 2 — Điêu khắc âm thanh',
    focus: 'Khẩu hình, phụ âm, dấu thanh và nhịp điệu đọc chậm rõ chữ.',
    practices: [
      'Ngày 8–10: Mở khẩu hình nguyên âm cơ bản, rà soát các cặp phụ âm dễ lẫn.',
      'Ngày 11–12: Rèn đường nét 6 thanh điệu tiếng Việt, đặc biệt thanh hỏi và thanh ngã.',
      'Ngày 13–14: Đọc đoạn văn ngắn giữ nhịp ngắt nghỉ mạch lạc và nộp bản thu giữa kỳ.',
    ],
  },
  {
    week: 3,
    title: 'Tuần 3 — Thổi hồn & cảm xúc',
    focus: 'Kể chuyện, biểu cảm tự nhiên và thực hành bài đọc tổng hợp.',
    practices: [
      'Ngày 15–17: Áp dụng công thức Đọc – Diễn – Cảm cùng kỹ thuật hình dung hình ảnh.',
      'Ngày 18–19: Thực hành với bộ Voice Cards (Hịch Tướng Sĩ, lời ru, tản văn thiền).',
      'Ngày 20–21: Ghi âm bài đọc tổng hợp cuối lộ trình, đối chiếu lại với bản thu Ngày 1.',
    ],
  },
];

export const VOICE_CARDS: VoiceCardItem[] = [
  {
    id: 'vc-1',
    title: 'Hịch Tướng Sĩ (Trích đoạn phù hợp thực hành)',
    genre: 'Hào sảng · Hơi thở dài',
    sourceNote: 'Tác phẩm văn học trung đại — Trần Quốc Tuấn (phạm vi công cộng)',
    excerpt:
      'Nay các ngươi nhìn chủ nhục mà không biết lo, thấy nước nhục mà không biết thẹn... Há không nên cùng ta đồng lòng giữ lấy giang sơn hay sao?',
    practicePrompt: 'Rèn độ chắc của cột hơi bụng, giữ âm trầm ấm không gằn cổ, ngắt nhịp rõ trước câu hỏi tu từ.',
  },
  {
    id: 'vc-2',
    title: 'Lời ru dân gian Bắc Bộ',
    genre: 'Ấm áp · Nhịp điệu êm',
    sourceNote: 'Ca dao dân gian Việt Nam (phạm vi công cộng)',
    excerpt:
      'Con cò mà đi ăn đêm, đậu phải cành mềm lộn cổ xuống ao. Ông ơi ông vớt tôi nao, tôi có lòng nào ông hãy xáo măng...',
    practicePrompt: 'Rèn sự mềm mại của nguyên âm mở và độ ngân nhẹ nhàng giữa các vế câu, giữ cảm giác gần gũi.',
  },
  {
    id: 'vc-3',
    title: 'Tản văn thiền (Minh họa thực hành)',
    genre: 'Tĩnh lặng · Khoảng lặng',
    sourceNote: 'Văn bản minh họa nội bộ VietDisa Space',
    excerpt:
      'Khi chén trà vừa rót ra, ta không vội uống. Chỉ ngồi nhìn làn khói mỏng bay lên trong ánh nắng sớm, nghe tiếng gió khẽ chạm mái ngói cũ, và nhận ra mình đang ở trọn vẹn tại nơi này.',
    practicePrompt: 'Rèn tốc độ nói chậm rãi, giữ khoảng nghỉ tự nhiên 1–2 giây sau mỗi hình ảnh.',
  },
  {
    id: 'vc-4',
    title: 'Trích đoạn tự sự văn học',
    genre: 'Tự sự · Visual storytelling',
    sourceNote: 'Văn bản minh họa luyện đọc — VietDisa Space',
    excerpt:
      'Con đường làng đầu thu mát dịu mùi rơm mới. Hai bên bờ rào, những chùm hoa dại còn đọng sương trắng, lặng lẽ mở cánh khi tiếng chổi tre quét sân xa dần.',
    practicePrompt: 'Hình dung màu sắc, mùi hương và khoảng cách trước khi đọc từng câu để giọng chuyển biến tự nhiên.',
  },
];

export const DEMO_ENROLLMENTS: EnrollmentRow[] = [
  {
    id: '33333333-3333-4333-8333-333333333101',
    user_id: DEMO_PROFILES.student.id,
    course_id: DEMO_COURSES[0].id,
    order_id: '44444444-4444-4444-8444-444444444101',
    status: 'active',
    enrolled_at: '2026-11-12T04:10:00Z',
    access_until: '2027-11-12T04:10:00Z',
    completed_lesson_ids: [
      '22222222-2222-4222-8222-222222222101',
      '22222222-2222-4222-8222-222222222102',
      '22222222-2222-4222-8222-222222222201',
    ],
    last_lesson_id: '22222222-2222-4222-8222-222222222202',
    completed_at: null,
  },
];

export const DEMO_ORDERS: OrderRow[] = [
  {
    id: '44444444-4444-4444-8444-444444444101',
    order_code: 100042,
    user_id: DEMO_PROFILES.student.id,
    course_id: DEMO_COURSES[0].id,
    amount_vnd: 1290000,
    currency: 'VND',
    status: 'paid',
    provider: 'payos',
    payment_link_id: 'demo_link_100042',
    checkout_url: null,
    qr_code: null,
    provider_reference: 'DEMO-REF-100042',
    expires_at: '2026-11-12T04:25:00Z',
    paid_at: '2026-11-12T04:09:42Z',
    created_at: '2026-11-12T04:05:10Z',
    updated_at: '2026-11-12T04:09:42Z',
  },
  {
    id: '44444444-4444-4444-8444-444444444102',
    order_code: 100058,
    user_id: '00000000-0000-4000-8000-000000000102',
    course_id: DEMO_COURSES[0].id,
    amount_vnd: 1290000,
    currency: 'VND',
    status: 'pending',
    provider: 'payos',
    payment_link_id: 'demo_link_100058',
    checkout_url: null,
    qr_code: '00020101021238570010A000000727012700069704220113DEMO-VIETDISA520400005303704540712900005802VN62180814DEMO 10005863040000',
    provider_reference: null,
    expires_at: '2026-12-28T08:00:00Z',
    paid_at: null,
    created_at: '2026-12-26T09:15:00Z',
    updated_at: '2026-12-26T09:15:00Z',
  },
  {
    id: '44444444-4444-4444-8444-444444444103',
    order_code: 100039,
    user_id: '00000000-0000-4000-8000-000000000103',
    course_id: DEMO_COURSES[0].id,
    amount_vnd: 1290000,
    currency: 'VND',
    status: 'paid',
    provider: 'payos',
    payment_link_id: 'demo_link_100039',
    checkout_url: null,
    qr_code: null,
    provider_reference: 'DEMO-REF-100039',
    expires_at: '2026-11-05T15:00:00Z',
    paid_at: '2026-11-05T14:42:10Z',
    created_at: '2026-11-05T14:38:00Z',
    updated_at: '2026-11-05T14:42:10Z',
  },
];

export const DEMO_SUBMISSIONS: SubmissionRow[] = [
  {
    id: '55555555-5555-4555-8555-555555555101',
    user_id: DEMO_PROFILES.student.id,
    course_id: DEMO_COURSES[0].id,
    lesson_id: '22222222-2222-4222-8222-222222222201',
    storage_path: `${DEMO_PROFILES.student.id}/${DEMO_COURSES[0].id}/demo-uuid-hoi-tho-4-8.m4a`,
    original_filename: 'minh-an-luyen-khi-ngay-4.m4a',
    content_type: 'audio/m4a',
    size_bytes: 2841200,
    student_note: 'Em tập vào buổi sáng sau khi uống nước ấm. Vòng thứ 4 giữ được hơi dài hơn nhưng vai còn hơi căng.',
    status: 'accepted',
    score: 4.2,
    feedback:
      'Âm phát ra êm và rõ hơn bản ghi ngày đầu. Bạn đã bắt đầu đặt được nhịp thở xuống sâu hơn. Tuần tới hãy thả lỏng thêm phần hàm và dừng nghỉ 1 giây trước khi lấy hơi mới.',
    reviewed_by: DEMO_PROFILES.instructor.id,
    reviewed_at: '2026-11-22T10:30:00Z',
    created_at: '2026-11-20T07:15:00Z',
  },
  {
    id: '55555555-5555-4555-8555-555555555102',
    user_id: '00000000-0000-4000-8000-000000000103',
    course_id: DEMO_COURSES[0].id,
    lesson_id: '22222222-2222-4222-8222-222222222202',
    storage_path: `00000000-0000-4000-8000-000000000103/${DEMO_COURSES[0].id}/demo-uuid-la-co.mp3`,
    original_filename: 'hoang-nam-bai-tap-la-co.mp3',
    content_type: 'audio/mpeg',
    size_bytes: 3420100,
    student_note: 'Em gửi bài tập Lá cỏ và Tiếng vọng. Nhờ thầy xem giúp đoạn chuyển sang âm a.',
    status: 'submitted',
    score: null,
    feedback: null,
    reviewed_by: null,
    reviewed_at: null,
    created_at: '2026-12-24T13:20:00Z',
  },
];

export const DEMO_LIBRARY_ITEMS: LibraryPreviewItem[] = [
  {
    id: 'lib-1',
    title: 'Tinh thần "Dĩ Thư, Trà nhi Quán đạo" trong đời sống hiện đại',
    topic: 'tra-viet',
    author: 'Đỗ Thành Công (Đỗ Công)',
    curator: 'Ban biên tập VietDisa Space',
    verificationStatus: 'da-doi-chieu',
    accessLevel: 'cong-khai',
    sourceCitation: 'Hương Trà ký (tài liệu gốc Thư Trà Quán – VietDisa)',
    summary:
      'Mượn thư pháp và trà thiền làm chất liệu để quán chiếu, chậm lại, rèn sự chú tâm và tự chữa lành ngay trong nhịp sống thường nhật.',
    publishedLabel: 'Lưu trữ mẫu · 2026',
  },
  {
    id: 'lib-2',
    title: 'Nguyên tắc điều thủy và điều trà: Không gian của sự tùy duyên',
    topic: 'tra-viet',
    author: 'Đỗ Gia',
    curator: 'VietDisa TeaLab',
    verificationStatus: 'da-doi-chieu',
    accessLevel: 'cong-khai',
    sourceCitation: 'Tài liệu lớp Đạo Trà & Hiểu về Trà (Thư Trà Quán)',
    summary:
      'Tổng hợp các tiêu chuẩn thực hành cơ bản về nước pha trà (TDS, pH), nhiệt độ hãm cho 8 dòng trà phổ biến và lối pha phi công thức.',
    publishedLabel: 'Lưu trữ mẫu · 2026',
  },
  {
    id: 'lib-3',
    title: 'Thân – Tâm – Giọng: Nền tảng quan sát trước khi luyện kỹ thuật',
    topic: 'giong-noi',
    author: 'Đỗ Thành Công',
    curator: 'VietDisa Space',
    verificationStatus: 'da-doi-chieu',
    accessLevel: 'hoc-vien',
    sourceCitation: 'Giáo trình Thanh Âm & Tự Tại — Phần 1. Khai Tâm',
    summary:
      'Ghi chép thực hành giúp người học nhận diện vai trò của tư thế, hơi thở và sự thả lỏng tâm trí trước khi chỉnh khẩu hình phát âm.',
    publishedLabel: 'Tư liệu học viên · 2026',
  },
  {
    id: 'lib-4',
    title: 'Trà Sen Bách Diệp Hồ Tây: Nghệ thuật dệt hương thủ công',
    topic: 'tra-viet',
    author: 'Nhóm khảo cứu VietDisa',
    curator: 'Ban biên tập VietDisa Space',
    verificationStatus: 'dang-bien-soan',
    accessLevel: 'cong-khai',
    sourceCitation: 'Hương Trà ký & Quyết định 2316/QĐ-BVHTTDL (8/2024)',
    summary:
      'So sánh kỹ thuật ướp xổi và ướp gạo sen truyền thống với 1.000–1.400 bông sen Bách Diệp cho 1 kg trà qua nhiều lượt vào hương – sấy khô.',
    publishedLabel: 'Đang biên soạn · 2026',
  },
];

export const DEMO_COMMUNITY_SPACES: CommunitySpacePreview[] = [
  {
    id: 'com-1',
    name: 'Phòng tập Thanh Âm',
    topic: 'giong-noi',
    description: 'Không gian học viên chia sẻ tiến trình 21 ngày luyện giọng, ghi chú bài tập và lắng nghe góp ý xây dựng.',
    cadence: 'Sinh hoạt định kỳ theo khóa',
    guideline: 'Tôn trọng chất giọng riêng của mỗi người, góp ý nhẹ nhàng và cụ thể.',
  },
  {
    id: 'com-2',
    name: 'Bàn Trà Thực Hành',
    topic: 'tra-viet',
    description: 'Nơi trao đổi kinh nghiệm chọn nước, giữ ấm, cảm nhận vị trà theo tinh thần mộc mạc và xả vai.',
    cadence: 'Dự kiến mở cùng khóa Trà Việt',
    guideline: 'Tránh phô trương vật phẩm; chia sẻ từ trải nghiệm thưởng trà thật.',
  },
  {
    id: 'com-3',
    name: 'Thư phòng & Lao tác',
    topic: 'thu-phap',
    description: 'Nhật ký thực hành nét bút, giấy dó, đóng sổ và các thao tác thủ công gìn giữ nếp xưa.',
    cadence: 'Dự kiến mở ở giai đoạn 2',
    guideline: 'Tập trung vào sự đều đặn và kiên nhẫn trong từng đường nét nhỏ.',
  },
];

export const RUBRIC_CRITERIA = [
  { key: 'clarity' as const, label: 'Độ rõ phát âm', desc: 'Từng tiếng được phát ra sáng rõ, không nuốt âm.' },
  { key: 'breathControl' as const, label: 'Kiểm soát hơi', desc: 'Hơi thở đều, cuối câu không bị hụt hoặc gồng cổ.' },
  { key: 'articulation' as const, label: 'Tròn vành / rõ chữ', desc: 'Khẩu hình mở đủ, phân biệt tốt nguyên âm và dấu thanh.' },
  { key: 'rhythm' as const, label: 'Nhịp điệu / ngắt nghỉ', desc: 'Tốc độ vừa phải, biết dừng nghỉ đúng mạch ý.' },
  { key: 'expression' as const, label: 'Biểu cảm / truyền tải', desc: 'Âm sắc chân thành, có hình ảnh và sự kết nối.' },
];
