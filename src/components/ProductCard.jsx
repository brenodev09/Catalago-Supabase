import { Link } from 'react-router-dom';
import { images } from '../mocks/images';
import { categoryById } from '../utils/catalog';
import ProductPrice from './ProductPrice';
import styles from '../styles/visitor/ProductCard.module.css';

export default function ProductCard({ product }) {
  const { id, name, categoryId, imageId, isNew, price, salePrice } = product;
  const photo = images[imageId];
  const discount = salePrice == null ? 0 : Math.round((1 - salePrice / price) * 100);

  return (
    <article className={styles.card}>
      <Link to={`/produto/${id}`} className={styles.link} aria-label={`Ver detalhes de ${name}`}>
        <div className={styles.media}>
          <img src={photo.src} alt={photo.alt} style={{ objectPosition: photo.position }} loading="lazy" decoding="async" />
          {(isNew || discount > 0) && (
            <div className={styles.badges}>
              {isNew && <span>Novo</span>}
              {discount > 0 && <span className={styles.discount} aria-label={`${discount}% de desconto`}>−{discount}%</span>}
            </div>
          )}
        </div>
        <div className={styles.info}>
          <p className={styles.category}>{categoryById.get(categoryId).name}</p>
          <h3>{name}</h3>
        </div>
      </Link>
      <ProductPrice price={price} salePrice={salePrice} />
    </article>
  );
}
