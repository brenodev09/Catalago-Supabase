import { categories } from '../mocks/categories';
import { colors } from '../mocks/colors';
import { sizes } from '../mocks/sizes';
import styles from '../styles/visitor/CatalogFilters.module.css';

export const priceRanges = [
  { id: 'ate-300', label: 'Até R$ 300', minimum: 0, maximum: 30000 },
  { id: '300-a-500', label: 'De R$ 300 a R$ 500', minimum: 30001, maximum: 50000 },
  { id: 'acima-500', label: 'Acima de R$ 500', minimum: 50001, maximum: Infinity },
];

export default function CatalogFilters({ filters, onChange, onClear, onDone, open }) {
  const { category, size, color, range } = filters;
  const groups = [
    { title: 'Categoria', param: 'categoria', selected: category, options: categories, display: 'category' },
    { title: 'Tamanho', param: 'tamanho', selected: size, options: sizes, display: 'size' },
    { title: 'Cor', param: 'cor', selected: color, options: colors, display: 'color' },
    { title: 'Faixa de preço', param: 'preco', selected: range, options: priceRanges, display: 'range' },
  ];
  const hasFilters = groups.some(({ selected }) => selected);

  return (
    <aside id="catalog-filters" className={styles.filters} data-open={open} aria-label="Filtros do catálogo">
      <div className={styles.header}>
        <h2>Filtrar por</h2>
        {hasFilters && <button type="button" onClick={onClear} className={styles.clear}>Limpar filtros</button>}
      </div>
      {groups.map(({ title, param, selected, options, display }) => (
        <fieldset key={param} className={styles.group}>
          <legend>{title}</legend>
          <div className={styles[display]}>
            {display === 'category' && (
              <button type="button" aria-pressed={!selected} onClick={() => onChange(param, '')}>Todas as categorias</button>
            )}
            {options.map(({ id, name, label, hex }) => (
              <button
                key={id}
                type="button"
                aria-pressed={selected === id}
                onClick={() => onChange(param, selected === id ? '' : id)}
              >
                {hex && <span className={styles.swatch} style={{ backgroundColor: hex }} aria-hidden="true" />}
                {name ?? label}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      <button type="button" className={`button ${styles.done}`} onClick={onDone}>Ver resultados</button>
    </aside>
  );
}
