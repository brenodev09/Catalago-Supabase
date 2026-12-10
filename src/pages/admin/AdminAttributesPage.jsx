import { useRef, useState } from 'react';
import { Palette, Pencil, Plus, Power, Ruler } from 'lucide-react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useAdminData } from '../../contexts/AdminDataContext';
import AdminModal from '../../components/admin/AdminModal';
import DataTable from '../../components/admin/DataTable';
import { PageHeading, RowAction, SearchInput, SelectFilter, StatusBadge, Swatch } from '../../components/admin/AdminUI';
import { createAdminId } from '../../utils/admin';
import { normalizeSearch } from '../../utils/catalog';
import ui from '../../styles/admin/AdminUI.module.css';
import form from '../../styles/admin/AdminForms.module.css';
import styles from '../../styles/admin/AdminAttributesPage.module.css';

const tabs = [{ id: 'colors', label: 'Cores', item: 'cor' }, { id: 'sizes', label: 'Tamanhos', item: 'tamanho' }];
const hexPattern = /^#[0-9a-f]{6}$/i;

export default function AdminAttributesPage() {
  const data = useAdminData();
  const [kind, setKind] = useState('colors');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [editor, setEditor] = useState(null);
  const tabButtons = useRef({});
  const panel = useRef(null);
  const tab = tabs.find(({ id }) => id === kind);
  const isColor = kind === 'colors';
  const rows = data[kind].filter(({ name, hex, active }) =>
    normalizeSearch(`${name} ${hex ?? ''}`).includes(normalizeSearch(search)) &&
    (status === 'active' ? active : status === 'inactive' ? !active : true),
  ).sort((a, b) => isColor ? a.name.localeCompare(b.name, 'pt-BR') : a.order - b.order);

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      gsap.from(panel.current, { y: 5, opacity: .75, duration: .23, clearProps: 'opacity,transform' });
    }
  }, { scope: panel, dependencies: [kind], revertOnUpdate: true });

  function activateTab(next) {
    setKind(next);
    setSearch('');
    setStatus('');
  }

  function handleTabKey(event) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 'colors' : event.key === 'End' ? 'sizes' : isColor ? 'sizes' : 'colors';
    activateTab(next);
    tabButtons.current[next].focus();
  }

  const columns = [
    { key: 'name', label: isColor ? 'Cor' : 'Tamanho', render: (item) => (
      <span className={ui.inline}>{isColor && <Swatch hex={item.hex} />}<strong>{item.name}</strong></span>
    ) },
    isColor ? { key: 'hex', label: 'Hexadecimal', render: ({ hex }) => <code className={styles.hex}>{hex.toUpperCase()}</code> }
      : { key: 'order', label: 'Ordem' },
    { key: 'active', label: 'Status', render: ({ active }) => <StatusBadge status={active ? 'active' : 'inactive'} /> },
    { key: 'actions', label: 'Ações', render: (item) => (
      <div className={ui.rowActions}>
        <RowAction icon={Pencil} label={`Editar ${item.name}`} onClick={() => setEditor({ item })} />
        <RowAction icon={Power} label={`${item.active ? 'Desativar' : 'Ativar'} ${item.name}`} onClick={() => {
          data.updateRecord(kind, { id: item.id, active: !item.active });
          data.notify(item.active ? 'Atributo desativado.' : 'Atributo ativado.');
        }} />
      </div>
    ) },
  ];

  return (
    <>
      <PageHeading title="Cores e tamanhos" description="Defina os atributos disponíveis para as variações dos produtos.">
        <button className={ui.button} type="button" onClick={() => setEditor({ item: null })}>
          <Plus size={17} aria-hidden="true" /> {isColor ? 'Nova cor' : 'Novo tamanho'}
        </button>
      </PageHeading>
      <div className={styles.tabs} role="tablist" aria-label="Atributos do catálogo">
        {tabs.map(({ id, label }) => (
          <button key={id} id={`tab-${id}`} ref={(element) => { tabButtons.current[id] = element; }}
            aria-controls="admin-attribute-panel" aria-selected={kind === id} tabIndex={kind === id ? 0 : -1}
            className={styles.tab} type="button" role="tab" onKeyDown={handleTabKey} onClick={() => activateTab(id)}>{label}</button>
        ))}
      </div>
      <section id="admin-attribute-panel" role="tabpanel" aria-labelledby={`tab-${kind}`} tabIndex={0} ref={panel} className={`${ui.card} ${ui.tableCard}`}>
        <div className={ui.toolbar}>
          <SearchInput value={search} onChange={setSearch} placeholder={isColor ? 'Pesquisar cores' : 'Pesquisar tamanhos'} />
          <SelectFilter label="Status" value={status} onChange={setStatus}>
            <option value="">Todos</option><option value="active">Ativos</option><option value="inactive">Inativos</option>
          </SelectFilter>
        </div>
        <DataTable caption={tab.label} columns={columns} rows={rows} emptyTitle={isColor ? 'Nenhuma cor encontrada' : 'Nenhum tamanho encontrado'}
          onClear={search || status ? () => { setSearch(''); setStatus(''); } : undefined} />
      </section>
      {editor && <AttributeEditor tab={tab} item={editor.item} onDismiss={() => setEditor(null)} />}
    </>
  );
}

