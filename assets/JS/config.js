// CONFIGURAÇÃO DO DASHBOARD SARAF
const DASHBOARD_CONFIG = {
    // ID da planilha Google Sheets
    SHEET_ID: '1p7RJr9mecGTC2bvRnnd4rN2bUCjXlZGQ9p8c4dC3W3M',
    
    // Informações da empresa
    EMPRESA: {
        nome: 'LD CELULOSE',
        subtitulo: 'Levantamento Físico de Ativos Imobilizados',
        responsavel: 'Suzanne Silva',
        totalAtivos: 1568
    },
    
    // Configuração dos técnicos
    TECNICOS: {
        OSCAR: { 
            nome: 'Oscar', 
            cargo: 'Técnico Patrimonial', 
            avatar: 'OS', 
            cor: '#22c55e',
            classe: 'oscar' // CORRIGIDO: Adicionado classe CSS
        },
        JESSICA: { 
            nome: 'Jéssica', 
            cargo: 'Técnica Patrimonial', 
            avatar: 'JS', 
            cor: '#0e7490',
            classe: 'jessica' // CORRIGIDO: Adicionado classe CSS
        }
    },
    
    // Metas de produtividade
    METAS: { 
        porDia: 60, 
        totalMensal: 584 
    },
    
    // Caminhos das imagens
    IMAGENS: {
        logoEmpresa: 'assets/images/LOGO.png',
        logoSaraf: 'assets/images/SARAF.png'
    },
    
    // Configurações de atualização
    REFRESH: { 
        autoRefresh: true, 
        intervaloMinutos: 5 
    },
    
    // Configuração do calendário
    CALENDARIO: { 
        ano: 2025, 
        mes: 7, // CORRIGIDO: Janeiro = 0, Agosto = 7 (não 8)
        nomeMes: 'Agosto 2025',
        diaAtual: 25 // ADICIONADO: Dia atual para marcar no calendário
    },
    
    // Paleta de cores
    CORES: { 
        primaria: '#0e7490', 
        secundaria: '#22c55e', 
        erro: '#e53e3e', 
        neutro: '#718096', 
        fundo: '#fafbfc' 
    }
};

/**
 * Retorna a URL do CSV exportado da planilha Google Sheets
 * CORRIGIDO: Adicionado gid=0 para garantir a primeira aba
 * @returns {string} URL do CSV
 */
function getSheetCSVUrl() {
    return `https://docs.google.com/spreadsheets/d/${DASHBOARD_CONFIG.SHEET_ID}/export?format=csv&gid=0`;
}

/**
 * Normaliza texto: remove acentos e transforma em maiúsculas
 * @param {string} str - Texto a ser normalizado
 * @returns {string} Texto normalizado
 */
function normalizeString(str) {
    if (!str) return '';
    return str
        .normalize('NFD')                // Separa letras e acentos
        .replace(/[\u0300-\u036f]/g, '') // Remove os acentos
        .toUpperCase()
        .trim();                         // ADICIONADO: Remove espaços extras
}

/**
 * Busca configuração de um técnico pelo nome (aceita acentos e minúsculas)
 * MELHORADO: Agora retorna null se não encontrar e loga o problema
 * @param {string} nome - Nome do técnico
 * @returns {object|null} Configuração do técnico ou null
 */
function getTecnicoConfig(nome) {
    if (!nome) {
        console.warn('getTecnicoConfig: nome não fornecido');
        return null;
    }
    
    const normalizedInput = normalizeString(nome);
    
    for (const key in DASHBOARD_CONFIG.TECNICOS) {
        const tecnico = DASHBOARD_CONFIG.TECNICOS[key];
        if (normalizeString(tecnico.nome) === normalizedInput) {
            return tecnico;
        }
    }
    
    console.warn(`getTecnicoConfig: Técnico "${nome}" não encontrado`);
    return null;
}

/**
 * Valida se todas as configurações necessárias estão presentes
 * MELHORADO: Validações mais completas e mensagens mais claras
 * @returns {boolean} True se válido, False caso contrário
 */
