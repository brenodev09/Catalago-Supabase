import { ChevronDown, ChevronRight, LogOut, Menu, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { adminProfile } from '../../mocks/admin';
import styles from '../../styles/admin/AdminLayout.module.css';

export default function AdminHeader({ page, onMenu, mobileOpen }) {
  return (
    <header className={styles.header}>
      <div className={styles.headerStart}>
        <button className={`${styles.shellIcon} ${styles.mobileTrigger}`} type="button" aria-label="Abrir navegação"
          aria-expanded={mobileOpen} aria-controls="admin-mobile-menu" onClick={onMenu}>
          <Menu size={22} strokeWidth={1.75} />
        </button>
        <nav className={styles.breadcrumb} aria-label="Você está em">
          <ol>
            <li><Link to="/admin">Administração</Link></li>
            {page.parent && <li><ChevronRight size={13} aria-hidden="true" /><Link to={page.parent.to}>{page.parent.label}</Link></li>}
            <li><ChevronRight size={13} aria-hidden="true" /><span aria-current="page">{page.title}</span></li>
          </ol>
        </nav>
      </div>
      <details className={styles.profile}>
        <summary aria-label={`Perfil de ${adminProfile.name}`}>
          <span className={styles.avatar}>{adminProfile.initials}</span>
          <span className={styles.profileInfo}><strong>{adminProfile.name}</strong><small>{adminProfile.role}</small></span>
          <ChevronDown size={15} strokeWidth={1.7} aria-hidden="true" />
        </summary>
        <div className={styles.profileMenu}>
          <Link to="/admin/configuracoes" onClick={(event) => { event.currentTarget.closest('details').open = false; }}>
            <Settings size={16} aria-hidden="true" /> Configurações
          </Link>
          <Link to="/admin/login"><LogOut size={16} aria-hidden="true" /> Tela de acesso</Link>
        </div>
      </details>
    </header>
  );
}
