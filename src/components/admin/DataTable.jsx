import { Fragment, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { EmptyState } from './AdminUI';
import styles from '../../styles/admin/AdminUI.module.css';

export function usePagination(rows, pageSize = 6) {
  const [requestedPage, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = Math.min(requestedPage, pages);
  const offset = (page - 1) * pageSize;

  return { page, pages, setPage, offset, total: rows.length, rows: rows.slice(offset, offset + pageSize) };
}

export default function DataTable({ columns, rows, caption, emptyTitle = 'Nenhum resultado', emptyDescription, onClear, pagination, renderDetails }) {
  if (!rows.length) {
    return (
      <EmptyState title={emptyTitle} description={emptyDescription}>
        {onClear && <button className={styles.secondary} type="button" onClick={onClear}>Limpar filtros</button>}
      </EmptyState>
    );
  }

  return (
    <>
      <div className={styles.tableWrap}>
        <table className={styles.table} role="table">
          <caption className="sr-only">{caption}</caption>
          <thead role="rowgroup">
            <tr role="row">{columns.map(({ key, label }) => <th key={key} role="columnheader" scope="col">{label}</th>)}</tr>
          </thead>
          <tbody role="rowgroup">
            {rows.map((row) => {
              const details = renderDetails?.(row);
              return (
                <Fragment key={row.id}>
                  <tr role="row">
                    {columns.map(({ key, label, render }) => (
                      <td key={key} role="cell" data-primary={key === columns[0].key}>
                        <span className={styles.mobileLabel} aria-hidden="true">{label}</span>
                        {render ? render(row) : row[key]}
                      </td>
                    ))}
                  </tr>
                  {details && (
                    <tr role="row" className={styles.detailRow}>
                      <td role="cell" colSpan={columns.length}>{details}</td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className={styles.pagination}>
          <span aria-live="polite">{pagination.offset + 1}–{pagination.offset + rows.length} de {pagination.total} resultados</span>
          <nav aria-label={`Paginação de ${caption.toLowerCase()}`}>
            <button className={styles.iconButton} type="button" aria-label="Página anterior" disabled={pagination.page === 1}
              onClick={() => pagination.setPage(pagination.page - 1)}><ChevronLeft size={18} /></button>
            <span>Página {pagination.page} de {pagination.pages}</span>
            <button className={styles.iconButton} type="button" aria-label="Próxima página" disabled={pagination.page === pagination.pages}
              onClick={() => pagination.setPage(pagination.page + 1)}><ChevronRight size={18} /></button>
          </nav>
        </div>
      )}
    </>
  );
}
