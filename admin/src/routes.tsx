import { createBrowserRouter } from 'react-router-dom';
import ProtectedRoute from './auth/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import Applications from './pages/Applications';
import Brands from './pages/Brands';
import Categories from './pages/Categories';
import Faqs from './pages/Faqs';
import HomeBanners from './pages/HomeBanners';
import HomeSections from './pages/HomeSections';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import Redirects from './pages/Redirects';
import Reviews from './pages/Reviews';
import Users from './pages/Users';
import MediaPage from './pages/MediaPage';
import MenusPage from './pages/MenusPage';
import SettingsPage from './pages/SettingsPage';
import Login from './pages/Login';
import StaticPages from './pages/StaticPages';
import Placeholder from './pages/Placeholder';
import ProductForm from './pages/products/ProductForm';
import ProductList from './pages/products/ProductList';

const ph = (title: string) => <Placeholder title={title} />;

export const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <Dashboard /> },
          { path: 'products', element: <ProductList /> },
          { path: 'products/new', element: <ProductForm /> },
          { path: 'products/:id/edit', element: <ProductForm /> },
          { path: 'categories', element: <Categories /> },
          { path: 'brands', element: <Brands /> },
          { path: 'home/banners', element: <HomeBanners /> },
          { path: 'home/sections', element: <HomeSections /> },
          { path: 'pages', element: <StaticPages /> },
          { path: 'applications', element: <Applications /> },
          { path: 'faqs', element: <Faqs /> },
          { path: 'leads', element: <Leads /> },
          { path: 'reviews', element: <Reviews /> },
          { path: 'media', element: <MediaPage /> },
          { path: 'menus', element: <MenusPage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: 'redirects', element: <Redirects /> },
          {
            element: <ProtectedRoute role="admin" />,
            children: [{ path: 'users', element: <Users /> }],
          },
          { path: '*', element: ph('Không tìm thấy trang') },
        ],
      },
    ],
  },
]);
