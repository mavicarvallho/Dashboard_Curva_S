// Traduções completas
const translations = {
    pt: {
        subtitle: "Levantamento Físico de Ativos Imobilizados",
        infoTitle: "Informações e Contato",
        teamTitle: "Equipe Técnica",
        responsible: "Responsável:",
        updated: "Atualizado:",
        status: "Status:",
        statusInProgress: "Em Andamento",
        loadingTeam: "Carregando equipe...",
        totalAssets: "Total de Ativos",
        collected: "Coletados",
        pending: "Pendentes",
        progress: "Progresso",
        chartTitle: "Evolução do Levantamento",
        chartSubtitle: "Progresso acumulado por técnico - Agosto 2025",
        calendarTitle: "Cronograma de Trabalho",
        calendarMonth: "Agosto 2025",
        footer: "© 2025 SARAF Solutions - Gestão Inteligente de Ativos Empresariais"
    },
    en: {
        subtitle: "Physical Survey of Fixed Assets",
        infoTitle: "Information & Contact",
        teamTitle: "Technical Team",
        responsible: "Responsible:",
        updated: "Updated:",
        status: "Status:",
        statusInProgress: "In Progress",
        loadingTeam: "Loading team...",
        totalAssets: "Total Assets",
        collected: "Collected",
        pending: "Pending",
        progress: "Progress",
        chartTitle: "Survey Evolution",
        chartSubtitle: "Accumulated progress by technician - August 2025",
        calendarTitle: "Work Schedule",
        calendarMonth: "August 2025",
        footer: "© 2025 SARAF Solutions - Intelligent Business Asset Management"
    },
    es: {
        subtitle: "Levantamiento Físico de Activos Fijos",
        infoTitle: "Información y Contacto",
        teamTitle: "Equipo Técnico",
        responsible: "Responsable:",
        updated: "Actualizado:",
        status: "Estado:",
        statusInProgress: "En Curso",
        loadingTeam: "Cargando equipo...",
        totalAssets: "Total de Activos",
        collected: "Recolectados",
        pending: "Pendientes",
        progress: "Progreso",
        chartTitle: "Evolución del Levantamiento",
        chartSubtitle: "Progreso acumulado por técnico - Agosto 2025",
        calendarTitle: "Cronograma de Trabajo",
        calendarMonth: "Agosto 2025",
        footer: "© 2025 SARAF Solutions - Gestión Inteligente de Activos Empresariales"
    }
};

// Variável para armazenar o idioma atual
let currentLanguage = 'pt';

// Função principal para mudar o idioma
function changeLanguage(lang) {
    currentLanguage = lang;
    
    // Fecha o dropdown
    const dropdown = document.getElementById('langDropdown');
    if (dropdown) {
        dropdown.classList.remove('show');
    }
    
    // Atualiza os botões de idioma (marca o ativo)
    document.querySelectorAll('.lang-option').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-lang') === lang) {
            btn.classList.add('active');
        }
    });
    
    // Traduz todos os elementos com data-translate
    document.querySelectorAll('[data-translate]').forEach(element => {
        const key = element.getAttribute('data-translate');
        if (translations[lang] && translations[lang][key]) {
            element.textContent = translations[lang][key];
        }
    });
    
    // Atualiza o atributo lang do HTML
    const langCode = lang === 'pt' ? 'pt-BR' : lang === 'en' ? 'en-US' : 'es-ES';
    document.documentElement.setAttribute('lang', langCode);
    
    // Salva a preferência no localStorage
    try {
        localStorage.setItem('preferredLanguage', lang);
    } catch (e) {
        console.error('Erro ao salvar preferência de idioma:', e);
    }
}

// Função para alternar o dropdown
function toggleLanguageDropdown() {
    const dropdown = document.getElementById('langDropdown');
    if (dropdown) {
        dropdown.classList.toggle('show');
    }
}

// Inicialização
function initTranslations() {
    // Configura o botão do dropdown
    const dropdownBtn = document.getElementById('langDropdownBtn');
    if (dropdownBtn) {
        dropdownBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleLanguageDropdown();
        });
    }
    
    // Configura os botões de idioma
    document.querySelectorAll('.lang-option').forEach(button => {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
            const lang = this.getAttribute('data-lang');
            changeLanguage(lang);
        });
    });
    
    // Fecha dropdown ao clicar fora
    document.addEventListener('click', function(event) {
        const dropdown = document.getElementById('langDropdown');
        const langButton = document.getElementById('langDropdownBtn');
        
        if (dropdown && langButton) {
            if (!langButton.contains(event.target) && !dropdown.contains(event.target)) {
                dropdown.classList.remove('show');
            }
        }
    });
    
    // Carrega o idioma salvo ou usa português como padrão
    let savedLang = 'pt';
    try {
        savedLang = localStorage.getItem('preferredLanguage') || 'pt';
    } catch (e) {
        console.warn('Não foi possível carregar o idioma salvo');
    }
    
    changeLanguage(savedLang);
}

// Inicializa quando o DOM estiver pronto
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTranslations);
} else {
    initTranslations();
}

// Função auxiliar para obter tradução específica
function getTranslation(key, lang = currentLanguage) {
    return translations[lang]?.[key] || translations['pt'][key] || key;
}

// Exporta as funções para uso global (caso necessário)
window.changeLanguage = changeLanguage;
window.toggleLanguageDropdown = toggleLanguageDropdown;
window.getTranslation = getTranslation;