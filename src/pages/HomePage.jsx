import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Gem, MessageCircle, Ruler } from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ProductCard from '../components/ProductCard';
import { categories } from '../mocks/categories';
import { images } from '../mocks/images';
import { products } from '../mocks/products';
import { store } from '../mocks/store';
import styles from '../styles/visitor/HomePage.module.css';

const benefitIcons = { curadoria: Gem, caimento: Ruler, atendimento: MessageCircle };
const featured = products.filter((product) => product.featured);
const arrivals = products.filter((product) => product.isNew).sort((a, b) => b.release - a.release);
const collectionHref = `/catalogo?colecao=${store.collection.id}`;

export default function HomePage() {
  const scope = useRef(null);
  const hero = images.hero;
  const collection = images[store.collection.imageId];

  useEffect(() => {
    document.title = `${store.name} — Moda feminina`;
  }, []);

  useGSAP(() => {
    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('[data-entrance]', {
        y: 14, opacity: 0, duration: .65, stagger: .08, clearProps: 'opacity,transform', ease: 'power2.out',
      });
      gsap.from('[data-hero-photo]', { scale: 1.035, duration: 1.1, clearProps: 'transform', ease: 'power2.out' });
      for (const element of scope.current.querySelectorAll('[data-reveal]')) {
        gsap.from(element, {
          y: 18, duration: .75, clearProps: 'transform', ease: 'power2.out',
          scrollTrigger: { trigger: element, start: 'top 96%', once: true },
        });
      }
    });
    return () => motion.revert();
  }, { scope });

  return (
    <div ref={scope}>
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroContent}>
          <p className={`eyebrow ${styles.heroKicker}`} data-entrance>Coleção {store.collection.name}</p>
          <h1 id="hero-title" tabIndex={-1} data-entrance>Elegância<br /><em>que fica.</em></h1>
          <p className={styles.heroDescription} data-entrance>Peças atemporais, texturas naturais e caimentos que acompanham você.</p>
          <div className={styles.heroActions} data-entrance>
            <Link className="button" to={collectionHref}>Explorar coleção</Link>
            <Link className={`button ${styles.adminButton}`} to="/admin">Painel administrativo</Link>
          </div>
        </div>
        <div className={styles.heroVisual}>
          <img src={hero.src} alt={hero.alt} fetchPriority="high" data-hero-photo style={{ objectPosition: hero.position }} />
        </div>
      </section>

      <section className={`container ${styles.section}`} aria-labelledby="categories-title">
        <div className={styles.centerHeading} data-reveal>
          <h2 id="categories-title">Explore por categoria</h2>
        </div>
        <div className={styles.categories} data-reveal>
          {categories.map(({ id, name, imageId }) => {
            const photo = images[imageId];
            return (
              <Link key={id} to={`/catalogo?categoria=${id}`} className={styles.category}>
                <img src={photo.src} alt="" loading="lazy" decoding="async" style={{ objectPosition: photo.position }} />
                <span>{name}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className={`container ${styles.section}`} aria-labelledby="featured-title">
        <div className={styles.sectionHeading} data-reveal>
          <h2 id="featured-title">Peças em destaque</h2>
          <Link className="text-link" to="/catalogo">Ver catálogo</Link>
        </div>
        <div className="product-grid" data-reveal>
          {featured.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      <section className={`container ${styles.section} ${styles.collection}`} id="colecao" tabIndex={-1} aria-labelledby="collection-title" data-reveal>
        <div className={styles.collectionPhoto}>
          <img src={collection.src} alt={collection.alt} loading="lazy" decoding="async" style={{ objectPosition: collection.position }} />
        </div>
        <div className={styles.collectionText}>
          <p className="eyebrow">{store.collection.season}</p>
          <h2 id="collection-title">Em sua <em>essência.</em></h2>
          <p>{store.collection.description}</p>
          <Link className="text-link" to={collectionHref}>Conhecer a coleção</Link>
        </div>
      </section>

      <section className={`container ${styles.section}`} aria-labelledby="arrivals-title">
        <div className={styles.sectionHeading} data-reveal>
          <h2 id="arrivals-title">Lançamentos</h2>
          <Link className="text-link" to="/catalogo?novidades=1">Ver lançamentos</Link>
        </div>
        <div className="product-grid" data-reveal>
          {arrivals.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      <section className={styles.benefits} id="sobre" tabIndex={-1} aria-label="Diferenciais da Maison Amélie">
        <div className={`container ${styles.benefitsGrid}`}>
          {store.benefits.map(({ id, title, description }) => {
            const Icon = benefitIcons[id];
            return (
              <div key={id} className={styles.benefit}>
                <Icon size={25} strokeWidth={1.4} aria-hidden="true" />
                <h2>{title}</h2>
                <p>{description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
