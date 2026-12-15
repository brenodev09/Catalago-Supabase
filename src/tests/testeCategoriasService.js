
import {
    listarCategorias,
    buscarCategoriaPorSlug,
    listarCategoriasMenu
} from '../services/categoriasService';

export async function testarCategoriasService() {
    console.log('===== TESTE CATEGORIAS SERVICE =====');

    try {
        // 1. Listar todas as categorias
        const categorias = await listarCategorias();

        console.log('1. Todas as categorias:', categorias);

        // 2. Buscar categoria pelo slug
        const categoria = await buscarCategoriaPorSlug('vestidos');

        console.log('2. Categoria por slug:', categoria);

        // 3. Listar categorias para menu
        const categoriasMenu = await listarCategoriasMenu();

        console.log('3. Categorias do menu:', categoriasMenu);

        console.log('===== TESTES FINALIZADOS =====');

    } catch (error) {
        console.error('Erro ao testar categoriasService:', error);
    }
}
