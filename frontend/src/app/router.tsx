import { createBrowserRouter } from 'react-router';
import { Layout } from './Layout';
import { SearchPage } from '../pages/SearchPage';
import { VehiclePage } from '../pages/VehiclePage';
import { RegisterPage } from '../pages/RegisterPage';
import { ServicePanelPage } from '../pages/ServicePanelPage';
import { AdminPanelPage } from '../pages/AdminPanelPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <SearchPage /> },
      { path: 'vehicle/:tokenId', element: <VehiclePage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'service', element: <ServicePanelPage /> },
      { path: 'admin', element: <AdminPanelPage /> },
    ],
  },
]);
