
import {
    listarProdutos,
    buscarProdutoPorSlug,
    listarProdutosDestaque,
    listarLancamentos
} from '../services/produtosService';

export async function testarProdutosService() {
    console.log('===== TESTE PRODUTOS SERVICE =====');

    try {
        // 1. Listar todos os produtos
        const produtos = await listarProdutos();

        console.log('1. Todos os produtos:', produtos);

        // 2. Buscar produto pelo slug
        const produto = await buscarProdutoPorSlug('vestido-serena');

        console.log('2. Produto por slug:', produto);

        // 3. Listar produtos em destaque
        const destaques = await listarProdutosDestaque();

        console.log('3. Produtos em destaque:', destaques);

        // 4. Listar lançamentos
        const lancamentos = await listarLancamentos();

        console.log('4. Lançamentos:', lancamentos);

        console.log('===== TESTES FINALIZADOS =====');

    } catch (error) {
        console.error('Erro ao testar produtosService:', error);
    }
}
