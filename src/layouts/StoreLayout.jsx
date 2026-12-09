import { useLayoutEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function StoreLayout() {
  const { pathname, hash } = useLocation();
  const main = useRef(null);
  const previousPath = useRef(pathname);

  useLayoutEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView();
        target.focus({ preventScroll: true });
      }
    } else {
      window.scrollTo(0, 0);
      if (previousPath.current !== pathname) {
        main.current?.querySelector('h1')?.focus({ preventScroll: true });
      }
    }
    previousPath.current = pathname;
  }, [pathname, hash]);

  return (
    <>
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <Header />
      <main id="conteudo" ref={main} tabIndex={-1}><Outlet /></main>
      <Footer />
    </>
  );
}
