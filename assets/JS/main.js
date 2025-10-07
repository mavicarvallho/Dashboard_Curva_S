/**
 * DASHBOARD SARAF - Script Principal com DEBUG
 * Versão com logs detalhados para identificar problemas
 */

// Flag de debug
const DEBUG = true;

function log(mensagem, tipo = 'info') {
    if (!DEBUG) return;
    const emoji = {
        'info': 'ℹ️',
        'success': '✅',
        'error': '❌',
        'warning': '⚠️'
    };
    console.log(`${emoji[tipo]} ${mensagem}`);
}

document.addEventListener("DOMContentLoaded", () => {
    log('DOM carregado, iniciando dashboard...', 'info');
    
    // Verifica se as configurações existem
    if (typeof DASHBOARD_CONFIG === 'undefined') {
        log('DASHBOARD_CONFIG não encontrado! Verifique se config.js foi carregado.', 'error');
        mostrarErro('Arquivo de configuração não carregado');
        return;
    }
    
    log('Configurações encontradas', 'success');
    
    // Valida configurações
    if (!validarConfig()) {
        log('Validação de configurações falhou', 'error');
        mostrarErro('Erro nas configurações do dashboard. Verifique o console.');
        return;
    }
    
    log('Configurações validadas com sucesso', 'success');
    
    // Inicializa o dashboard
    try {
        inicializarDashboard();
    } catch (error) {
        log(`Erro durante inicialização: ${error.message}`, 'error');
        console.error(error);
        mostrarErro('Erro ao inicializar dashboard: ' + error.message);
    }
});

/**
 * Função principal de inicialização
 */
function inicializarDashboard() {
    log('Iniciando dashboard...', 'info');
    
    try {
        // Passo 1: Atualiza informações do header
        log('Atualizando header...', 'info');
        atualizarHeader();
        log('Header atualizado', 'success');
        
        // Passo 2: Carrega e processa dados
        log('Carregando dados...', 'info');
        carregarDados();
        log('Dados carregados', 'success');
        
        // Passo 3: Renderiza calendário
        log('Renderizando calendário...', 'info');
        renderizarCalendario();
        log('Calendário renderizado', 'success');
        
        // Passo 4: Configura auto-refresh se habilitado
        if (DASHBOARD_CONFIG.REFRESH.autoRefresh) {
            log('Configurando auto-refresh...', 'info');
            configurarAutoRefresh();
        }
        
        log('Dashboard inicializado com sucesso!', 'success');
    } catch (error) {
        log(`Erro durante inicialização: ${error.message}`, 'error');
        throw error;
    }
}

/**
 * Atualiza informações do cabeçalho
 */
function atualizarHeader() {
    const dataAtual = new Date();
    const elementoData = document.getElementById('lastUpdate');
    
    if (!elementoData) {
        log('Elemento lastUpdate não encontrado', 'warning');
        return;
    }
    
    const dataFormatada = formatarData(dataAtual) + ' ' + 
        dataAtual.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    
    elementoData.textContent = dataFormatada;
    log(`Data atualizada: ${dataFormatada}`, 'info');
}

/**
 * Carrega dados da planilha (simulado para exemplo)
 */
function carregarDados() {
    log('Carregando dados simulados...', 'info');
    
    // DADOS SIMULADOS - Substituir por fetch real da planilha
    const dados = {
        oscar: [38, 18, 27, 37, 13, 0, 0, 28, 55, 11, 14, 40, 0, 0, 0, 99, 0, 30, 0, 0, 0, 0],
        jessica: [0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 10, 37, 0, 0, 41, 42, 7, 8, 1, 0, 0, 0],
        datas: ['04/08', '05/08', '06/08', '07/08', '08/08', '09/08', '10/08', 
                '11/08', '12/08', '13/08', '14/08', '15/08', '16/08', '17/08',
                '18/08', '19/08', '20/08', '21/08', '22/08', '23/08', '24/08', '25/08']
    };
    
    log(`Dados carregados: Oscar=${dados.oscar.length} dias, Jessica=${dados.jessica.length} dias`, 'info');
    
    processarDados(dados);
}

