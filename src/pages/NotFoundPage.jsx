import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { store } from '../mocks/store';
import styles from '../styles/visitor/NotFoundPage.module.css';

export default function NotFoundPage({ product = false }) {
  const title = product ? 'Peça não encontrada' : 'Página não encontrada';

  useEffect(() => {
    document.title = `${title} — ${store.name}`;
  }, [title]);

  return (
    <div className={`container ${styles.page}`}>
      <h1 tabIndex={-1}>{title}</h1>
      <p>Explore o catálogo para encontrar outras peças da Maison.</p>
      <Link className="button" to="/catalogo">Ver catálogo</Link>
    </div>
  );
}
