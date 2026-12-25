import { lazy, Suspense } from 'react';
import type { RouteObject } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';

const AdminLayout = lazy(() => import('../admin/layouts/AdminLayout'));
const AdminOverviewPage = lazy(() => import('../admin/pages/AdminOverviewPage'));
const AdminWithdrawalsPage = lazy(() => import('../admin/pages/AdminWithdrawalsPage'));
const AdminOrdersPage = lazy(() => import('../admin/pages/AdminOrdersPage'));
const AdminUsersPage = lazy(() => import('../admin/pages/AdminUsersPage'));
const AdminRewardsPage = lazy(() => import('../admin/pages/AdminRewardsPage'));
const AdminAuditLogsPage = lazy(() => import('../admin/pages/AdminAuditLogsPage'));

const AdminFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#FFF9F5] text-sm font-bold text-[#EE4D2D]">
    Đang tải khu vực quản trị...
  </div>
);

const withSuspense = (node: React.ReactNode) => (
  <Suspense fallback={<AdminFallback />}>{node}</Suspense>
);

export const adminRoutes: RouteObject[] = [
  {
    element: <ProtectedRoute allowedRoles={['ADMIN']} />,
    children: [
      {
        path: '/admin',
        element: withSuspense(<AdminLayout />),
        children: [
          {
            index: true,
            element: withSuspense(<AdminOverviewPage />),
          },
          {
            path: 'withdrawals',
            element: withSuspense(<AdminWithdrawalsPage />),
          },
          {
            path: 'orders',
            element: withSuspense(<AdminOrdersPage />),
          },
          {
            path: 'users',
            element: withSuspense(<AdminUsersPage />),
          },
          {
            path: 'rewards',
            element: withSuspense(<AdminRewardsPage />),
          },
          {
            path: 'audit-logs',
            element: withSuspense(<AdminAuditLogsPage />),
          },
        ],
      },
    ],
  },
];
