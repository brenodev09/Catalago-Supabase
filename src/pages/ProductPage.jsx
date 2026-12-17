import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronDown, ChevronRight, MessageCircle, X } from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ProductCard from '../components/ProductCard';
import ProductPrice from '../components/ProductPrice';
import VariantSelector from '../components/VariantSelector';
import { images } from '../mocks/images';
import { store } from '../mocks/store';
import { products } from '../mocks/products';
import { sizes } from '../mocks/sizes';
import { categoryById, colorById, effectivePrice, formatPrice, sizeById, variantsByProduct } from '../utils/catalog';
import NotFoundPage from './NotFoundPage';
import styles from '../styles/visitor/ProductPage.module.css';

export default function ProductPage() {
  const { productId } = useParams();
  const product = products.find(({ id }) => id === productId);

  if (!product) return <NotFoundPage product />;
  return <ProductDetails key={product.id} product={product} />;
}

function ProductDetails({ product }) {
  const scope = useRef(null);
  const dialog = useRef(null);
  const [colorId, setColorId] = useState(product.colorId);
  const [sizeId, setSizeId] = useState(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  const category = categoryById.get(product.categoryId);
  const photo = images[product.imageId];
  const gallery = [{ src: photo.src, alt: photo.alt, position: photo.position, label: 'Foto da peça' }];
  if (photo.detail) gallery.push({ src: photo.detail, alt: `Detalhe: ${photo.alt}`, label: 'Detalhe da peça' });

  const currentPhoto = gallery[photoIndex];
  const productVariants = variantsByProduct.get(product.id);
  const selectedVariant = productVariants.find((variant) => variant.colorId === colorId && variant.sizeId === sizeId);
  const canOrder = selectedVariant?.stock > 0;
  const stockLabel = !sizeId ? 'Selecione um tamanho para consultar a disponibilidade.' : canOrder ? 'Variação disponível' : 'Variação indisponível';
  const sizeGuide = sizes.filter((size) => productVariants.some((variant) => variant.sizeId === size.id));
  const related = products
    .filter((item) => item.id !== product.id)
    .sort((a, b) => Number(b.categoryId === product.categoryId) - Number(a.categoryId === product.categoryId))
    .slice(0, 4);

  useEffect(() => {
    document.title = `${product.name} — ${store.name}`;
  }, [product.name]);

  useGSAP(() => {
    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('[data-product-intro]', { y: 13, duration: .55, clearProps: 'transform', ease: 'power2.out' });
    });
    return () => motion.revert();
  }, { scope });

  return (
    <div ref={scope} className={`container ${styles.page}`}>
      <nav aria-label="Você está em" className={styles.breadcrumb}>
        <ol>
          <li><Link to="/catalogo">Catálogo</Link></li>
          <li>
            <ChevronRight size={13} aria-hidden="true" />
            <Link to={`/catalogo?categoria=${category.id}`}>{category.name}</Link>
          </li>
          <li><ChevronRight size={13} aria-hidden="true" /><span aria-current="page">{product.name}</span></li>
        </ol>
      </nav>

      <div className={styles.product} data-product-intro>
        <section aria-label="Galeria do produto" className={styles.gallery}>
          <div className={styles.thumbnails}>
            {gallery.map(({ src, label, position }, index) => (
              <button key={src} type="button" aria-label={label} aria-pressed={index === photoIndex} onClick={() => setPhotoIndex(index)}>
                <img src={src} alt="" style={{ objectPosition: position }} />
              </button>
            ))}
          </div>
          <div className={styles.mainPhoto}>
            <img src={currentPhoto.src} alt={currentPhoto.alt} style={{ objectPosition: currentPhoto.position }} fetchPriority="high" />
            {product.isNew && <span className={styles.newBadge}>Novo</span>}
          </div>
        </section>

        <section aria-labelledby="product-title" className={styles.info}>
          <p className={`eyebrow ${styles.category}`}>{category.name}</p>
          <h1 id="product-title" tabIndex={-1}>{product.name}</h1>
          <div className={styles.price}><ProductPrice price={product.price / 100} salePrice={product.salePrice == null ? null : product.salePrice / 100} /></div>
          <p className={styles.description}>{product.description}</p>

          <div className={styles.variants}>
            <VariantSelector variants={productVariants} colorId={colorId} sizeId={sizeId} onColorChange={setColorId} onSizeChange={setSizeId} />
            {colorId !== product.colorId && (
              <p className={styles.photoNote}>A foto mostra a peça na cor {colorById.get(product.colorId).name}.</p>
            )}
          </div>
          <p className={styles.stock} role="status" aria-atomic="true" data-available={sizeId ? canOrder : undefined}>
            {sizeId && <span aria-hidden="true" />}
            {stockLabel}
          </p>

          <button type="button" className={`button ${styles.order}`} disabled={!canOrder} onClick={() => dialog.current.showModal()}>
            <MessageCircle size={18} strokeWidth={1.6} aria-hidden="true" />
            Pedir pelo WhatsApp
          </button>
          <p className={styles.demo}>Pedido demonstrativo.</p>

          <div className={styles.details}>
            <details>
              <summary>Composição <ChevronDown size={17} aria-hidden="true" /></summary>
              <p>{product.material}.</p>
            </details>
            <details>
              <summary>Guia de medidas <ChevronDown size={17} aria-hidden="true" /></summary>
              <p>Compare suas medidas com as da tabela, em centímetros.</p>
              <table>
                <caption className="sr-only">Medidas corporais em centímetros</caption>
                <thead>
                  <tr><th scope="col">Tam.</th><th scope="col">Busto</th><th scope="col">Cintura</th><th scope="col">Quadril</th></tr>
                </thead>
                <tbody>
                  {sizeGuide.map(({ id, name, bust, waist, hips }) => (
                    <tr key={id}><th scope="row">{name}</th><td>{bust}</td><td>{waist}</td><td>{hips}</td></tr>
                  ))}
                </tbody>
              </table>
            </details>
          </div>
        </section>
      </div>

      <section aria-labelledby="related-title" className={styles.related}>
        <div className={styles.relatedHeader}>
          <h2 id="related-title">Você também pode gostar</h2>
          <Link to="/catalogo" className="text-link">Ver catálogo</Link>
        </div>
        <div className="product-grid">
          {related.map((item) => <ProductCard key={item.id} product={item} />)}
        </div>
      </section>

      <dialog ref={dialog} className={styles.dialog} aria-labelledby="demo-title">
        <form method="dialog">
          <button type="submit" className={styles.dialogClose} aria-label="Fechar demonstração"><X size={22} strokeWidth={1.5} /></button>
          <h2 id="demo-title">Pedido pelo WhatsApp</h2>
          <p>Prévia da mensagem de pedido nesta demonstração.</p>
          <blockquote>
            Olá, {store.name}! Gostaria de pedir {product.name}, na cor {colorById.get(colorId).name}, tamanho {sizeById.get(sizeId)?.name}, por {formatPrice(effectivePrice(product))}.
          </blockquote>
          <button type="submit" className="button">Voltar à peça</button>
        </form>
      </dialog>
    </div>
  );
}
