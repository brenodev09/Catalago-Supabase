import { ImageOff, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { stockLabels } from '../../utils/admin';
import styles from '../../styles/admin/AdminUI.module.css';

export function PageHeading({ title, description, children }) {
  return (
    <div className={styles.pageHeading}>
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children && <div className={styles.headingActions}>{children}</div>}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = 'Pesquisar' }) {
  return (
    <div className={styles.search}>
      <Search size={18} strokeWidth={1.7} aria-hidden="true" />
      <input type="search" aria-label={placeholder} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
      {value && <button className={styles.iconButton} type="button" aria-label="Limpar pesquisa" onClick={() => onChange('')}><X size={16} /></button>}
    </div>
  );
}

export function SelectFilter({ label, value, onChange, children }) {
  return (
    <label className={styles.filter}>
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>{children}</select>
    </label>
  );
}

export function EmptyState({ title, description, level = 2, children }) {
  const Heading = level === 1 ? 'h1' : level === 3 ? 'h3' : 'h2';
  return (
    <div className={styles.empty}>
      <Search size={23} strokeWidth={1.5} aria-hidden="true" />
      <Heading>{title}</Heading>
      {description && <p>{description}</p>}
      {children}
    </div>
  );
}

export function StatusBadge({ status }) {
  const label = stockLabels[status] ?? (status === 'active' ? 'Ativo' : 'Inativo');
  return <span className={styles.badge} data-status={status}>{label}</span>;
}

export function EntityCell({ name, image, detail }) {
  return (
    <div className={styles.entityCell}>
      <span className={styles.thumbnail}>
        {image?.src ? <img src={image.src} alt="" style={{ objectPosition: image.position }} /> : <ImageOff size={17} strokeWidth={1.6} aria-hidden="true" />}
      </span>
      <span className={styles.entityText}>
        <strong>{name}</strong>
        {detail && <small>{detail}</small>}
      </span>
    </div>
  );
}

export function Swatch({ hex }) {
  return <span className={styles.swatch} style={{ backgroundColor: hex }} aria-hidden="true" />;
}

export function RowAction({ label, icon: Icon, to, onClick, danger = false, disabled = false }) {
  const attributes = { className: styles.iconButton, title: label, 'aria-label': label, 'data-danger': danger };

  return to
    ? <Link {...attributes} to={to}><Icon size={17} strokeWidth={1.7} /></Link>
    : <button {...attributes} type="button" onClick={onClick} disabled={disabled}><Icon size={17} strokeWidth={1.7} /></button>;
}
