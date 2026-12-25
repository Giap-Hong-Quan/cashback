import type { RouteObject } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import DashboardPage from '../client/pages/dashboard/DashboardPage';
import MorePage from '../client/pages/more/MorePage';
import WalletPage from '../client/pages/wallet/WalletPage';
import OrdersPage from '../client/pages/orders/OrdersPage';
import CheckinPage from '../client/pages/checkin/CheckinPage';
import TasksPage from '../client/pages/tasks/TasksPage';

export const clientRoutes: RouteObject[] = [
  // Công khai cho khách & user
  {
    path: '/',
    element: <DashboardPage />,
  },
  {
    path: '/more',
    element: <MorePage />,
  },

  // Yêu cầu đăng nhập (User & Admin)
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/wallet',
        element: <WalletPage />,
      },
      {
        path: '/orders',
        element: <OrdersPage />,
      },
      {
        path: '/checkin',
        element: <CheckinPage />,
      },
      {
        path: '/tasks',
        element: <TasksPage />,
      },
    ],
  },
];
