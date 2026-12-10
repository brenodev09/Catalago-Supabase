import { Link } from 'react-router-dom';
import { store } from '../mocks/store';
import { categories } from '../mocks/categories';
import Wordmark from './Wordmark';
import styles from '../styles/visitor/Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.columns}`}>
        <div className={styles.identity}>
          <Wordmark className={styles.brand} />
          <p>{store.description}</p>
        </div>
        <nav aria-label="Explore o catálogo">
          <h2>Explore</h2>
          <ul>
            <li><Link to="/catalogo">Todas as peças</Link></li>
            <li><Link to="/catalogo?novidades=1">Lançamentos</Link></li>
            <li><Link to={`/catalogo?colecao=${store.collection.id}`}>Coleção {store.collection.name}</Link></li>
          </ul>
        </nav>
        <nav aria-label="Categorias do catálogo">
          <h2>Categorias</h2>
          <ul>
            {categories.map(({ id, name }) => (
              <li key={id}><Link to={`/catalogo?categoria=${id}`}>{name}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2>Atendimento</h2>
          <p>Na página de cada peça, consulte as variações e simule seu pedido pelo WhatsApp.</p>
          <Link to="/#sobre" className={styles.about}>Sobre a Maison</Link>
        </div>
      </div>
      <div className={`container ${styles.base}`}>
        <small>© {new Date().getFullYear()} {store.name}</small>
        <small>Catálogo demonstrativo</small>
      </div>
    </footer>
  );
}
