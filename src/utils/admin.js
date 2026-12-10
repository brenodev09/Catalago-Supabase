import { lowStockLimit } from '../mocks/admin';

export const stockLabels = {
  available: 'Disponível',
  low: 'Estoque baixo',
  out: 'Esgotado',
};

export function stockStatus(stock) {
  if (stock === 0) return 'out';
  return stock <= lowStockLimit ? 'low' : 'available';
}

export const indexById = (records) => new Map(records.map((record) => [record.id, record]));

export function groupByProduct(records) {
  const grouped = new Map();
  for (const record of records) {
    if (!grouped.has(record.productId)) grouped.set(record.productId, []);
    grouped.get(record.productId).push(record);
  }
  return grouped;
}

let sequence = 0;

export function createAdminId(prefix) {
  const key = globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${++sequence}`;
  return `${prefix}-${key}`;
}

export async function readImageFiles(files) {
  return Promise.all(Array.from(files, async (file) => {
    if (!file.type.startsWith('image/')) throw new Error('Selecione arquivos de imagem.');
    const src = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
      reader.readAsDataURL(file);
    });
    const image = new Image();
    image.src = src;
    try {
      await image.decode();
    } catch {
      throw new Error('Uma das imagens não pôde ser exibida.');
    }
    return { id: createAdminId('imagem'), src, alt: file.name };
  }));
}
