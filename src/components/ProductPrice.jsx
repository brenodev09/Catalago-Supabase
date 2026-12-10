import { formatPrice } from '../utils/catalog';
import styles from '../styles/visitor/ProductPrice.module.css';

export default function ProductPrice({ price, salePrice }) {
  if (salePrice == null) return <span className={styles.price}>{formatPrice(price)}</span>;

  return (
    <span className={styles.prices}>
      <span className={styles.salePrice}>
        <span className="sr-only">Preço promocional </span>{formatPrice(salePrice)}
      </span>
      <del className={styles.originalPrice}>
        <span className="sr-only">Preço anterior </span>{formatPrice(price)}
      </del>
    </span>
  );
}
