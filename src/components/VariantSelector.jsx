import { colors } from '../mocks/colors';
import { sizes } from '../mocks/sizes';
import styles from '../styles/visitor/VariantSelector.module.css';

export default function VariantSelector({ variants, colorId, sizeId, onColorChange, onSizeChange }) {
  const colorOptions = colors.filter((color) => variants.some((variant) => variant.colorId === color.id));
  const sizeOptions = sizes.filter((size) => variants.some((variant) => variant.sizeId === size.id));
  const selectedColor = colorOptions.find((color) => color.id === colorId);

  return (
    <div className={styles.selectors}>
      <fieldset>
        <legend>Cor <span>{selectedColor.name}</span></legend>
        <div className={styles.options}>
          {colorOptions.map(({ id, name, hex }) => (
            <label key={id} className={styles.option} title={name}>
              <input type="radio" name="product-color" value={id} checked={colorId === id} onChange={() => onColorChange(id)} />
              <span className={styles.color} style={{ '--swatch': hex }}><span className="sr-only">{name}</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Tamanho</legend>
        <div className={styles.options}>
          {sizeOptions.map(({ id, name }) => {
            const inStock = variants.some((variant) => variant.colorId === colorId && variant.sizeId === id && variant.stock > 0);
            return (
              <label key={id} className={styles.option}>
                <input type="radio" name="product-size" value={id} checked={sizeId === id} onChange={() => onSizeChange(id)} />
                <span className={styles.size} data-unavailable={!inStock}>
                  {name}
                  {!inStock && <span className="sr-only"> — indisponível nesta cor</span>}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
