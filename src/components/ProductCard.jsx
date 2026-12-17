import { Link } from 'react-router-dom';
import { images } from '../mocks/images';
import { categoryById } from '../utils/catalog';
import ProductPrice from './ProductPrice';
import styles from '../styles/visitor/ProductCard.module.css';

export default function ProductCard({ product }) {
  const fromDatabase = product.nome != null;
  const name = fromDatabase ? product.nome : product.name;
  const price = fromDatabase ? product.preco : product.price;
  const salePrice = fromDatabase ? product.preco_promocional : product.salePrice;
  const categoryName = fromDatabase
    ? product.categorias?.nome
    : categoryById.get(product.categoryId)?.name;
  const productImages = product.produto_imagens || [];
  const cover = productImages.find(({ capa }) => capa) || productImages[0];
  const mockPhoto = fromDatabase ? null : images[product.imageId];
  const imageUrl = fromDatabase ? cover?.url : mockPhoto?.src;
  const imageAlt = fromDatabase ? cover?.alt || name : mockPhoto?.alt || name;
  const isNew = fromDatabase ? product.lancamento : product.isNew;
  const discount = salePrice == null || price <= 0 ? 0 : Math.round((1 - salePrice / price) * 100);
  const productHref = `/produto/${fromDatabase ? product.slug : product.id}`;
  const displayedPrice = fromDatabase ? price : price / 100;
  const displayedSalePrice = salePrice == null ? null : fromDatabase ? salePrice : salePrice / 100;

  return (
    <article className={styles.card}>
      <Link to={productHref} className={styles.link} aria-label={`Ver detalhes de ${name}`}>
        <div className={styles.media}>
          {imageUrl && <img src={imageUrl} alt={imageAlt} loading="lazy" decoding="async" />}
          {(isNew || discount > 0) && (
            <div className={styles.badges}>
              {isNew && <span>Novo</span>}
              {discount > 0 && <span className={styles.discount} aria-label={`${discount}% de desconto`}>−{discount}%</span>}
            </div>
          )}
        </div>
        <div className={styles.info}>
          {categoryName && <p className={styles.category}>{categoryName}</p>}
          <h3>{name}</h3>
        </div>
      </Link>
      <ProductPrice price={displayedPrice} salePrice={displayedSalePrice} />
    </article>
  );
}
