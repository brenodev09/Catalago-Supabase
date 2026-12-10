import logo from '../assets/monogram.svg';
import { categories } from './categories';
import { colors } from './colors';
import { images } from './images';
import { products } from './products';
import { sizes } from './sizes';
import { store } from './store';
import { variants } from './variants';

export const adminProfile = {
  name: 'Marina Almeida',
  initials: 'MA',
  role: 'Administradora',
  email: 'admin@maisonamelie.example',
};

export const demoPassword = 'demonstracao';
export const lowStockLimit = 2;

export function createAdminData() {
  return {
    products: products.map(({ imageId, ...product }) => ({
      ...product,
      active: true,
      coverImageId: `${product.id}-capa`,
    })),
    productImages: products.flatMap(({ id, imageId }) => {
      const { src, alt, detail, position } = images[imageId];
      const photos = [{ id: `${id}-capa`, productId: id, src, alt, position, order: 1 }];
      if (detail) photos.push({ id: `${id}-detalhe`, productId: id, src: detail, alt: `Detalhe de ${alt}`, order: 2 });
      return photos;
    }),
    variants: variants.map((variant) => ({ ...variant, sku: variant.id.toUpperCase() })),
    categories: categories.map(({ imageId, ...category }) => ({
      ...category,
      imageSrc: images[imageId].src,
      imagePosition: images[imageId].position,
      active: true,
    })),
    colors: colors.map((color) => ({ ...color, active: true })),
    sizes: sizes.map((size, index) => ({ ...size, order: index + 1, active: true })),
    settings: { name: store.name, description: store.description, logo, whatsapp: '', instagram: '', address: '' },
  };
}