/**
 * Processa dados e atualiza dashboard
 */
function processarDados(dados) {
    log('Processando dados...', 'info');
    
    const totalAtivos = DASHBOARD_CONFIG.EMPRESA.totalAtivos;
    
    // Calcula totais
    const totalOscar = dados.oscar.reduce((a, b) => a + b, 0);
    const totalJessica = dados.jessica.reduce((a, b) => a + b, 0);
    const totalColetado = totalOscar + totalJessica;
    const totalPendente = totalAtivos - totalColetado;
    const progresso = calcularPorcentagem(totalColetado, totalAtivos);
    
    log(`Totais calculados: Oscar=${totalOscar}, Jessica=${totalJessica}, Total=${totalColetado}`, 'info');
    
    // Atualiza estatísticas
    log('Atualizando estatísticas...', 'info');
    atualizarEstatisticas({
        total: totalAtivos,
        coletados: totalColetado,
        pendentes: totalPendente,
        progresso: progresso
    });
    
    // Renderiza equipe
    log('Renderizando equipe...', 'info');
    renderizarEquipe([
        { ...DASHBOARD_CONFIG.TECNICOS.OSCAR, total: totalOscar, porcentagem: calcularPorcentagem(totalOscar, totalColetado) },
        { ...DASHBOARD_CONFIG.TECNICOS.JESSICA, total: totalJessica, porcentagem: calcularPorcentagem(totalJessica, totalColetado) }
    ]);
    
    // Renderiza gráficos
    log('Renderizando gráficos...', 'info');
    renderizarGraficos(dados, totalOscar, totalJessica);
    
    log('Processamento concluído', 'success');
}

/**
 * Atualiza cards de estatísticas
 */
function atualizarEstatisticas(stats) {
    log('Atualizando cards de estatísticas...', 'info');
    
    const elementos = {
        totalAtivos: document.getElementById('totalAtivos'),
        coletados: document.getElementById('coletados'),
        pendentes: document.getElementById('pendentes'),
        progresso: document.getElementById('progresso')
    };
    
    // Verifica se todos os elementos existem
    for (const [nome, elemento] of Object.entries(elementos)) {
        if (!elemento) {
            log(`Elemento ${nome} não encontrado!`, 'error');
            return;
        }
    }
    
    // Atualiza números
    elementos.totalAtivos.textContent = stats.total.toLocaleString('pt-BR');
    elementos.coletados.textContent = stats.coletados.toLocaleString('pt-BR');
    elementos.pendentes.textContent = stats.pendentes.toLocaleString('pt-BR');
    elementos.progresso.textContent = stats.progresso + '%';
    
    log('Cards atualizados', 'success');
    
    // Atualiza barras de progresso com animação
    setTimeout(() => {
        const progressBars = {
            coletadosProgress: document.getElementById('coletadosProgress'),
            pendentesProgress: document.getElementById('pendentesProgress'),
            progressoProgress: document.getElementById('progressoProgress')
        };
        
        if (progressBars.coletadosProgress) {
            progressBars.coletadosProgress.style.width = calcularPorcentagem(stats.coletados, stats.total) + '%';
        }
        if (progressBars.pendentesProgress) {
            progressBars.pendentesProgress.style.width = calcularPorcentagem(stats.pendentes, stats.total) + '%';
        }
        if (progressBars.progressoProgress) {
            progressBars.progressoProgress.style.width = stats.progresso + '%';
        }
        
        log('Barras de progresso animadas', 'success');
    }, 300);
}

/**
 * Renderiza cards da equipe
 */
