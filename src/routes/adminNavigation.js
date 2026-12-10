import { Boxes, LayoutDashboard, Package, Palette, Settings, Shapes } from 'lucide-react';
import { matchPath } from 'react-router-dom';

export const adminNavigation = [
  { to: '/admin', label: 'Visão geral', icon: LayoutDashboard, end: true },
  { to: '/admin/produtos', label: 'Produtos', icon: Package },
  { to: '/admin/categorias', label: 'Categorias', icon: Shapes },
  { to: '/admin/atributos', label: 'Cores e tamanhos', icon: Palette },
  { to: '/admin/estoque', label: 'Estoque', icon: Boxes },
  { to: '/admin/configuracoes', label: 'Configurações', icon: Settings },
];

const productSubpages = [
  ['/admin/produtos/novo', 'Novo produto'],
  ['/admin/produtos/:productId/editar', 'Editar produto'],
  ['/admin/produtos/:productId', 'Detalhes do produto'],
];

export function adminPage(pathname) {
  const subpage = productSubpages.find(([pattern]) => matchPath(pattern, pathname));
  if (subpage) return { title: subpage[1], parent: adminNavigation[1] };
  const section = adminNavigation.find(({ to }) => matchPath(to, pathname));
  return { title: section?.label ?? 'Página não encontrada' };
}
