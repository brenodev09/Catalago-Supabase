import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Gem, MessageCircle, Ruler } from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ProductCard from '../components/ProductCard';
import { images } from '../mocks/images';
import { listarCategorias } from '../services/categoriasService';
import { listarColecoes } from '../services/colecoesService';
import { buscarConfiguracoesLoja } from '../services/configuracoesService';
import { listarLancamentos, listarProdutosDestaque } from '../services/produtosService';
import styles from '../styles/visitor/HomePage.module.css';

const benefitIcons = { curadoria: Gem, caimento: Ruler, atendimento: MessageCircle };
const benefits = [
  { id: 'curadoria', title: 'Curadoria atemporal', description: 'Peças que combinam entre si e atravessam estações.' },
  { id: 'caimento', title: 'Atenção ao caimento', description: 'Medidas e variações para escolher com confiança.' },
  { id: 'atendimento', title: 'Atendimento próximo', description: 'Consulte tamanhos e monte seu pedido pelo WhatsApp.' },
];
const featuredCollectionSlug = 'elegance';

export default function HomePage() {
  const scope = useRef(null);
  const [featured, setFeatured] = useState([]);
  const [arrivals, setArrivals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const hero = images.hero;
  const collection = collections.find(({ slug }) => slug === featuredCollectionSlug);
  const collectionHref = collection ? `/catalogo?colecao=${collection.id}` : '/catalogo';
  const storeName = settings?.nome_loja || 'Maison Amélie';

  useEffect(() => {
    let active = true;

    async function loadHomeData() {
      try {
        const [featuredProducts, newProducts, activeCategories, activeCollections, storeSettings] = await Promise.all([
          listarProdutosDestaque(),
          listarLancamentos(),
          listarCategorias(),
          listarColecoes(),
          buscarConfiguracoesLoja(),
        ]);

        if (!active) return;
        setFeatured(featuredProducts);
        setArrivals(newProducts);
        setCategories(activeCategories);
        setCollections(activeCollections);
        setSettings(storeSettings);
      } catch (loadError) {
        if (!active) return;
        console.error('Não foi possível carregar os dados da Home:', loadError);
        setError(loadError instanceof Error ? loadError.message : 'Erro inesperado ao carregar a página.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadHomeData();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    document.title = `${storeName} — Moda feminina`;
  }, [storeName]);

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
      {loading && <p className="container" role="status">Carregando conteúdo…</p>}
      {error && <p className="container" role="alert">Não foi possível carregar os dados da Home: {error}</p>}

      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroContent}>
          <p className={`eyebrow ${styles.heroKicker}`} data-entrance>{collection ? `Coleção ${collection.nome}` : storeName}</p>
          <h1 id="hero-title" tabIndex={-1} data-entrance>Elegância<br /><em>que fica.</em></h1>
          <p className={styles.heroDescription} data-entrance>
            {settings?.descricao || 'Peças atemporais, texturas naturais e caimentos que acompanham você.'}
          </p>
          <div className={styles.heroActions} data-entrance>
            <Link className="button" to={collection ? collectionHref : '/catalogo'}>
              {collection ? 'Explorar coleção' : 'Explorar catálogo'}
            </Link>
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
          {categories.map(({ id, nome, imagem_url }) => (
            <Link key={id} to={`/catalogo?categoria=${id}`} className={styles.category}>
              {imagem_url && <img src={imagem_url} alt="" loading="lazy" decoding="async" />}
              <span>{nome}</span>
            </Link>
          ))}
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

      {collection && (
        <section className={`container ${styles.section} ${styles.collection}`} id="colecao" tabIndex={-1} aria-labelledby="collection-title" data-reveal>
          <div className={styles.collectionPhoto}>
            <img src={collection.imagem_url || images.collection.src} alt={collection.nome} loading="lazy" decoding="async" />
          </div>
          <div className={styles.collectionText}>
            <p className="eyebrow">Coleção em destaque</p>
            <h2 id="collection-title">Conheça <em>{collection.nome}.</em></h2>
            <p>{collection.descricao}</p>
            <Link className="text-link" to={collectionHref}>Conhecer a coleção</Link>
          </div>
        </section>
      )}

      <section className={`container ${styles.section}`} aria-labelledby="arrivals-title">
        <div className={styles.sectionHeading} data-reveal>
          <h2 id="arrivals-title">Lançamentos</h2>
          <Link className="text-link" to="/catalogo?novidades=1">Ver lançamentos</Link>
        </div>
        <div className="product-grid" data-reveal>
          {arrivals.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      <section className={styles.benefits} id="sobre" tabIndex={-1} aria-label={`Diferenciais da ${storeName}`}>
        <div className={`container ${styles.benefitsGrid}`}>
          {benefits.map(({ id, title, description }) => {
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
