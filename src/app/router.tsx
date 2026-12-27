import { createBrowserRouter } from 'react-router-dom';
import { PublicLayout } from '../components/layout/PublicLayout';
import { WorkspaceLayout } from '../components/layout/WorkspaceLayout';
import { RequireAuth, RequireRole } from './route-guards';
import { HomePage } from '../pages/public/HomePage';
import { CoursesPage } from '../pages/public/CoursesPage';
import { CourseDetailPage } from '../pages/public/CourseDetailPage';
import { LibraryPage } from '../pages/public/LibraryPage';
import { CommunityPage } from '../pages/public/CommunityPage';
import { OfflinePage } from '../pages/public/OfflinePage';
import { CheckoutPage } from '../pages/public/CheckoutPage';
import { PaymentResultPage } from '../pages/public/PaymentResultPage';
import { PaymentCancelPage } from '../pages/public/PaymentCancelPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { StudentDashboardPage } from '../pages/student/StudentDashboardPage';
import { MyCoursesPage } from '../pages/student/MyCoursesPage';
import { LessonPlayerPage } from '../pages/student/LessonPlayerPage';
import { SubmissionsPage } from '../pages/student/SubmissionsPage';
import { OrdersPage } from '../pages/student/OrdersPage';
import { ProfilePage } from '../pages/student/ProfilePage';
import { StudentLibraryPage } from '../pages/student/StudentLibraryPage';
import { AdminOverviewPage } from '../pages/admin/AdminOverviewPage';
import { AdminCoursesPage } from '../pages/admin/AdminCoursesPage';
import { AdminLessonsPage } from '../pages/admin/AdminLessonsPage';
import { AdminStudentsPage } from '../pages/admin/AdminStudentsPage';
import { AdminOrdersPage } from '../pages/admin/AdminOrdersPage';
import { SubmissionQueuePage } from '../pages/admin/SubmissionQueuePage';
import { AdminReportsPage } from '../pages/admin/AdminReportsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'khoa-hoc', element: <CoursesPage /> },
      { path: 'khoa-hoc/:slug', element: <CourseDetailPage /> },
      { path: 'thu-vien', element: <LibraryPage /> },
      { path: 'cong-dong', element: <CommunityPage /> },
      { path: 'dang-nhap', element: <LoginPage /> },
      { path: 'dang-ky', element: <RegisterPage /> },
      { path: 'quen-mat-khau', element: <ForgotPasswordPage /> },
      { path: 'thanh-toan', element: <CheckoutPage /> },
      { path: 'thanh-toan/ket-qua', element: <PaymentResultPage /> },
      { path: 'thanh-toan/huy', element: <PaymentCancelPage /> },
      { path: 'offline', element: <OfflinePage /> },
    ],
  },
  {
    // Lesson player allows preview lessons for guests; paid lessons enforce access inside LessonPlayerPage
    path: '/hoc-vien/hoc/:courseId/:lessonId',
    element: <LessonPlayerPage />,
  },
  {
    path: '/hoc-vien',
    element: (
      <RequireAuth>
        <WorkspaceLayout mode="student" />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <StudentDashboardPage /> },
      { path: 'khoa-hoc-cua-toi', element: <MyCoursesPage /> },
      { path: 'bai-tap', element: <SubmissionsPage /> },
      { path: 'don-hang', element: <OrdersPage /> },
      { path: 'ho-so', element: <ProfilePage /> },
      { path: 'thu-vien', element: <StudentLibraryPage /> },
    ],
  },
  {
    path: '/quan-tri',
    element: (
      <RequireRole allowed={['instructor', 'admin']}>
        <WorkspaceLayout mode="manage" />
      </RequireRole>
    ),
    children: [
      { index: true, element: <AdminOverviewPage /> },
      { path: 'khoa-hoc', element: <AdminCoursesPage /> },
      { path: 'bai-hoc', element: <AdminLessonsPage /> },
      { path: 'hoc-vien', element: <AdminStudentsPage /> },
      { path: 'bai-nop', element: <SubmissionQueuePage /> },
      {
        path: 'don-hang',
        element: (
          <RequireRole allowed={['admin']}>
            <AdminOrdersPage />
          </RequireRole>
        ),
      },
      {
        path: 'bao-cao',
        element: (
          <RequireRole allowed={['admin']}>
            <AdminReportsPage />
          </RequireRole>
        ),
      },
    ],
  },
  {
    path: '*',
    element: <PublicLayout><HomePage /></PublicLayout>,
  },
]);