function validarConfig() {
    const erros = [];
    
    // Valida SHEET_ID
    if (!DASHBOARD_CONFIG.SHEET_ID || DASHBOARD_CONFIG.SHEET_ID.trim() === '') {
        erros.push('ID da planilha não configurado');
    }
    
    // Valida EMPRESA
    if (!DASHBOARD_CONFIG.EMPRESA) {
        erros.push('Configurações da empresa ausentes');
    } else {
        if (!DASHBOARD_CONFIG.EMPRESA.nome) {
            erros.push('Nome da empresa não configurado');
        }
        if (!DASHBOARD_CONFIG.EMPRESA.totalAtivos || DASHBOARD_CONFIG.EMPRESA.totalAtivos <= 0) {
            erros.push('Total de ativos inválido ou não configurado');
        }
    }
    
    // Valida TECNICOS
    if (!DASHBOARD_CONFIG.TECNICOS || Object.keys(DASHBOARD_CONFIG.TECNICOS).length === 0) {
        erros.push('Nenhum técnico configurado');
    } else {
        // Valida cada técnico
        for (const key in DASHBOARD_CONFIG.TECNICOS) {
            const tecnico = DASHBOARD_CONFIG.TECNICOS[key];
            if (!tecnico.nome) erros.push(`Técnico ${key}: nome não configurado`);
            if (!tecnico.cargo) erros.push(`Técnico ${key}: cargo não configurado`);
            if (!tecnico.cor) erros.push(`Técnico ${key}: cor não configurada`);
            if (!tecnico.classe) erros.push(`Técnico ${key}: classe CSS não configurada`);
        }
    }
    
    // Valida METAS
    if (!DASHBOARD_CONFIG.METAS) {
        erros.push('Metas não configuradas');
    } else {
        if (!DASHBOARD_CONFIG.METAS.porDia || DASHBOARD_CONFIG.METAS.porDia <= 0) {
            erros.push('Meta diária não configurada');
        }
    }
    
    // Valida CALENDARIO
    if (!DASHBOARD_CONFIG.CALENDARIO) {
        erros.push('Calendário não configurado');
    } else {
        if (DASHBOARD_CONFIG.CALENDARIO.mes < 0 || DASHBOARD_CONFIG.CALENDARIO.mes > 11) {
            erros.push('Mês do calendário inválido (deve ser 0-11)');
        }
    }
    
    // Exibe resultados
    if (erros.length > 0) {
        console.error('❌ Erros na configuração:', erros);
        return false;
    }
    
    console.log('✅ Configuração validada com sucesso');
    return true;
}

/**
 * Formata uma data no formato DD/MM/YYYY
 * ADICIONADO: Função utilitária para formatação
 * @param {Date} data - Data a ser formatada
 * @returns {string} Data formatada
 */
function formatarData(data) {
    if (!(data instanceof Date) || isNaN(data)) {
        return 'Data inválida';
    }
    const dia = String(data.getDate()).padStart(2, '0');
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const ano = data.getFullYear();
    return `${dia}/${mes}/${ano}`;
}

/**
 * Calcula a porcentagem com uma casa decimal
 * ADICIONADO: Função utilitária para cálculos
 * @param {number} valor - Valor parcial
 * @param {number} total - Valor total
 * @returns {string} Porcentagem formatada
 */
function calcularPorcentagem(valor, total) {
    if (!total || total === 0) return '0.0';
    const resultado = ((valor / total) * 100).toFixed(1);
    return resultado;
}

/**
 * Retorna informações sobre o status de carregamento da configuração
 * ADICIONADO: Útil para debug
 * @returns {object} Status da configuração
 */
function getConfigStatus() {
    return {
        carregado: typeof DASHBOARD_CONFIG !== 'undefined',
        valido: validarConfig(),
        empresa: DASHBOARD_CONFIG.EMPRESA.nome,
        tecnicos: Object.keys(DASHBOARD_CONFIG.TECNICOS).length,
        sheetId: DASHBOARD_CONFIG.SHEET_ID ? 'Configurado' : 'Não configurado'
    };
}

// Exporta as configurações e funções para uso global
window.DASHBOARD_CONFIG = DASHBOARD_CONFIG;
window.getSheetCSVUrl = getSheetCSVUrl;
window.getTecnicoConfig = getTecnicoConfig;
window.validarConfig = validarConfig;
window.formatarData = formatarData;
window.calcularPorcentagem = calcularPorcentagem;
window.normalizeString = normalizeString;
window.getConfigStatus = getConfigStatus; // ADICIONADO

// Log de carregamento
console.log('📋 Configurações carregadas:', DASHBOARD_CONFIG.EMPRESA.nome);
console.log('👥 Técnicos configurados:', Object.keys(DASHBOARD_CONFIG.TECNICOS).map(k => DASHBOARD_CONFIG.TECNICOS[k].nome).join(', '));

// Valida automaticamente ao carregar
if (validarConfig()) {
    console.log('🎯 Sistema pronto para uso');
} else {
    console.error('⚠️ Corrija os erros de configuração antes de continuar');
}