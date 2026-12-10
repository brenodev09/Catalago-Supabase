import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { AlertTriangle, ChevronDown, CircleOff, PackageCheck, PencilLine } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useAdminData } from '../../contexts/AdminDataContext';
import AdminModal from '../../components/admin/AdminModal';
import DataTable, { usePagination } from '../../components/admin/DataTable';
import { EntityCell, PageHeading, RowAction, SearchInput, SelectFilter, StatusBadge, Swatch } from '../../components/admin/AdminUI';
import { lowStockLimit } from '../../mocks/admin';
import { groupByProduct, stockLabels, stockStatus } from '../../utils/admin';
import { normalizeSearch } from '../../utils/catalog';
import ui from '../../styles/admin/AdminUI.module.css';
import styles from '../../styles/admin/AdminStockPage.module.css';

export default function AdminStockPage() {
  const { variantRows, productRows, categories, updateRecord, notify } = useAdminData();
  const [params, setParams] = useSearchParams();
  const [adjusting, setAdjusting] = useState(null);
  const [expansion, setExpansion] = useState(null);
  const [closing, setClosing] = useState(null);
  const search = params.get('q') ?? '';
  const category = params.get('categoria') ?? '';
  const status = params.get('status') ?? '';
  const query = normalizeSearch(search);
  const byProduct = groupByProduct(variantRows);
  const rows = productRows.filter((product) => !category || product.categoryId === category).flatMap((product) => {
    const variations = byProduct.get(product.id) ?? [];
    const nameMatches = normalizeSearch(product.name).includes(query);
    const matching = variations.filter(({ sku, stock }) =>
      (nameMatches || normalizeSearch(sku).includes(query)) && (!status || stockStatus(stock) === status),
    );
    if ((!nameMatches || status) && !matching.length) return [];

    return [{
      ...product,
      variations,
      matching,
      skuSearch: !nameMatches,
      lowCount: variations.filter(({ stock }) => stockStatus(stock) === 'low').length,
      outCount: variations.filter(({ stock }) => stockStatus(stock) === 'out').length,
    }];
  }).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const pagination = usePagination(rows, 8);
  const expansionContext = `${params.toString()}:${pagination.page}`;
  const expandedId = expansion?.context === expansionContext
    ? expansion.id
    : pagination.rows.find(({ skuSearch }) => skuSearch)?.id;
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

  const variationColumns = [
    { key: 'sku', label: 'SKU', render: ({ sku, highlighted, product }) => (
      <div data-stock-match={highlighted || undefined}><EntityCell name={sku} image={product.image} /></div>
    ) },
    { key: 'color', label: 'Cor', render: ({ color }) => <span className={ui.inline}><Swatch hex={color.hex} />{color.name}</span> },
    { key: 'size', label: 'Tamanho', render: ({ size }) => size.name },
    { key: 'stock', label: 'Unidades', render: ({ stock }) => <strong>{stock}</strong> },
    { key: 'availability', label: 'Disponibilidade', render: ({ stock }) => <StatusBadge status={stockStatus(stock)} /> },
    { key: 'actions', label: 'Ações', render: (variant) => (
      <RowAction icon={PencilLine} label={`Ajustar estoque de ${variant.product.name}, ${variant.color.name}, ${variant.size.name}`}
        onClick={() => setAdjusting(variant)} />
    ) },
  ];

  const columns = [
    { key: 'product', label: 'Produto', render: ({ name, image, category: productCategory }) => <EntityCell name={name} image={image} detail={productCategory?.name} /> },
    { key: 'stock', label: 'Estoque total', render: ({ stock }) => <strong>{stock} un.</strong> },
    { key: 'alerts', label: 'Alertas', render: ({ lowCount, outCount, variations }) => (
      <div className={styles.alerts}>
        {lowCount > 0 && <span>{lowCount} em estoque baixo</span>}
        {outCount > 0 && <span>{outCount} {outCount === 1 ? 'esgotada' : 'esgotadas'}</span>}
        {lowCount === 0 && outCount === 0 && <span>{variations.length ? 'Sem alertas' : 'Sem variações'}</span>}
      </div>
    ) },
    { key: 'actions', label: 'Ações', render: ({ id, name, variations }) => {
      if (!variations.length) return '—';
      const open = id === expandedId;
      const label = open ? 'Ocultar variações' : `Ver ${variations.length} ${variations.length === 1 ? 'variação' : 'variações'}`;
      return (
        <button className={`${ui.secondary} ${styles.disclosure}`} type="button" aria-expanded={open}
          aria-controls={open ? `stock-variations-${id}` : undefined} aria-label={`${label} de ${name}`}
          onClick={() => {
            setClosing(expandedId ? { context: expansionContext, id: expandedId } : null);
            setExpansion({ context: expansionContext, id: open ? null : id });
          }}>
          {label}<ChevronDown size={16} aria-hidden="true" />
        </button>
      );
    } },
  ];

  function renderVariations(product) {
    const open = product.id === expandedId;
    if (!open && (closing?.context !== expansionContext || closing.id !== product.id)) return null;
    const highlighting = Boolean(status || product.skuSearch);
    const matchingIds = new Set(product.matching.map(({ id }) => id));
    const details = product.variations.map((variant) => ({ ...variant, highlighted: highlighting && matchingIds.has(variant.id) }));
    details.sort((a, b) => Number(b.highlighted) - Number(a.highlighted));

    return (
      <VariationTransition open={open} onClosed={() => setClosing((current) => current === closing ? null : current)}>
        <section id={`stock-variations-${product.id}`} className={`${ui.card} ${ui.tableCard} ${styles.variations}`} aria-labelledby={`stock-title-${product.id}`}>
          <div className={styles.variationsHeading}>
            <h2 id={`stock-title-${product.id}`}>Variações de {product.name}</h2>
            {highlighting && <span>{product.matching.length} de {details.length} {details.length === 1 ? 'variação' : 'variações'} em destaque</span>}
          </div>
          <DataTable columns={variationColumns} rows={details} caption={`Variações de ${product.name}`} />
        </section>
      </VariationTransition>
    );
  }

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
      <section className={`${ui.card} ${ui.tableCard}`} aria-label="Estoque por produto">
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
        <DataTable columns={columns} rows={pagination.rows} caption="Estoque por produto" pagination={pagination} renderDetails={renderVariations} emptyTitle="Nenhum produto encontrado"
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

function VariationTransition({ open, onClosed, children }) {
  const panel = useRef(null);

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (open) gsap.set(panel.current, { height: 'auto', opacity: 1 });
      else onClosed();
      return;
    }

    gsap.to(panel.current, {
      height: open ? 'auto' : 0,
      opacity: open ? 1 : 0,
      duration: open ? .28 : .22,
      ease: 'power2.out',
      overwrite: true,
      onComplete: open ? undefined : onClosed,
    });
  }, { scope: panel, dependencies: [open] });

  return <div className={styles.variationTransition} ref={panel} inert={!open}>{children}</div>;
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
