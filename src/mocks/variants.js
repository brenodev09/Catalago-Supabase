const inventory = [
  ['vestido-celine', 'rose', { pp: 2, p: 5, m: 4, g: 1 }],
  ['vestido-celine', 'preto', { pp: 0, p: 2, m: 0, g: 2 }],
  ['blazer-laurent', 'cafe', { p: 3, m: 5, g: 0, gg: 2 }],
  ['blazer-laurent', 'areia', { p: 0, m: 2, g: 2, gg: 0 }],
  ['camisa-claire', 'marfim', { pp: 1, p: 3, m: 4, g: 2, gg: 1 }],
  ['camisa-claire', 'rose', { pp: 0, p: 2, m: 2, g: 0, gg: 1 }],
  ['calca-margot', 'areia', { pp: 1, p: 2, m: 3, g: 2, gg: 0 }],
  ['calca-margot', 'cafe', { p: 2, m: 0, g: 3, gg: 2 }],
  ['vestido-noemie', 'preto', { pp: 0, p: 3, m: 2, g: 1 }],
  ['trench-adele', 'areia', { p: 2, m: 3, g: 2, gg: 1 }],
  ['trench-adele', 'preto', { p: 1, m: 0, g: 2, gg: 0 }],
  ['blusa-ines', 'marfim', { pp: 2, p: 2, m: 3, g: 1 }],
  ['blusa-ines', 'rose', { pp: 0, p: 1, m: 2, g: 1 }],
  ['saia-louise', 'areia', { pp: 2, p: 2, m: 0, g: 2 }],
  ['saia-louise', 'cafe', { pp: 0, p: 1, m: 2, g: 1, gg: 2 }],
];

export const variants = inventory.flatMap(([productId, colorId, stockBySize]) =>
  Object.entries(stockBySize).map(([sizeId, stock]) => ({
    id: `${productId}-${colorId}-${sizeId}`,
    productId,
    colorId,
    sizeId,
    stock,
  })),
);
