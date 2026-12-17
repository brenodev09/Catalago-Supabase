import { formatPriceAmount } from '../utils/catalog';
import styles from '../styles/visitor/ProductPrice.module.css';

export default function ProductPrice({ price, salePrice }) {
  if (salePrice == null) return <span className={styles.price}>{formatPriceAmount(price)}</span>;

  return (
    <span className={styles.prices}>
      <span className={styles.salePrice}>
        <span className="sr-only">Preço promocional </span>{formatPriceAmount(salePrice)}
      </span>
      <del className={styles.originalPrice}>
        <span className="sr-only">Preço anterior </span>{formatPriceAmount(price)}
      </del>
    </span>
  );
}
