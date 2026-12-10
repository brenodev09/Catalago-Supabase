import { useState } from 'react';
import { AlertTriangle, CircleOff, PackageCheck, PencilLine } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useAdminData } from '../../contexts/AdminDataContext';
import AdminModal from '../../components/admin/AdminModal';
import DataTable, { usePagination } from '../../components/admin/DataTable';
import { EntityCell, PageHeading, RowAction, SearchInput, SelectFilter, StatusBadge, Swatch } from '../../components/admin/AdminUI';
import { lowStockLimit } from '../../mocks/admin';
import { stockLabels, stockStatus } from '../../utils/admin';
import { normalizeSearch } from '../../utils/catalog';
import ui from '../../styles/admin/AdminUI.module.css';
import styles from '../../styles/admin/AdminStockPage.module.css';

export default function AdminStockPage() {
  const { variantRows, productRows, categories, updateRecord, notify } = useAdminData();
  const [params, setParams] = useSearchParams();
  const [adjusting, setAdjusting] = useState(null);
  const search = params.get('q') ?? '';
  const category = params.get('categoria') ?? '';
  const status = params.get('status') ?? '';
  const query = normalizeSearch(search);
  const rows = variantRows.filter(({ sku, product, stock }) =>
    normalizeSearch(`${product.name} ${sku}`).includes(query) &&
    (!category || product.categoryId === category) && (!status || stockStatus(stock) === status),
  ).sort((a, b) => a.product.name.localeCompare(b.product.name, 'pt-BR'));
  const pagination = usePagination(rows, 8);
  const metrics = [
    { label: 'Disponíveis', value: variantRows.filter(({ stock }) => stockStatus(stock) === 'available').length,
      note: `Variações com mais de ${lowStockLimit} unidades`, icon: PackageCheck, tone: 'available' },
    { label: 'Estoque baixo', value: variantRows.filter(({ stock }) => stockStatus(stock) === 'low').length,
      note: `Variações com 1 a ${lowStockLimit} unidades`, icon: AlertTriangle, tone: 'low' },
    { label: 'Produtos esgotados', value: productRows.filter(({ stock }) => stock === 0).length,
      note: 'Produtos sem unidades em nenhuma variação', icon: CircleOff, tone: 'out' },
  ];

  function changeParam(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === 'q' });
    pagination.setPage(1);
  }

  const columns = [
    { key: 'product', label: 'Produto', render: ({ product, sku }) => <EntityCell name={product.name} image={product.image} detail={sku} /> },
    { key: 'color', label: 'Cor', render: ({ color }) => <span className={ui.inline}><Swatch hex={color.hex} />{color.name}</span> },
    { key: 'size', label: 'Tamanho', render: ({ size }) => size.name },
    { key: 'stock', label: 'Unidades', render: ({ stock }) => <strong>{stock}</strong> },
    { key: 'availability', label: 'Disponibilidade', render: ({ stock }) => <StatusBadge status={stockStatus(stock)} /> },
    { key: 'actions', label: 'Ações', render: (variant) => (
      <RowAction icon={PencilLine} label={`Ajustar estoque de ${variant.product.name}, ${variant.color.name}, ${variant.size.name}`}
        onClick={() => setAdjusting(variant)} />
    ) },
  ];

  return (
    <>
      <PageHeading title="Estoque" description="Consulte a disponibilidade e ajuste as quantidades por variação." />
      <section aria-label="Indicadores de estoque" className={styles.metrics}>
        {metrics.map(({ label, value, note, icon: Icon, tone }) => (
          <div key={label} className={`${ui.card} ${styles.metric}`}>
            <span className={styles.icon} data-tone={tone}><Icon size={21} strokeWidth={1.65} aria-hidden="true" /></span>
            <div><span>{label}</span><strong>{value}</strong><small>{note}</small></div>
          </div>
        ))}
      </section>
      <section className={`${ui.card} ${ui.tableCard}`} aria-label="Variações em estoque">
        <div className={ui.toolbar}>
          <SearchInput value={search} onChange={(value) => changeParam('q', value)} placeholder="Pesquisar por produto ou SKU" />
          <SelectFilter label="Categoria" value={category} onChange={(value) => changeParam('categoria', value)}>
            <option value="">Todas</option>
            {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </SelectFilter>
          <SelectFilter label="Disponibilidade" value={status} onChange={(value) => changeParam('status', value)}>
            <option value="">Todas</option>
            {Object.entries(stockLabels).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </SelectFilter>
        </div>
        <DataTable columns={columns} rows={pagination.rows} caption="Estoque por variação" pagination={pagination} emptyTitle="Nenhuma variação encontrada"
          emptyDescription="Ajuste a busca ou os filtros de estoque."
          onClear={search || category || status ? () => { setParams({}); pagination.setPage(1); } : undefined} />
      </section>
      {adjusting && (
        <StockEditor key={adjusting.id} variant={adjusting} onDismiss={() => setAdjusting(null)} onSave={(stock) => {
          updateRecord('variants', { id: adjusting.id, stock });
          notify('Quantidade em estoque atualizada.');
        }} />
      )}
    </>
  );
}

function StockEditor({ variant, onDismiss, onSave }) {
  const [stock, setStock] = useState(String(variant.stock));
  const [error, setError] = useState('');

  function submit(event, close) {
    event.preventDefault();
    const quantity = Number(stock);
    if (!Number.isSafeInteger(quantity) || quantity < 0) return setError('Informe uma quantidade inteira maior ou igual a zero.');
    close(() => onSave(quantity));
  }

  return (
    <AdminModal title="Ajustar estoque" description={`${variant.product.name} · ${variant.color.name} · ${variant.size.name}`} onDismiss={onDismiss}>
      {(close) => (
        <form onSubmit={(event) => submit(event, close)}>
          <label className={ui.field}>Quantidade em estoque
            <input type="number" value={stock} min="0" step="1" required onChange={(event) => setStock(event.target.value)} />
          </label>
          {error && <p role="alert" className={ui.formError}>{error}</p>}
          <div className={ui.dialogActions}>
            <button className={ui.secondary} type="button" onClick={close}>Cancelar</button>
            <button className={ui.button} type="submit">Salvar quantidade</button>
          </div>
        </form>
      )}
    </AdminModal>
  );
}
