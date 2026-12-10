import { useState } from 'react';
import { Eye, Pencil, Plus, Power, Trash2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAdminData } from '../../contexts/AdminDataContext';
import DataTable, { usePagination } from '../../components/admin/DataTable';
import { ConfirmAction } from '../../components/admin/AdminModal';
import { EntityCell, PageHeading, RowAction, SearchInput, SelectFilter, StatusBadge } from '../../components/admin/AdminUI';
import { effectivePrice, formatPrice, normalizeSearch } from '../../utils/catalog';
import ui from '../../components/admin/AdminUI.module.css';

const productOrders = {
  recent: (a, b) => b.release - a.release,
  name: (a, b) => a.name.localeCompare(b.name, 'pt-BR'),
  price: (a, b) => effectivePrice(a) - effectivePrice(b),
  stock: (a, b) => a.stock - b.stock,
};

export default function AdminProductsPage() {
  const { productRows, categories, updateRecord, deleteProduct, notify } = useAdminData();
  const [params, setParams] = useSearchParams();
  const [confirmation, setConfirmation] = useState(null);
  const search = params.get('q') ?? '';
  const categoryId = params.get('categoria') ?? '';
  const status = params.get('status') ?? '';
  const availability = params.get('estoque') ?? '';
  const order = params.get('ordem') ?? 'recent';
  const normalized = normalizeSearch(search);
  const rows = productRows.filter((product) =>
    normalizeSearch(product.name).includes(normalized) &&
    (!categoryId || product.categoryId === categoryId) &&
    (status === 'active' ? product.active : status === 'inactive' ? !product.active : true) &&
    (availability === 'out' ? product.stock === 0 : availability === 'available' ? product.stock > 0 : true),
  ).sort(Object.hasOwn(productOrders, order) ? productOrders[order] : productOrders.recent);
  const pagination = usePagination(rows);

  function changeParam(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === 'q' });
    pagination.setPage(1);
  }

  function clearFilters() {
    setParams({});
    pagination.setPage(1);
  }

  function applyConfirmation() {
    const { product, action } = confirmation;
    if (action === 'delete') deleteProduct(product.id);
    else updateRecord('products', { id: product.id, active: !product.active });
    notify(action === 'delete' ? 'Produto excluído.' : product.active ? 'Produto desativado.' : 'Produto ativado.');
  }

  const columns = [
    { key: 'product', label: 'Produto', render: (product) => <EntityCell name={product.name} image={product.image} /> },
    { key: 'category', label: 'Categoria', render: (product) => product.category?.name ?? '—' },
    { key: 'price', label: 'Preço', render: (product) => <strong>{formatPrice(effectivePrice(product))}</strong> },
    { key: 'stock', label: 'Estoque', render: (product) => `${product.stock} un.` },
    { key: 'status', label: 'Status', render: (product) => <StatusBadge status={product.active ? 'active' : 'inactive'} /> },
    { key: 'actions', label: 'Ações', render: (product) => (
      <div className={ui.rowActions}>
        <RowAction icon={Eye} label={`Visualizar ${product.name}`} to={`/admin/produtos/${product.id}`} />
        <RowAction icon={Pencil} label={`Editar ${product.name}`} to={`/admin/produtos/${product.id}/editar`} />
        <RowAction icon={Power} label={`${product.active ? 'Desativar' : 'Ativar'} ${product.name}`} onClick={() => setConfirmation({ product, action: 'toggle' })} />
        <RowAction icon={Trash2} danger label={`Excluir ${product.name}`} onClick={() => setConfirmation({ product, action: 'delete' })} />
      </div>
    ) },
  ];
  const deleting = confirmation?.action === 'delete';
  const verb = deleting ? 'Excluir' : confirmation?.product.active ? 'Desativar' : 'Ativar';

  return (
    <>
      <PageHeading title="Produtos" description="Gerencie as peças, os preços e a visibilidade no catálogo.">
        <Link className={ui.button} to="/admin/produtos/novo"><Plus size={17} aria-hidden="true" /> Novo produto</Link>
      </PageHeading>
      <section className={`${ui.card} ${ui.tableCard}`} aria-label="Listagem de produtos">
        <div className={ui.toolbar}>
          <SearchInput value={search} onChange={(value) => changeParam('q', value)} placeholder="Pesquisar produtos" />
          <SelectFilter label="Categoria" value={categoryId} onChange={(value) => changeParam('categoria', value)}>
            <option value="">Todas</option>
            {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </SelectFilter>
          <SelectFilter label="Status" value={status} onChange={(value) => changeParam('status', value)}>
            <option value="">Todos</option><option value="active">Ativos</option><option value="inactive">Inativos</option>
          </SelectFilter>
          <SelectFilter label="Estoque" value={availability} onChange={(value) => changeParam('estoque', value)}>
            <option value="">Qualquer</option><option value="available">Com unidades</option><option value="out">Esgotados</option>
          </SelectFilter>
          <SelectFilter label="Ordenar por" value={order} onChange={(value) => changeParam('ordem', value)}>
            <option value="recent">Mais recentes</option><option value="name">Nome (A–Z)</option>
            <option value="price">Menor preço</option><option value="stock">Menor estoque</option>
          </SelectFilter>
        </div>
        <DataTable caption="Produtos" rows={pagination.rows} columns={columns} pagination={pagination} emptyTitle="Nenhum produto encontrado"
          emptyDescription={productRows.length ? 'Ajuste os filtros ou tente outro termo.' : 'Cadastre um produto para começar.'}
          onClear={search || categoryId || status || availability ? clearFilters : undefined} />
      </section>
      {confirmation && (
        <ConfirmAction title={`${verb} produto?`} label={verb} danger={deleting}
          description={deleting
            ? `“${confirmation.product.name}” e suas variações serão removidos desta demonstração.`
            : `Alterar o status de “${confirmation.product.name}” para ${confirmation.product.active ? 'inativo' : 'ativo'} no painel?`}
          onConfirm={applyConfirmation} onDismiss={() => setConfirmation(null)} />
      )}
    </>
  );
}