function AttributeEditor({ tab, item, onDismiss }) {
  const data = useAdminData();
  const isColor = tab.id === 'colors';
  const [name, setName] = useState(item?.name ?? '');
  const [hex, setHex] = useState(item?.hex?.toUpperCase() ?? '#D4B5AE');
  const [order, setOrder] = useState(() => String(item?.order ?? Math.max(0, ...data.sizes.map((size) => size.order)) + 1));
  const [active, setActive] = useState(item?.active ?? true);
  const [error, setError] = useState('');

  function save(event, close) {
    event.preventDefault();
    const label = name.trim();
    if (!label) return setError('Informe um nome.');
    if (data[tab.id].some((existing) => existing.id !== item?.id && normalizeSearch(existing.name) === normalizeSearch(label))) {
      return setError('Já existe um atributo com esse nome.');
    }
    if (isColor && !hexPattern.test(hex)) return setError('Use um código hexadecimal como #D4B5AE.');
    if (!isColor && (!Number.isSafeInteger(Number(order)) || Number(order) < 1)) return setError('Informe uma ordem de exibição válida.');
    close(() => {
      data.updateRecord(tab.id, {
        id: item?.id ?? createAdminId(tab.item), name: label, active,
        ...(isColor ? { hex: hex.toLowerCase() } : { order: Number(order) }),
      });
      data.notify(item ? 'Atributo atualizado.' : 'Atributo cadastrado.');
    });
  }

  const title = item ? `Editar ${tab.item}` : isColor ? 'Nova cor' : 'Novo tamanho';

  return (
    <AdminModal title={title} icon={isColor ? Palette : Ruler} onDismiss={onDismiss}>
      {(close) => (
        <form className={form.fieldStack} onSubmit={(event) => save(event, close)}>
          <label className={ui.field}>Nome<input required value={name} onChange={(event) => setName(event.target.value)} /></label>
          {isColor ? (
            <div className={styles.colorEditor}>
              <label className={ui.field}>Código hexadecimal
                <input className={styles.hexInput} required value={hex} maxLength={7} onChange={(event) => setHex(event.target.value.toUpperCase())} />
              </label>
              <input type="color" aria-label="Selecionar cor" value={hexPattern.test(hex) ? hex.toLowerCase() : '#d4b5ae'}
                onChange={(event) => setHex(event.target.value.toUpperCase())} />
            </div>
          ) : (
            <label className={ui.field}>Ordem de exibição
              <input type="number" min="1" step="1" required value={order} onChange={(event) => setOrder(event.target.value)} />
            </label>
          )}
          <label className={form.editorStatus}>{isColor ? 'Cor ativa' : 'Tamanho ativo'}<input type="checkbox" role="switch" checked={active} onChange={(event) => setActive(event.target.checked)} /></label>
          {error && <p role="alert" className={ui.formError}>{error}</p>}
          <div className={ui.dialogActions}>
            <button className={ui.secondary} type="button" onClick={close}>Cancelar</button>
            <button className={ui.button} type="submit">{item ? 'Salvar atributo' : `Cadastrar ${tab.item}`}</button>
          </div>
        </form>
      )}
    </AdminModal>
  );
}
