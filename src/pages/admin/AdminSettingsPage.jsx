import { useState } from 'react';
import { Save } from 'lucide-react';
import defaultLogo from '../../assets/monogram.svg';
import { useAdminData } from '../../contexts/AdminDataContext';
import ImageInput from '../../components/admin/ImageInput';
import { PageHeading } from '../../components/admin/AdminUI';
import ui from '../../styles/admin/AdminUI.module.css';
import styles from '../../styles/admin/AdminForms.module.css';

export default function AdminSettingsPage() {
  const { settings, saveSettings, notify } = useAdminData();
  const [draft, setDraft] = useState(settings);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  function update(field, value) {
    setDraft((previous) => ({ ...previous, [field]: value }));
  }

  function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(Object.entries(draft).map(([key, value]) => [key, value.trim()]));
    if (!values.name) return setError('Informe o nome da loja.');
    setError('');
    setDraft(values);
    saveSettings(values);
    notify('Configurações da loja atualizadas no painel.');
  }

  return (
    <>
      <PageHeading title="Configurações da loja" description="Ajuste a identidade e os contatos da loja na demonstração." />
      <form className={styles.formGrid} onSubmit={submit}>
        <div className={styles.formStack}>
          <section className={ui.card} aria-labelledby="identity-title">
            <div className={ui.cardHeader}><h2 id="identity-title">Identidade da loja</h2></div>
            <div className={styles.fieldStack}>
              <label className={ui.field}>Nome da loja<input required value={draft.name} onChange={(event) => update('name', event.target.value)} /></label>
              <label className={ui.field}>Descrição<textarea value={draft.description} onChange={(event) => update('description', event.target.value)} /></label>
            </div>
          </section>
          <section className={ui.card} aria-labelledby="contacts-title">
            <div className={ui.cardHeader}><h2 id="contacts-title">Contato e endereço</h2></div>
            <div className={styles.fieldStack}>
              <label className={ui.field}>WhatsApp
                <input type="tel" value={draft.whatsapp} placeholder="+55 (00) 00000-0000" onChange={(event) => update('whatsapp', event.target.value)} />
              </label>
              <label className={ui.field}>Instagram
                <input value={draft.instagram} placeholder="@perfil_da_loja" onChange={(event) => update('instagram', event.target.value)} />
              </label>
              <label className={ui.field}>Endereço
                <textarea value={draft.address} placeholder="Rua, número, cidade e estado" onChange={(event) => update('address', event.target.value)} />
              </label>
            </div>
          </section>
        </div>
        <section className={ui.card} aria-labelledby="preview-title">
          <div className={ui.cardHeader}><div><h2 id="preview-title">Prévia da identidade</h2><p>Veja como o nome e o logo aparecem juntos.</p></div></div>
          <div className={styles.fieldStack}>
            <div className={styles.previewLogo}>
              <img src={draft.logo} alt="Prévia do logotipo" />
              <div><strong>{draft.name || 'Nome da loja'}</strong>{draft.description && <p>{draft.description}</p>}</div>
            </div>
            <ImageInput label="Trocar logo" onPendingChange={setPending} onImages={([image]) => update('logo', image.src)} />
            {draft.logo !== defaultLogo && <button className={ui.secondary} type="button" onClick={() => update('logo', defaultLogo)}>Restaurar logo original</button>}
          </div>
        </section>
        <div className={styles.formFooter}>
          {error && <p className={ui.formError} role="alert">{error}</p>}
          <button className={ui.secondary} type="button" disabled={pending} onClick={() => { setDraft(settings); setError(''); }}>Cancelar alterações</button>
          <button type="submit" className={ui.button} disabled={pending}><Save size={16} aria-hidden="true" /> Salvar configurações</button>
        </div>
      </form>
    </>
  );
}
