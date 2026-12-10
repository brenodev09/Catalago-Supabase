import { useState } from 'react';
import { Image, Pencil, Plus, Power, Shapes } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useAdminData } from '../../contexts/AdminDataContext';
import AdminModal from '../../components/admin/AdminModal';
import DataTable from '../../components/admin/DataTable';
import ImageInput from '../../components/admin/ImageInput';
import { EntityCell, PageHeading, RowAction, SearchInput, SelectFilter, StatusBadge } from '../../components/admin/AdminUI';
import { createAdminId } from '../../utils/admin';
import { normalizeSearch } from '../../utils/catalog';
import ui from '../../styles/admin/AdminUI.module.css';
import form from '../../styles/admin/AdminForms.module.css';

export default function AdminCategoriesPage() {
  const { categories, products, updateRecord, notify } = useAdminData();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState(null);
  const adding = params.get('novo') === '1';
  const rows = categories.filter(({ name, active }) =>
    normalizeSearch(name).includes(normalizeSearch(search)) &&
    (status === 'active' ? active : status === 'inactive' ? !active : true),
  );

  function closeEditor() {
    if (adding) {
      const next = new URLSearchParams(params);
      next.delete('novo');
      setParams(next, { replace: true });
    }
    setEditing(null);
  }

  const columns = [
    { key: 'category', label: 'Categoria', render: ({ name, imageSrc, imagePosition }) => <EntityCell name={name} image={{ src: imageSrc, position: imagePosition }} /> },
    { key: 'count', label: 'Produtos', render: ({ id }) => products.filter(({ categoryId }) => categoryId === id).length },
    { key: 'status', label: 'Status', render: ({ active }) => <StatusBadge status={active ? 'active' : 'inactive'} /> },
    { key: 'actions', label: 'Ações', render: (category) => (
      <div className={ui.rowActions}>
        <RowAction label={`Editar ${category.name}`} icon={Pencil} onClick={() => setEditing(category)} />
        <RowAction label={`${category.active ? 'Desativar' : 'Ativar'} ${category.name}`} icon={Power}
          onClick={() => {
            updateRecord('categories', { id: category.id, active: !category.active });
            notify(category.active ? 'Categoria desativada.' : 'Categoria ativada.');
          }} />
      </div>
    ) },
  ];

  return (
    <>
      <PageHeading title="Categorias" description="Organize os produtos em grupos para facilitar a navegação.">
        <button type="button" className={ui.button} onClick={() => setParams({ novo: '1' })}><Plus size={17} aria-hidden="true" /> Nova categoria</button>
      </PageHeading>
      <section className={`${ui.card} ${ui.tableCard}`} aria-label="Listagem de categorias">
        <div className={ui.toolbar}>
          <SearchInput value={search} onChange={setSearch} placeholder="Pesquisar categorias" />
          <SelectFilter label="Status" value={status} onChange={setStatus}>
            <option value="">Todos</option><option value="active">Ativas</option><option value="inactive">Inativas</option>
          </SelectFilter>
        </div>
        <DataTable columns={columns} rows={rows} caption="Categorias" emptyTitle="Nenhuma categoria encontrada"
          emptyDescription="Tente outro nome ou ajuste o filtro."
          onClear={search || status ? () => { setSearch(''); setStatus(''); } : undefined} />
      </section>
      {(adding || editing) && (
        <CategoryEditor key={editing?.id ?? 'new'} category={editing} onDismiss={closeEditor} />
      )}
    </>
  );
}

function CategoryEditor({ category, onDismiss }) {
  const { categories, updateRecord, notify } = useAdminData();
  const [name, setName] = useState(category?.name ?? '');
  const [image, setImage] = useState({ src: category?.imageSrc ?? '', position: category?.imagePosition });
  const [active, setActive] = useState(category?.active ?? true);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  function save(event, close) {
    event.preventDefault();
    const value = name.trim();
    if (!value) return setError('Informe o nome da categoria.');
    if (categories.some((item) => item.id !== category?.id && normalizeSearch(item.name) === normalizeSearch(value))) {
      return setError('Já existe uma categoria com esse nome.');
    }
    close(() => {
      updateRecord('categories', { id: category?.id ?? createAdminId('categoria'), name: value, imageSrc: image.src, imagePosition: image.position, active });
      notify(category ? 'Categoria atualizada.' : 'Categoria cadastrada.');
    });
  }

  return (
    <AdminModal title={category ? 'Editar categoria' : 'Nova categoria'} icon={Shapes} onDismiss={onDismiss}>
      {(close) => (
        <form onSubmit={(event) => save(event, close)} className={form.fieldStack}>
          <label className={ui.field}>Nome da categoria<input required value={name} onChange={(event) => setName(event.target.value)} /></label>
          <div className={form.categoryMedia}>
            <div className={form.categoryPreview}>
              {image.src ? <img src={image.src} alt="Prévia da categoria" /> : <Image size={25} strokeWidth={1.5} aria-label="Categoria sem imagem" />}
            </div>
            <div className={form.categoryMediaActions}>
              <strong>Imagem da categoria</strong>
              <ImageInput label={image.src ? 'Trocar imagem' : 'Selecionar imagem'} onPendingChange={setPending} onImages={([file]) => setImage({ src: file.src })} />
            </div>
          </div>
          <label className={form.editorStatus}>Categoria ativa<input type="checkbox" role="switch" checked={active} onChange={(event) => setActive(event.target.checked)} /></label>
          {error && <p className={ui.formError} role="alert">{error}</p>}
          <div className={ui.dialogActions}>
            <button type="button" className={ui.secondary} onClick={close}>Cancelar</button>
            <button type="submit" className={ui.button} disabled={pending}>{category ? 'Salvar categoria' : 'Cadastrar categoria'}</button>
          </div>
        </form>
      )}
    </AdminModal>
  );
}
