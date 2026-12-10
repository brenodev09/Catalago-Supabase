import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import { store } from '../mocks/store';
import Wordmark from './Wordmark';
import styles from '../styles/visitor/Header.module.css';

export default function Header() {
  const location = useLocation();
  const [menuKey, setMenuKey] = useState(null);
  const menuButton = useRef(null);
  const menuOpen = menuKey === location.key;
  const viewingCatalog = location.pathname === '/catalogo';
  const viewingNew = viewingCatalog && new URLSearchParams(location.search).get('novidades') === '1';
  const links = [
    { label: 'Início', to: '/', active: location.pathname === '/' },
    { label: 'Catálogo', to: '/catalogo', active: viewingCatalog && !viewingNew },
    { label: 'Lançamentos', to: '/catalogo?novidades=1', active: viewingNew },
  ];

  useEffect(() => {
    if (!menuOpen) return;

    function closeWithEscape(event) {
      if (event.key === 'Escape') {
        setMenuKey(null);
        menuButton.current?.focus();
      }
    }

    document.addEventListener('keydown', closeWithEscape);
    return () => document.removeEventListener('keydown', closeWithEscape);
  }, [menuOpen]);

  return (
    <header>
      <div className={styles.announcement}>
        <Link to={`/catalogo?colecao=${store.collection.id}`}>
          Coleção {store.collection.name}
          <span className={styles.dot} aria-hidden="true" />
          {store.collection.season}
        </Link>
      </div>
      <div className={styles.bar}>
        <div className={`container ${styles.inner}`}>
          <button
            ref={menuButton}
            className={styles.menuButton}
            type="button"
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuKey(menuOpen ? null : location.key)}
          >
            {menuOpen ? <X size={23} strokeWidth={1.6} /> : <Menu size={23} strokeWidth={1.6} />}
          </button>
          <Wordmark className={styles.brand} onClick={() => setMenuKey(null)} />
          <nav id="primary-navigation" className={styles.nav} data-open={menuOpen} aria-label="Navegação principal">
            {links.map(({ label, to, active }) => (
              <Link key={to} to={to} aria-current={active ? 'page' : undefined} onClick={() => setMenuKey(null)}>
                {label}
              </Link>
            ))}
          </nav>
          <Link
            to={viewingCatalog ? `/catalogo${location.search}` : '/catalogo'}
            state={{ focusSearch: true }}
            className={styles.search}
            aria-label="Buscar no catálogo"
            onClick={() => setMenuKey(null)}
          >
            <Search size={20} strokeWidth={1.6} />
            <span>Buscar</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
