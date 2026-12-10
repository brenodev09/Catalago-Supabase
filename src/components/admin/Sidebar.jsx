import { ArrowUpRight, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAdminData } from '../../contexts/AdminDataContext';
import { adminNavigation } from '../../routes/adminNavigation';
import styles from '../../styles/admin/AdminLayout.module.css';

export default function Sidebar({ collapsed = false, onToggle, onNavigate, mobile = false }) {
  const { settings } = useAdminData();
  const CollapseIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  function navItem({ to, label, icon: Icon, end }) {
    return (
      <NavLink key={to} className={styles.navLink} to={to} end={end} title={collapsed ? label : undefined} onClick={onNavigate}>
        <Icon size={19} strokeWidth={1.75} aria-hidden="true" />
        <span className={styles.linkLabel}>{label}</span>
      </NavLink>
    );
  }

  return (
    <div className={styles.sidebar} data-collapsed={collapsed}>
      <div className={styles.sidebarTop}>
        <Link to="/admin" className={styles.brand} aria-label={`${settings.name}, visão geral`} onClick={onNavigate}>
          <img src={settings.logo} alt="" />
          <span className={styles.brandText}><strong>{settings.name}</strong><small>Administração</small></span>
        </Link>
        {mobile && (
          <button className={styles.shellIcon} type="button" onClick={onNavigate} aria-label="Fechar navegação">
            <X size={21} strokeWidth={1.7} />
          </button>
        )}
      </div>
      <nav className={styles.navigation} aria-label="Navegação administrativa">
        {navItem(adminNavigation[0])}
        <div className={styles.navGroup}>
          <span className={styles.groupLabel}>Catálogo</span>
          {adminNavigation.slice(1, 5).map(navItem)}
        </div>
        <div className={styles.navGroup}>
          <span className={styles.groupLabel}>Loja</span>
          {navItem(adminNavigation[5])}
        </div>
      </nav>
      <div className={styles.sidebarBottom}>
        <Link to="/" className={styles.navLink} title={collapsed ? 'Ver catálogo público' : undefined} onClick={onNavigate}>
          <ArrowUpRight size={19} strokeWidth={1.75} aria-hidden="true" />
          <span className={styles.linkLabel}>Ver catálogo público</span>
        </Link>
        {!mobile && (
          <button className={styles.navLink} type="button" aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
            aria-expanded={!collapsed} title={collapsed ? 'Expandir menu' : undefined} onClick={onToggle}>
            <CollapseIcon size={19} strokeWidth={1.75} aria-hidden="true" />
            <span className={styles.linkLabel}>{collapsed ? 'Expandir menu' : 'Recolher menu'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
