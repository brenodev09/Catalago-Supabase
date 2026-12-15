
import { supabase } from '../lib/supabase';

// Listar todas as categorias ativas
export async function listarCategorias() {
    const { data, error } = await supabase
        .from('categorias')
        .select(`
            id,
            nome,
            slug,
            descricao,
            imagem_url,
            ordem
        `)
        .eq('ativo', true)
        .order('ordem', { ascending: true });

    if (error) throw error;

    return data;
}

// Buscar categoria pelo slug
export async function buscarCategoriaPorSlug(slug) {
    const { data, error } = await supabase
        .from('categorias')
        .select(`
            id,
            nome,
            slug,
            descricao,
            imagem_url,
            ordem
        `)
        .eq('slug', slug)
        .eq('ativo', true)
        .maybeSingle();

    if (error) throw error;

    return data;
}

// Listar categorias para menus
export async function listarCategoriasMenu() {
    const { data, error } = await supabase
        .from('categorias')
        .select('id, nome, slug, imagem_url')
        .eq('ativo', true)
        .order('ordem', { ascending: true });

    if (error) throw error;

    return data;
}
