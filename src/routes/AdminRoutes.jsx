import { lazy } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { AdminDataProvider } from '../contexts/AdminDataContext';
import AdminLayout from '../layouts/AdminLayout';
import AdminLoginPage from '../pages/admin/AdminLoginPage';
import AdminProductsPage from '../pages/admin/AdminProductsPage';
import AdminProductFormPage from '../pages/admin/AdminProductFormPage';
import AdminProductPage from '../pages/admin/AdminProductPage';
import AdminCategoriesPage from '../pages/admin/AdminCategoriesPage';
import AdminAttributesPage from '../pages/admin/AdminAttributesPage';
import AdminStockPage from '../pages/admin/AdminStockPage';
import AdminSettingsPage from '../pages/admin/AdminSettingsPage';
import { EmptyState } from '../components/admin/AdminUI';
import styles from '../components/admin/AdminUI.module.css';

const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage'));

export default function AdminRoutes() {
  return (
    <AdminDataProvider>
      <Routes>
        <Route path="login" element={<AdminLoginPage />} />
        <Route element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="produtos" element={<AdminProductsPage />} />
          <Route path="produtos/novo" element={<AdminProductFormPage />} />
          <Route path="produtos/:productId/editar" element={<AdminProductFormPage />} />
          <Route path="produtos/:productId" element={<AdminProductPage />} />
          <Route path="categorias" element={<AdminCategoriesPage />} />
          <Route path="atributos" element={<AdminAttributesPage />} />
          <Route path="estoque" element={<AdminStockPage />} />
          <Route path="configuracoes" element={<AdminSettingsPage />} />
          <Route path="*" element={<EmptyState title="Página não encontrada" level={1}>
            <Link className={styles.button} to="/admin">Voltar à visão geral</Link>
          </EmptyState>} />
        </Route>
      </Routes>
    </AdminDataProvider>
  );
}
