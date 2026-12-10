import { createContext, useContext, useMemo, useState } from 'react';
import { createAdminData } from '../mocks/admin';
import { groupByProduct, indexById } from '../utils/admin';

const AdminDataContext = createContext(null);

function upsert(records, record) {
  if (!records.some(({ id }) => id === record.id)) return [...records, record];
  return records.map((item) => item.id === record.id ? { ...item, ...record } : item);
}

export function AdminDataProvider({ children }) {
  const [data, setData] = useState(createAdminData);
  const [notice, setNotice] = useState(null);

  const catalog = useMemo(() => {
    const categoryById = indexById(data.categories);
    const colorById = indexById(data.colors);
    const sizeById = indexById(data.sizes);
    const imagesById = indexById(data.productImages);
    const imagesByProduct = groupByProduct(data.productImages);
    const variantsByProduct = groupByProduct(data.variants);
    const productRows = data.products.map((product) => {
      const variants = variantsByProduct.get(product.id) ?? [];
      return {
        ...product,
        category: categoryById.get(product.categoryId),
        image: imagesById.get(product.coverImageId),
        stock: variants.reduce((total, variant) => total + variant.stock, 0),
        variants,
      };
    });
    const productById = indexById(productRows);
    const variantRows = data.variants.map((variant) => ({
      ...variant,
      product: productById.get(variant.productId),
      color: colorById.get(variant.colorId),
      size: sizeById.get(variant.sizeId),
    }));
    return { productById, productRows, variantRows, imagesByProduct };
  }, [data]);

  function saveProduct(product, photos, variants) {
    setData((current) => {
      const previous = current.products.find(({ id }) => id === product.id);
      const release = previous?.release ?? Math.max(0, ...current.products.map((item) => item.release)) + 1;
      return {
        ...current,
        products: upsert(current.products, { ...product, release }),
        productImages: [
          ...current.productImages.filter(({ productId }) => productId !== product.id),
          ...photos.map((photo, index) => ({ ...photo, productId: product.id, order: index + 1 })),
        ],
        variants: [
          ...current.variants.filter(({ productId }) => productId !== product.id),
          ...variants.map((variant) => ({ ...variant, productId: product.id })),
        ],
      };
    });
  }

  function updateRecord(collection, record) {
    setData((current) => ({ ...current, [collection]: upsert(current[collection], record) }));
  }

  function deleteProduct(id) {
    setData((current) => ({
      ...current,
      products: current.products.filter((product) => product.id !== id),
      productImages: current.productImages.filter(({ productId }) => productId !== id),
      variants: current.variants.filter(({ productId }) => productId !== id),
    }));
  }

  function saveSettings(settings) {
    setData((current) => ({ ...current, settings }));
  }

  return (
    <AdminDataContext.Provider value={{
      ...data, ...catalog, saveProduct, updateRecord, deleteProduct, saveSettings,
      notice, dismissNotice: () => setNotice(null), notify: (message) => setNotice({ message }),
    }}>
      {children}
    </AdminDataContext.Provider>
  );
}

export function useAdminData() {
  return useContext(AdminDataContext);
}
