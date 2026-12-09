const files = import.meta.glob('../assets/photos/*.jpg', { eager: true, import: 'default' });

function image(id, sourceId, alt, position, hasDetail = false) {
  const src = files[`../assets/photos/${id}.jpg`];
  const detail = hasDetail && files[`../assets/photos/${id}-detail.jpg`];
  return { src, alt, position, detail, source: `https://www.pexels.com/photo/${sourceId}/` };
}

export const images = {
  hero: image('hero', 14559459, 'Modelo de terno bege sentada entre formações rochosas', '50% 40%'),
  collection: image('collection', 5393770, 'Modelo com roupa clara num ateliê iluminado pelo sol', '52% 50%'),
  'dress-satin': image('dress-satin', 16734445, 'Vestido de cetim rosé com decote drapeado', '50% 43%', true),
  'dress-midi': image('dress-midi', 28353733, 'Vestido preto tomara que caia, com laço e fenda', '50% 50%', true),
  blazer: image('blazer', 19832328, 'Modelo com blazer café de ombros estruturados', '50% 38%', true),
  coat: image('coat', 4456733, 'Trench coat areia com fechamento duplo', '50% 44%', true),
  blouse: image('blouse', 5276137, 'Blusa marfim com mangas volumosas', '50% 41%', true),
  shirt: image('shirt', 33729525, 'Camisa branca de algodão com abotoamento frontal', '50% 42%', true),
  trousers: image('trousers', 8422348, 'Calça de alfaiataria em tom areia', '50% 71%', true),
  skirt: image('skirt', 6203797, 'Saia bege de corte reto com blusa clara', '50% 66%', true),
};
