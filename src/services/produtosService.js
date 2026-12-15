
import { supabase } from '../lib/supabase';

// Consulta completa dos produtos
const consultaProdutos = `
    id,
    nome,
    slug,
    descricao,
    material,
    preco,
    preco_promocional,
    destaque,
    lancamento,

    categorias (
        id,
        nome,
        slug
    ),

    colecoes (
        id,
        nome,
        slug
    ),

    produto_imagens (
        id,
        url,
        alt,
        posicao,
        ordem,
        capa
    ),

    produto_variantes (
        id,
        sku,
        estoque,

        cores (
            id,
            nome,
            hex
        ),

        tamanhos (
            id,
            nome,
            ordem
        )
    )
`;

// Listar todos os produtos ativos
export async function listarProdutos() {
    const { data, error } = await supabase
        .from('produtos')
        .select(consultaProdutos)
        .eq('ativo', true)
        .order('created_at', { ascending: false });

    if (error) throw error;

    return data;
}

// Buscar um produto pelo slug
export async function buscarProdutoPorSlug(slug) {
    const { data, error } = await supabase
        .from('produtos')
        .select(consultaProdutos)
        .eq('slug', slug)
        .eq('ativo', true)
        .maybeSingle();

    if (error) throw error;

    return data;
}

// Listar produtos em destaque
export async function listarProdutosDestaque() {
    const { data, error } = await supabase
        .from('produtos')
        .select(consultaProdutos)
        .eq('ativo', true)
        .eq('destaque', true)
        .order('created_at', { ascending: false });

    if (error) throw error;

    return data;
}

// Listar lançamentos
export async function listarLancamentos() {
    const { data, error } = await supabase
        .from('produtos')
        .select(consultaProdutos)
        .eq('ativo', true)
        .eq('lancamento', true)
        .order('created_at', { ascending: false });

    if (error) throw error;

    return data;
}
