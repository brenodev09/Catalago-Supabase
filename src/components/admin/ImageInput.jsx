import { useId, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { readImageFiles } from '../../utils/admin';
import styles from '../../styles/admin/AdminUI.module.css';

export default function ImageInput({ label, multiple = false, onImages, onPendingChange }) {
  const id = useId();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleChange(event) {
    const files = Array.from(event.currentTarget.files);
    event.currentTarget.value = '';
    if (!files.length) return;

    setLoading(true);
    onPendingChange?.(true);
    setError('');
    try {
      onImages(await readImageFiles(files));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setLoading(false);
      onPendingChange?.(false);
    }
  }

  return (
    <div className={styles.imageInput}>
      <input className="sr-only" id={id} type="file" accept="image/*" multiple={multiple} disabled={loading} onChange={handleChange} />
      <label className={styles.secondary} htmlFor={id} data-pending={loading}><ImagePlus size={17} aria-hidden="true" />{loading ? 'Preparando imagem…' : label}</label>
      {error && <p className={styles.formError} role="alert">{error}</p>}
    </div>
  );
}
