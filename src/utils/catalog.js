import { categories } from '../mocks/categories';
import { colors } from '../mocks/colors';
import { sizes } from '../mocks/sizes';
import { store } from '../mocks/store';
import { variants } from '../mocks/variants';

export const categoryById = new Map(categories.map((category) => [category.id, category]));
export const colorById = new Map(colors.map((color) => [color.id, color]));
export const sizeById = new Map(sizes.map((size) => [size.id, size]));
export const variantsByProduct = new Map();

for (const variant of variants) {
  if (!variantsByProduct.has(variant.productId)) variantsByProduct.set(variant.productId, []);
  variantsByProduct.get(variant.productId).push(variant);
}

const currencyFormatter = new Intl.NumberFormat(store.locale, {
  style: 'currency',
  currency: store.currency,
});

export const formatPrice = (cents) => currencyFormatter.format(cents / 100);
export const formatPriceAmount = (price) => currencyFormatter.format(price);
export const effectivePrice = ({ salePrice, price }) => salePrice ?? price;
export const normalizeSearch = (value) => value.trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
