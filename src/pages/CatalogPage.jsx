import { useEffect, useRef, useState } from 'react';
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { useLocation, useSearchParams } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import CatalogFilters, { priceRanges } from '../components/CatalogFilters';
import ProductCard from '../components/ProductCard';
import { products } from '../mocks/products';
import { store } from '../mocks/store';
import { categoryById, colorById, effectivePrice, normalizeSearch, sizeById, variantsByProduct } from '../utils/catalog';
import styles from '../styles/visitor/CatalogPage.module.css';

const filterKeys = ['categoria', 'tamanho', 'cor', 'preco'];
const rangesById = new Map(priceRanges.map((range) => [range.id, range]));
const orders = {
  sugestoes: { label: 'Relevância' },
  recentes: { label: 'Mais recentes', compare: (a, b) => b.release - a.release },
  'menor-preco': { label: 'Menor preço', compare: (a, b) => effectivePrice(a) - effectivePrice(b) },
  'maior-preco': { label: 'Maior preço', compare: (a, b) => effectivePrice(b) - effectivePrice(a) },
  nome: { label: 'Nome (A–Z)', compare: (a, b) => a.name.localeCompare(b.name, store.locale) },
};

export default function CatalogPage() {
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const scope = useRef(null);
  const searchInput = useRef(null);
  const filtersButton = useRef(null);

  const search = params.get('q') ?? '';
  const category = categoryById.get(params.get('categoria'));
  const size = sizeById.get(params.get('tamanho'));
  const color = colorById.get(params.get('cor'));
  const range = rangesById.get(params.get('preco'));
  const requestedOrder = params.get('ordem');
  const order = Object.hasOwn(orders, requestedOrder) ? requestedOrder : 'sugestoes';
  const newOnly = params.get('novidades') === '1';
  const collectionOnly = params.get('colecao') === store.collection.id;

  let title = 'Catálogo';
  let description = 'Encontre vestidos, alfaiataria e peças para compor o seu dia.';
  if (newOnly) {
    title = 'Lançamentos';
    description = 'As peças que acabaram de chegar à Maison.';
  } else if (collectionOnly) {
    title = `Coleção ${store.collection.name}`;
    description = store.collection.description;
  }

  useEffect(() => {
    document.title = `${title} — ${store.name}`;
  }, [title]);

  useEffect(() => {
    if (location.state?.focusSearch) searchInput.current?.focus();
  }, [location.key, location.state]);

  useGSAP(() => {
    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('[data-catalog-intro]', { y: 10, duration: .55, clearProps: 'transform', ease: 'power2.out' });
    });
    return () => motion.revert();
  }, { scope });

  const query = normalizeSearch(search);
  const results = products.filter((product) => {
    if (query && !normalizeSearch(product.name).includes(query)) return false;
    if (newOnly && !product.isNew) return false;
    if (collectionOnly && product.collectionId !== store.collection.id) return false;
    if (category && product.categoryId !== category.id) return false;
    const price = effectivePrice(product);
    if (range && (price < range.minimum || price > range.maximum)) return false;
    if (!color && !size) return true;
    return variantsByProduct.get(product.id).some((variant) =>
      variant.stock > 0 && (!color || color.id === variant.colorId) && (!size || size.id === variant.sizeId),
    );
  });

  if (orders[order].compare) results.sort(orders[order].compare);

  function changeParam(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === 'q' });
  }

  function clearFilters(keys = filterKeys) {
    const next = new URLSearchParams(params);
    for (const key of keys) next.delete(key);
    setParams(next);
  }

  function closeMobileFilters() {
    setFiltersOpen(false);
    filtersButton.current?.focus();
  }

  const refinementCount = [category, size, color, range].filter(Boolean).length;
  const resultLabel = `${results.length} ${results.length === 1 ? 'peça' : 'peças'}`;

  return (
    <div ref={scope}>
      <div className={styles.intro}>
        <div className="container" data-catalog-intro>
          <h1 tabIndex={-1}>{title}</h1>
          <p>{description}</p>
        </div>
      </div>

      <div className={`container ${styles.catalog}`}>
        <div className={styles.controls}>
          <div className={styles.searchBox} role="search" aria-label="Buscar peças">
            <Search size={19} strokeWidth={1.6} aria-hidden="true" />
            <label htmlFor="catalog-search" className="sr-only">Pesquisar por nome</label>
            <input
              ref={searchInput} id="catalog-search" type="search" placeholder="Pesquisar por nome"
              value={search} onChange={(event) => changeParam('q', event.target.value)}
            />
            {search && (
              <button type="button" aria-label="Limpar pesquisa" onClick={() => { changeParam('q', ''); searchInput.current?.focus(); }}>
                <X size={17} strokeWidth={1.6} />
              </button>
            )}
          </div>
          <button
            ref={filtersButton} type="button" className={styles.filterToggle} aria-controls="catalog-filters"
            aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}
          >
            <SlidersHorizontal size={17} strokeWidth={1.65} aria-hidden="true" />
            Filtros{refinementCount > 0 && ` (${refinementCount})`}
          </button>
          <div className={styles.sort}>
            <label htmlFor="catalog-sort">Ordenar por</label>
            <div className={styles.select}>
              <select
                id="catalog-sort" value={order}
                onChange={(event) => changeParam('ordem', event.target.value === 'sugestoes' ? '' : event.target.value)}
              >
                {Object.entries(orders).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <ChevronDown size={17} strokeWidth={1.6} aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className={styles.body}>
          <CatalogFilters
            filters={{ category: category?.id, size: size?.id, color: color?.id, range: range?.id }}
            open={filtersOpen} onChange={changeParam} onClear={() => clearFilters()} onDone={closeMobileFilters}
          />
          <section className={styles.results} aria-labelledby="results-title">
            <div className={styles.resultsHeader}>
              <h2 id="results-title" aria-live="polite" aria-atomic="true">{resultLabel}</h2>
              {(newOnly || collectionOnly) && (
                <button type="button" className={styles.scopeChip} onClick={() => clearFilters(['novidades', 'colecao'])}>
                  Ver todas as coleções e lançamentos <X size={15} aria-hidden="true" />
                </button>
              )}
            </div>
            {results.length > 0 ? (
              <div className={styles.grid}>
                {results.map((product) => <ProductCard key={product.id} product={product} />)}
              </div>
            ) : (
              <div className={styles.empty}>
                <Search size={26} strokeWidth={1.4} aria-hidden="true" />
                <h3>Nenhuma peça encontrada</h3>
                <p>Tente outro nome ou ajuste os filtros.</p>
                <button type="button" className="button" onClick={() => clearFilters([...filterKeys, 'q', 'novidades', 'colecao'])}>
                  Limpar busca e filtros
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
