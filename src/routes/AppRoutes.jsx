import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import StoreLayout from '../layouts/StoreLayout';
import HomePage from '../pages/HomePage';
import CatalogPage from '../pages/CatalogPage';
import ProductPage from '../pages/ProductPage';
import NotFoundPage from '../pages/NotFoundPage';

const AdminRoutes = lazy(() => import('./AdminRoutes'));

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="admin/*" element={<Suspense fallback={<p role="status">Carregando administração…</p>}><AdminRoutes /></Suspense>} />
      <Route element={<StoreLayout />}>
        <Route index element={<HomePage />} />
        <Route path="catalogo" element={<CatalogPage />} />
        <Route path="produto/:productId" element={<ProductPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
