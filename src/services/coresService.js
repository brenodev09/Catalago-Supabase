
import { supabase } from './supabase';

export async function listarCores() {
  const { data, error } = await supabase
    .from('cores')
    .select(`
      id,
      nome,
      slug,
      hex
    `)
    .eq('ativo', true)
    .order('nome', { ascending: true });

  if (error) {
    throw error;
  }

  return data;
}

export async function buscarCorPorSlug(slug) {
  const { data, error } = await supabase
    .from('cores')
    .select(`
      id,
      nome,
      slug,
      hex
    `)
    .eq('slug', slug)
    .eq('ativo', true)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}
