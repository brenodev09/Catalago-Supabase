import { useId, useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import styles from '../../styles/admin/AdminUI.module.css';

export default function AdminModal({ title, description, onDismiss, children }) {
  const dialog = useRef(null);
  const panel = useRef(null);
  const closing = useRef(false);
  const titleId = useId();
  const descriptionId = useId();

  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  const { contextSafe } = useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      gsap.from(panel.current, { y: 8, opacity: 0, duration: .2, ease: 'power2.out', clearProps: 'opacity,transform' });
    }
  }, { scope: dialog });

  const close = contextSafe((action) => {
    if (closing.current) return;
    closing.current = true;

    function finish() {
      if (typeof action === 'function') action();
      dialog.current?.close();
      onDismiss();
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
    else gsap.to(panel.current, { y: 6, opacity: 0, duration: .13, ease: 'power2.in', overwrite: true, onComplete: finish });
  });

  return (
    <dialog className={styles.dialog} ref={dialog} aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => { if (event.target === dialog.current) close(); }}>
      <div className={styles.dialogPanel} ref={panel}>
        <div className={styles.dialogHeading}>
          <h2 id={titleId}>{title}</h2>
          <button className={styles.iconButton} type="button" aria-label="Fechar janela" onClick={close}><X size={20} /></button>
        </div>
        {description && <p id={descriptionId} className={styles.dialogDescription}>{description}</p>}
        {children(close)}
      </div>
    </dialog>
  );
}

export function ConfirmAction({ title, description, label, danger, onConfirm, onDismiss }) {
  return (
    <AdminModal title={title} description={description} onDismiss={onDismiss}>
      {(close) => (
        <div className={styles.dialogActions}>
          <button type="button" className={styles.secondary} onClick={close}>Cancelar</button>
          <button type="button" className={danger ? styles.danger : styles.button} onClick={() => close(onConfirm)}>{label}</button>
        </div>
      )}
    </AdminModal>
  );
}
