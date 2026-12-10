import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { Outlet, useLocation } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import AdminHeader from '../components/admin/AdminHeader';
import Sidebar from '../components/admin/Sidebar';
import { useAdminData } from '../contexts/AdminDataContext';
import { adminPage } from '../routes/adminNavigation';
import styles from '../styles/admin/AdminLayout.module.css';

export default function AdminLayout() {
  const { pathname } = useLocation();
  const { notice, dismissNotice, settings } = useAdminData();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const shell = useRef(null);
  const content = useRef(null);
  const mobileMenu = useRef(null);
  const previousPath = useRef(pathname);
  const page = adminPage(pathname);

  useLayoutEffect(() => {
    if (previousPath.current !== pathname) {
      window.scrollTo(0, 0);
      content.current?.focus({ preventScroll: true });
    }
    previousPath.current = pathname;
  }, [pathname]);

  useEffect(() => {
    document.title = `${page.title} · Administração · ${settings.name}`;
  }, [page.title, settings.name]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(dismissNotice, 4500);
    return () => clearTimeout(timer);
  }, [notice, dismissNotice]);

  useEffect(() => {
    if (!mobileOpen) return;
    const desktop = window.matchMedia('(min-width: 53.0625rem)');
    function closeOnDesktop(event) {
      if (event.matches) mobileMenu.current?.close();
    }
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, [mobileOpen]);

  useGSAP(() => {
    const width = collapsed ? '76px' : '242px';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(shell.current, { '--admin-sidebar': width });
      return;
    }
    gsap.to(shell.current, { '--admin-sidebar': width, duration: .22, ease: 'power2.out', overwrite: true });
  }, { scope: shell, dependencies: [collapsed] });

  useGSAP(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.from('[data-admin-page]', { y: 6, opacity: .87, duration: .24, ease: 'power2.out', clearProps: 'transform,opacity' });
    }
  }, { scope: content, dependencies: [pathname], revertOnUpdate: true });

  function openMobileMenu() {
    mobileMenu.current.showModal();
    setMobileOpen(true);
  }

  return (
    <div className={styles.shell} ref={shell}>
      <a href="#admin-conteudo" className="skip-link">Pular para o conteúdo</a>
      <aside className={styles.desktopSidebar}>
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      </aside>
      <dialog id="admin-mobile-menu" className={styles.mobileMenu} ref={mobileMenu} onClose={() => setMobileOpen(false)}
        aria-label="Menu administrativo" onClick={(event) => { if (event.target === mobileMenu.current) mobileMenu.current.close(); }}>
        <Sidebar mobile onNavigate={() => mobileMenu.current.close()} />
      </dialog>
      <div className={styles.workspace}>
        <AdminHeader page={page} mobileOpen={mobileOpen} onMenu={openMobileMenu} />
        <main id="admin-conteudo" tabIndex={-1} ref={content} className={styles.content}>
          <div key={pathname} data-admin-page>
            <Suspense fallback={<p role="status">Carregando painel…</p>}><Outlet /></Suspense>
          </div>
        </main>
      </div>
      <div className={styles.noticeRegion} role="status" aria-atomic="true">
        {notice && (
          <div className={styles.notice}>
            <CheckCircle2 size={20} aria-hidden="true" />
            <span>{notice.message}</span>
            <button className={styles.shellIcon} type="button" onClick={dismissNotice} aria-label="Dispensar aviso"><X size={17} /></button>
          </div>
        )}
      </div>
    </div>
  );
}
