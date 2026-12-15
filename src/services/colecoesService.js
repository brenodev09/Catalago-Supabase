
import { supabase } from '../lib/supabase';

// Listar todas as coleções ativas
export async function listarColecoes() {
    const { data, error } = await supabase
        .from('colecoes')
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

// Buscar coleção pelo slug
export async function buscarColecaoPorSlug(slug) {
    const { data, error } = await supabase
        .from('colecoes')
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

// Listar coleções para menus
export async function listarColecoesMenu() {
    const { data, error } = await supabase
        .from('colecoes')
        .select('id, nome, slug, imagem_url')
        .eq('ativo', true)
        .order('ordem', { ascending: true });

    if (error) throw error;

    return data;
}
