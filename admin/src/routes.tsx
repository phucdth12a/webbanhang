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
          { path: 'reviews', element: ph('Đánh giá') },
          { path: 'media', element: ph('Thư viện ảnh') },
          { path: 'menus', element: ph('Menu') },
          { path: 'settings', element: ph('Cài đặt') },
          { path: 'redirects', element: ph('Redirect') },
          {
            element: <ProtectedRoute role="admin" />,
            children: [{ path: 'users', element: ph('Người dùng') }],
          },
          { path: '*', element: ph('Không tìm thấy trang') },
        ],
      },
    ],
  },
]);