function renderizarEquipe(membros) {
    log('Renderizando equipe...', 'info');
    
    const container = document.getElementById('teamMembers');
    if (!container) {
        log('Container teamMembers não encontrado!', 'error');
        return;
    }
    
    container.innerHTML = '';
    
    membros.forEach(membro => {
        const div = document.createElement('div');
        div.className = 'team-member';
        div.innerHTML = `
            <div class="member-avatar ${membro.classe}">${membro.avatar}</div>
            <div class="member-info">
                <div class="member-name">${membro.nome}</div>
                <div class="member-role">${membro.cargo}</div>
            </div>
            <div class="member-stats">
                <div class="member-count">${membro.total}</div>
                <div class="member-rate">${membro.porcentagem}%</div>
            </div>
        `;
        container.appendChild(div);
        log(`Membro adicionado: ${membro.nome}`, 'info');
    });
    
    log('Equipe renderizada', 'success');
}

/**
 * Renderiza gráficos com Chart.js
 */
function renderizarGraficos(dados, totalOscar, totalJessica) {
    log('Renderizando gráficos...', 'info');
    
    // Verifica se Chart.js está carregado
    if (typeof Chart === 'undefined') {
        log('Chart.js não está carregado!', 'error');
        mostrarErro('Biblioteca de gráficos não carregada');
        return;
    }
    
    // Gráfico de linha - Evolução temporal
    try {
        log('Renderizando gráfico de linha...', 'info');
        renderizarGraficoLinha(dados);
        log('Gráfico de linha renderizado', 'success');
    } catch (error) {
        log(`Erro ao renderizar gráfico de linha: ${error.message}`, 'error');
    }
    
    // Gráfico de barras - Performance individual
    try {
        log('Renderizando gráfico de barras...', 'info');
        renderizarGraficoBarras([
            { nome: 'Oscar', total: totalOscar, cor: DASHBOARD_CONFIG.CORES.secundaria },
            { nome: 'Jéssica', total: totalJessica, cor: DASHBOARD_CONFIG.CORES.primaria }
        ]);
        log('Gráfico de barras renderizado', 'success');
    } catch (error) {
        log(`Erro ao renderizar gráfico de barras: ${error.message}`, 'error');
    }
}

/**
 * Renderiza gráfico de linha
 */
function renderizarGraficoLinha(dados) {
    const ctx = document.getElementById('lineChart');
    if (!ctx) {
        log('Canvas lineChart não encontrado!', 'error');
        return;
    }
    
    // Calcula dados acumulados
    const oscarAcum = calcularAcumulado(dados.oscar);
    const jessicaAcum = calcularAcumulado(dados.jessica);
    const totalAcum = oscarAcum.map((v, i) => v + jessicaAcum[i]);
    const metaAcum = dados.oscar.map((_, i) => (i + 1) * DASHBOARD_CONFIG.METAS.porDia);
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: dados.datas,
            datasets: [
                {
                    label: 'Total Coletado (Acumulado)',
                    data: totalAcum,
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 2
                },
                {
                    label: 'Oscar',
                    data: oscarAcum,
                    borderColor: DASHBOARD_CONFIG.CORES.secundaria,
                    backgroundColor: 'transparent',
                    tension: 0.4,
                    borderWidth: 2
                },
                {
                    label: 'Jéssica',
                    data: jessicaAcum,
                    borderColor: DASHBOARD_CONFIG.CORES.primaria,
                    backgroundColor: 'transparent',
                    tension: 0.4,
                    borderWidth: 2
                },
                {
                    label: 'Meta Acumulada',
                    data: metaAcum,
                    borderColor: '#f39c12',
                    backgroundColor: 'transparent',
                    borderDash: [5, 5],
                    tension: 0.2,
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: { usePointStyle: true, padding: 15 }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { maxTicksLimit: 12 }
                },
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(0,0,0,0.05)' }
                }
            }
        }
    });
}

/**
 * Renderiza gráfico de barras
 */
