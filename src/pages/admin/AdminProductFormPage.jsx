import { useState } from 'react';
import { ChevronLeft, ChevronRight, Save, Star, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAdminData } from '../../contexts/AdminDataContext';
import { EmptyState, PageHeading, RowAction, Swatch } from '../../components/admin/AdminUI';
import ImageInput from '../../components/admin/ImageInput';
import { createAdminId } from '../../utils/admin';
import ui from '../../styles/admin/AdminUI.module.css';
import styles from '../../styles/admin/AdminForms.module.css';

const variantKey = (colorId, sizeId) => `${colorId}:${sizeId}`;

export default function AdminProductFormPage() {
  const { productId } = useParams();
  const { productById } = useAdminData();
  const product = productById.get(productId);
  if (productId && !product) return (
    <EmptyState title="Produto não encontrado" level={1}>
      <Link className={ui.button} to="/admin/produtos">Voltar aos produtos</Link>
    </EmptyState>
  );
  return <ProductForm key={productId ?? 'novo'} product={product} />;
}

function ProductForm({ product }) {
  const { categories, colors, sizes, imagesByProduct, variants, saveProduct, notify } = useAdminData();
  const navigate = useNavigate();
  const [id] = useState(() => product?.id ?? createAdminId('produto'));
  const [draft, setDraft] = useState(() => ({
    name: product?.name ?? '',
    description: product?.description ?? '',
    categoryId: product?.categoryId ?? '',
    price: product ? String(product.price / 100) : '',
    salePrice: product?.salePrice != null ? String(product.salePrice / 100) : '',
    featured: product?.featured ?? false,
    isNew: product?.isNew ?? false,
    active: product?.active ?? true,
  }));
  const [photos, setPhotos] = useState(() => [...(imagesByProduct.get(id) ?? [])].sort((a, b) => a.order - b.order));
  const [cover, setCover] = useState(product?.coverImageId ?? null);
  const [chosenColors, setChosenColors] = useState(() => [...new Set(product?.variants.map(({ colorId }) => colorId))]);
  const [chosenSizes, setChosenSizes] = useState(() => [...new Set(product?.variants.map(({ sizeId }) => sizeId))]);
  const [draftVariants, setDraftVariants] = useState(() => Object.fromEntries((product?.variants ?? []).map((variant) =>
    [variantKey(variant.colorId, variant.sizeId), { ...variant, stock: String(variant.stock), enabled: true }],
  )));
  const [error, setError] = useState('');
  const [uploadPending, setUploadPending] = useState(false);
  const sizeOptions = [...sizes].sort((a, b) => a.order - b.order);
  const combinations = colors.filter(({ id: colorId }) => chosenColors.includes(colorId)).flatMap((color) =>
    sizeOptions.filter(({ id: sizeId }) => chosenSizes.includes(sizeId)).map((size) => ({
      key: variantKey(color.id, size.id), color, size,
    })),
  );

  function update(field, value) {
    setDraft((previous) => ({ ...previous, [field]: value }));
  }

  function nextVariant(colorId, sizeId) {
    return {
      id: createAdminId('variacao'), colorId, sizeId, stock: '0', enabled: true,
      sku: `${product?.id ?? id.slice(-10)}-${colorId}-${sizeId}`.toUpperCase(),
    };
  }

  function changeAttribute(kind, attributeId) {
    const isColor = kind === 'color';
    const current = isColor ? chosenColors : chosenSizes;
    const setChosen = isColor ? setChosenColors : setChosenSizes;
    if (current.includes(attributeId)) {
      setChosen(current.filter((item) => item !== attributeId));
      return;
    }

    const opposite = isColor ? chosenSizes : chosenColors;
    const addedVariants = opposite.map((other) => isColor ? nextVariant(attributeId, other) : nextVariant(other, attributeId));
    setDraftVariants((previous) => {
      const next = { ...previous };
      for (const variant of addedVariants) {
        const key = variantKey(variant.colorId, variant.sizeId);
        if (!next[key]) next[key] = variant;
      }
      return next;
    });
    setChosen([...current, attributeId]);
  }

  function updateVariant(colorId, sizeId, field, value) {
    const key = variantKey(colorId, sizeId);
    const base = draftVariants[key] ?? nextVariant(colorId, sizeId);
    setDraftVariants((previous) => ({ ...previous, [key]: { ...(previous[key] ?? base), [field]: value } }));
  }

  function reorderPhoto(index, destination) {
    setPhotos((previous) => {
      const next = [...previous];
      [next[index], next[destination]] = [next[destination], next[index]];
      return next;
    });
  }

  function removePhoto(photoId) {
    const remaining = photos.filter(({ id: imageId }) => imageId !== photoId);
    setPhotos(remaining);
    if (cover === photoId) setCover(remaining[0]?.id ?? null);
  }

  function submit(event) {
    event.preventDefault();
    setError('');
    const name = draft.name.trim();
    const price = Math.round(Number(draft.price) * 100);
    const salePrice = draft.salePrice === '' ? null : Math.round(Number(draft.salePrice) * 100);

    if (!name) return setError('Informe o nome do produto.');
    if (salePrice != null && salePrice >= price) return setError('O preço promocional precisa ser menor que o preço original.');

    const selectedVariants = combinations.map(({ key }) => draftVariants[key]).filter((variant) => variant?.enabled)
      .map(({ enabled, ...variant }) => ({ ...variant, sku: variant.sku.trim().toUpperCase(), stock: Number(variant.stock) }));
    const skus = new Set(variants.filter(({ productId }) => productId !== id).map(({ sku }) => sku.toUpperCase()));
    for (const { sku, stock } of selectedVariants) {
      if (!sku || skus.has(sku)) return setError('Informe um SKU único para cada variação selecionada.');
      if (!Number.isSafeInteger(stock) || stock < 0) return setError('O estoque precisa ser um número inteiro maior ou igual a zero.');
      skus.add(sku);
    }

    saveProduct({
      id, ...draft, name, description: draft.description.trim(), price, salePrice,
      coverImageId: cover ?? photos[0]?.id ?? null,
    }, photos, selectedVariants);
    notify(product ? 'Produto atualizado.' : 'Produto cadastrado.');
    navigate('/admin/produtos');
  }

  return (
    <>
      <PageHeading title={product ? 'Editar produto' : 'Novo produto'} description={product?.name ?? 'Cadastre uma peça e configure suas variações.'}>
        <Link className={ui.secondary} to="/admin/produtos">Voltar aos produtos</Link>
      </PageHeading>

      <form className={styles.formGrid} onSubmit={submit}>
        <div className={styles.formStack}>
          <section className={ui.card} aria-labelledby="basic-title">
            <div className={ui.cardHeader}><h2 id="basic-title">Informações básicas</h2></div>
            <div className={styles.fieldStack}>
              <label className={ui.field}>Nome do produto
                <input value={draft.name} onChange={(event) => update('name', event.target.value)} required />
              </label>
              <label className={ui.field}>Categoria
                <select value={draft.categoryId} onChange={(event) => update('categoryId', event.target.value)} required>
                  <option value="">Selecione uma categoria</option>
                  {categories.filter(({ id: categoryId, active }) => active || categoryId === product?.categoryId).map(({ id: categoryId, name }) => (
                    <option key={categoryId} value={categoryId}>{name}</option>
                  ))}
                </select>
              </label>
              <label className={ui.field}>Descrição
                <textarea value={draft.description} onChange={(event) => update('description', event.target.value)} />
              </label>
            </div>
          </section>

          <section className={ui.card} aria-labelledby="images-title">
            <div className={ui.cardHeader}>
              <div><h2 id="images-title">Imagens do produto</h2><p>Organize as fotos e selecione a capa.</p></div>
              <ImageInput label="Selecionar imagens" multiple onPendingChange={setUploadPending}
                onImages={(images) => { setPhotos((previous) => [...previous, ...images]); setCover((previous) => previous ?? images[0].id); }} />
            </div>
            {photos.length === 0 && <p className={styles.mutedBox}>Nenhuma imagem selecionada.</p>}
            <ul className={styles.gallery}>
              {photos.map((photo, index) => (
                <li key={photo.id} className={styles.galleryItem}>
                  <div className={styles.galleryPhoto}>
                    <img src={photo.src} alt={photo.alt} style={{ objectPosition: photo.position }} />
                    {cover === photo.id && <span className={styles.coverLabel}>Capa</span>}
                  </div>
                  <div className={styles.galleryActions}>
                    <RowAction label={`Mover imagem ${index + 1} para a esquerda`} icon={ChevronLeft} disabled={index === 0} onClick={() => reorderPhoto(index, index - 1)} />
                    <RowAction label={`Mover imagem ${index + 1} para a direita`} icon={ChevronRight} disabled={index === photos.length - 1} onClick={() => reorderPhoto(index, index + 1)} />
                    <RowAction label={`Definir imagem ${index + 1} como capa`} icon={Star} disabled={cover === photo.id} onClick={() => setCover(photo.id)} />
                    <RowAction label={`Remover imagem ${index + 1}`} danger icon={Trash2} onClick={() => removePhoto(photo.id)} />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className={ui.card} aria-labelledby="variations-title">
            <div className={ui.cardHeader}><div><h2 id="variations-title">Variações</h2><p>Selecione os atributos e configure as combinações disponíveis.</p></div></div>
            <div className={styles.fieldStack}>
              <fieldset className={styles.optionGroup}>
                <legend>Cores</legend>
                <div className={styles.options}>
                  {colors.filter(({ id: colorId, active }) => active || chosenColors.includes(colorId)).map(({ id: colorId, name, hex }) => (
                    <label className={styles.choice} key={colorId}>
                      <input type="checkbox" checked={chosenColors.includes(colorId)} onChange={() => changeAttribute('color', colorId)} />
                      <span><Swatch hex={hex} />{name}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className={styles.optionGroup}>
                <legend>Tamanhos</legend>
                <div className={styles.options}>
                  {sizeOptions.filter(({ id: sizeId, active }) => active || chosenSizes.includes(sizeId)).map(({ id: sizeId, name }) => (
                    <label className={styles.choice} key={sizeId}>
                      <input type="checkbox" checked={chosenSizes.includes(sizeId)} onChange={() => changeAttribute('size', sizeId)} />
                      <span>{name}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
            {combinations.length === 0 ? <p className={styles.mutedBox}>Selecione uma cor e um tamanho para criar combinações.</p> : (
              <div className={styles.variantList} role="group" aria-label="Combinações de cor e tamanho">
                {combinations.map(({ key, color, size }) => {
                  const variant = draftVariants[key];
                  const label = `${color.name} · ${size.name}`;
                  return (
                    <div className={styles.variantRow} key={key}>
                      <label className={styles.checkLabel}>
                        <input type="checkbox" checked={Boolean(variant?.enabled)}
                          onChange={(event) => updateVariant(color.id, size.id, 'enabled', event.target.checked)} />
                        <span>{label}</span>
                      </label>
                      <label className={ui.field}>SKU
                        <input aria-label={`SKU de ${label}`} value={variant?.sku ?? ''} disabled={!variant?.enabled} required
                          onChange={(event) => updateVariant(color.id, size.id, 'sku', event.target.value)} />
                      </label>
                      <label className={ui.field}>Estoque
                        <input aria-label={`Estoque de ${label}`} value={variant?.stock ?? ''} disabled={!variant?.enabled}
                          type="number" min="0" step="1" required onChange={(event) => updateVariant(color.id, size.id, 'stock', event.target.value)} />
                      </label>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <div className={styles.formStack}>
          <section className={ui.card} aria-labelledby="pricing-title">
            <div className={ui.cardHeader}><h2 id="pricing-title">Preços</h2></div>
            <div className={styles.fieldStack}>
              <label className={ui.field}>Preço original (R$)
                <input type="number" min="0.01" step="0.01" required value={draft.price} onChange={(event) => update('price', event.target.value)} />
              </label>
              <label className={ui.field}>Preço promocional (R$)
                <input type="number" min="0.01" step="0.01" value={draft.salePrice} onChange={(event) => update('salePrice', event.target.value)} />
                <small>Opcional</small>
              </label>
            </div>
          </section>
          <section className={ui.card} aria-labelledby="visibility-title">
            <div className={ui.cardHeader}><h2 id="visibility-title">Visibilidade</h2></div>
            <div className={styles.fieldStack}>
              <label className={ui.field}>Status
                <select value={draft.active ? 'active' : 'inactive'} onChange={(event) => update('active', event.target.value === 'active')}>
                  <option value="active">Ativo</option><option value="inactive">Inativo</option>
                </select>
              </label>
              <label className={styles.checkLabel}><input type="checkbox" checked={draft.featured} onChange={(event) => update('featured', event.target.checked)} /> Destacar produto</label>
              <label className={styles.checkLabel}><input type="checkbox" checked={draft.isNew} onChange={(event) => update('isNew', event.target.checked)} /> Marcar como lançamento</label>
            </div>
          </section>
        </div>

        <div className={styles.formFooter}>
          {error && <p className={ui.formError} role="alert">{error}</p>}
          <Link className={ui.secondary} to="/admin/produtos">Cancelar</Link>
          <button className={ui.button} type="submit" disabled={uploadPending}><Save size={16} aria-hidden="true" /> {product ? 'Salvar alterações' : 'Cadastrar produto'}</button>
        </div>
      </form>
    </>
  );
}
