
import { supabase } from '../lib/supabase';

export async function listarTamanhos() {
  const { data, error } = await supabase
    .from('tamanhos')
    .select(`
      id,
      nome,
      slug,
      busto,
      cintura,
      quadril,
      ordem
    `)
    .eq('ativo', true)
    .order('ordem', { ascending: true });

  if (error) {
    throw error;
  }

  return data;
}

export async function buscarTamanhoPorSlug(slug) {
  const { data, error } = await supabase
    .from('tamanhos')
    .select(`
      id,
      nome,
      slug,
      busto,
      cintura,
      quadril,
      ordem
    `)
    .eq('slug', slug)
    .eq('ativo', true)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}