function renderizarGraficoBarras(tecnicos) {
    const ctx = document.getElementById('barChart');
    if (!ctx) {
        log('Canvas barChart não encontrado!', 'error');
        return;
    }
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: tecnicos.map(t => t.nome),
            datasets: [{
                label: 'Total Coletado',
                data: tecnicos.map(t => t.total),
                backgroundColor: tecnicos.map(t => t.cor),
                borderRadius: 6,
                barThickness: 60
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: { grid: { display: false } },
                y: { 
                    beginAtZero: true,
                    grid: { color: 'rgba(0,0,0,0.05)' }
                }
            }
        }
    });
}

/**
 * Renderiza calendário de trabalho
 */
function renderizarCalendario() {
    log('Renderizando calendário...', 'info');
    
    const container = document.getElementById('calendarGrid');
    if (!container) {
        log('Container calendarGrid não encontrado!', 'error');
        return;
    }
    
    const config = DASHBOARD_CONFIG.CALENDARIO;
    const primeiroDia = new Date(config.ano, config.mes, 1).getDay();
    const diasNoMes = new Date(config.ano, config.mes + 1, 0).getDate();
    
    log(`Calendário: ${config.nomeMes}, primeiro dia: ${primeiroDia}, total dias: ${diasNoMes}`, 'info');
    
    container.innerHTML = '';
    
    // Headers dos dias da semana
    const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    diasSemana.forEach(dia => {
        const div = document.createElement('div');
        div.className = 'calendar-day header';
        div.textContent = dia;
        container.appendChild(div);
    });
    
    // Dias vazios antes do primeiro dia
    for (let i = 0; i < primeiroDia; i++) {
        const div = document.createElement('div');
        div.className = 'calendar-day';
        container.appendChild(div);
    }
    
    // Dias do mês
    for (let dia = 1; dia <= diasNoMes; dia++) {
        const div = document.createElement('div');
        const diaSemana = new Date(config.ano, config.mes, dia).getDay();
        
        div.className = 'calendar-day';
        div.textContent = dia;
        
        // Marca dia atual
        if (dia === config.diaAtual) {
            div.classList.add('today');
        }
        // Marca finais de semana
        else if (diaSemana === 0 || diaSemana === 6) {
            div.classList.add('weekend');
        }
        // Marca dias úteis
        else {
            div.classList.add('work-day');
        }
        
        container.appendChild(div);
    }
    
    log('Calendário renderizado', 'success');
}

/**
 * Calcula valores acumulados de um array
 */
function calcularAcumulado(array) {
    const acumulado = [];
    let soma = 0;
    array.forEach(valor => {
        soma += valor;
        acumulado.push(soma);
    });
    return acumulado;
}

/**
 * Configura atualização automática
 */
function configurarAutoRefresh() {
    const intervalo = DASHBOARD_CONFIG.REFRESH.intervaloMinutos * 60 * 1000;
    setInterval(() => {
        log('Atualizando dados automaticamente...', 'info');
        atualizarHeader();
        carregarDados();
    }, intervalo);
    log(`Auto-refresh configurado: ${DASHBOARD_CONFIG.REFRESH.intervaloMinutos} minutos`, 'success');
}

/**
 * Mostra mensagem de erro na interface
 */
function mostrarErro(mensagem) {
    log(`Mostrando erro: ${mensagem}`, 'error');
    
    const container = document.querySelector('.main-content');
    if (container) {
        container.innerHTML = `
            <div style="text-align: center; padding: 60px 20px; color: #e53e3e;">
                <div style="font-size: 48px; margin-bottom: 20px;">⚠️</div>
                <div style="font-size: 18px; font-weight: 500;">${mensagem}</div>
                <div style="font-size: 14px; color: #718096; margin-top: 10px;">
                    Verifique as configurações e tente novamente
                </div>
                <div style="margin-top: 20px;">
                    <button onclick="location.reload()" style="padding: 10px 20px; background: #0e7490; color: white; border: none; border-radius: 6px; cursor: pointer;">
                        Recarregar Página
                    </button>
                </div>
            </div>
        `;
    }
}