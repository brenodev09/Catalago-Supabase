import { useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAdminData } from '../../contexts/AdminDataContext';
import { adminProfile, demoPassword } from '../../mocks/admin';
import { images } from '../../mocks/images';
import ui from '../../styles/admin/AdminUI.module.css';
import styles from '../../styles/admin/AdminLoginPage.module.css';

export default function AdminLoginPage() {
  const { settings } = useAdminData();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const photo = images.hero;

  useEffect(() => {
    document.title = `Acesso administrativo · ${settings.name}`;
    window.scrollTo(0, 0);
  }, [settings.name]);

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <Link className={styles.back} to="/"><ArrowLeft size={18} aria-hidden="true" /> Voltar ao catálogo</Link>
        <div className={styles.login}>
          <div className={styles.brand}><img src={settings.logo} alt="" /><span>{settings.name}</span></div>
          <h1>Acesso administrativo</h1>
          <p>Entre para explorar o painel de demonstração da loja.</p>
          <form onSubmit={(event) => { event.preventDefault(); navigate('/admin'); }} className={styles.form}>
            <label className={ui.field}>
              E-mail
              <input type="email" name="email" autoComplete="username" placeholder="voce@exemplo.com" required
                value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <div className={styles.password}>
              <label className={ui.field} htmlFor="demo-password">Senha</label>
              <div>
                <input id="demo-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password"
                  placeholder="Digite uma senha" required value={password} onChange={(event) => setPassword(event.target.value)} />
                <button className={ui.iconButton} type="button" aria-pressed={showPassword}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>
            <button type="submit" className={ui.button}>Entrar no painel</button>
            <button type="button" className={styles.demo}
              onClick={() => { setEmail(adminProfile.email); setPassword(demoPassword); }}>Preencher dados de demonstração</button>
          </form>
        </div>
      </div>
      <div className={styles.photo}>
        <img src={photo.src} alt={photo.alt} style={{ objectPosition: photo.position }} fetchPriority="high" />
      </div>
    </main>
  );
}
