
import { supabase } from '../lib/supabase';

// Buscar configurações gerais da loja
export async function buscarConfiguracoesLoja() {
    const { data, error } = await supabase
        .from('configuracoes_loja')
        .select(`
            id,
            nome_loja,
            descricao,
            logo_url,
            whatsapp,
            instagram,
            endereco,
            aviso_ativo,
            aviso_texto,
            texto_rodape
        `)
        .eq('id', 1)
        .maybeSingle();

    if (error) throw error;

    return data;
}
