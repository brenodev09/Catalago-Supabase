import { useState } from 'react';
import { ImageOff, Pencil } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useAdminData } from '../../contexts/AdminDataContext';
import DataTable, { usePagination } from '../../components/admin/DataTable';
import { EmptyState, PageHeading, StatusBadge, Swatch } from '../../components/admin/AdminUI';
import { formatPrice } from '../../utils/catalog';
import { stockStatus } from '../../utils/admin';
import ui from '../../styles/admin/AdminUI.module.css';
import styles from '../../styles/admin/AdminForms.module.css';

export default function AdminProductPage() {
  const { productId } = useParams();
  const { productById, variantRows, imagesByProduct } = useAdminData();
  const product = productById.get(productId);
  const gallery = imagesByProduct.get(productId) ?? [];
  const [imageId, setImageId] = useState(null);
  const image = gallery.find(({ id }) => id === imageId) ?? product?.image;
  const pagination = usePagination(variantRows.filter((variant) => variant.productId === productId));

  if (!product) return (
    <EmptyState title="Produto não encontrado" level={1}>
      <Link className={ui.button} to="/admin/produtos">Voltar aos produtos</Link>
    </EmptyState>
  );

  const columns = [
    { key: 'color', label: 'Cor', render: ({ color }) => <span className={ui.inline}><Swatch hex={color.hex} />{color.name}</span> },
    { key: 'size', label: 'Tamanho', render: ({ size }) => size.name },
    { key: 'sku', label: 'SKU' },
    { key: 'stock', label: 'Unidades' },
    { key: 'status', label: 'Disponibilidade', render: ({ stock }) => <StatusBadge status={stockStatus(stock)} /> },
  ];

  return (
    <>
      <PageHeading title={product.name} description={product.category?.name}>
        <Link className={ui.secondary} to="/admin/produtos">Voltar aos produtos</Link>
        <Link className={ui.button} to={`/admin/produtos/${productId}/editar`}><Pencil size={16} aria-hidden="true" /> Editar produto</Link>
      </PageHeading>
      <div className={styles.previewGrid}>
        <section className={ui.card} aria-label="Galeria do produto">
          <div className={styles.featuredPhoto}>
            {image ? <img src={image.src} alt={image.alt} style={{ objectPosition: image.position }} /> : <ImageOff size={30} aria-label="Produto sem foto" />}
          </div>
          {gallery.length > 1 && (
            <div className={styles.thumbList}>
              {gallery.map((photo, index) => (
                <button type="button" key={photo.id} aria-label={`Exibir imagem ${index + 1}`} aria-pressed={photo.id === image?.id} onClick={() => setImageId(photo.id)}>
                  <img src={photo.src} alt="" />
                </button>
              ))}
            </div>
          )}
        </section>
        <section className={ui.card} aria-labelledby="details-admin-title">
          <div className={ui.cardHeader}><h2 id="details-admin-title">Informações do produto</h2><StatusBadge status={product.active ? 'active' : 'inactive'} /></div>
          <dl className={styles.detailList}>
            <div><dt>Preço original</dt><dd>{formatPrice(product.price)}</dd></div>
            <div><dt>Preço promocional</dt><dd>{product.salePrice != null ? formatPrice(product.salePrice) : '—'}</dd></div>
            <div><dt>Estoque total</dt><dd>{product.stock} un.</dd></div>
            <div><dt>Destaque</dt><dd>{product.featured ? 'Sim' : 'Não'}</dd></div>
            <div><dt>Lançamento</dt><dd>{product.isNew ? 'Sim' : 'Não'}</dd></div>
            <div><dt>Descrição</dt><dd>{product.description || '—'}</dd></div>
          </dl>
        </section>
      </div>
      <section className={`${ui.card} ${ui.tableCard} ${styles.previewTable}`} aria-label="Variações">
        <div className={ui.toolbar}><h2>Variações</h2></div>
        <DataTable caption="Variações" columns={columns} rows={pagination.rows} pagination={pagination} emptyTitle="Produto sem variações" />
      </section>
    </>
  );
}
