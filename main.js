// --- VARIÁVEIS DE CONFIGURAÇÃO ---
const MIN_NOTA = 0;
const MAX_NOTA = 10;
const NOTA_APROVACAO_BIMESTRAL = 6.0;
const NOTA_APROVACAO_ANUAL = 7.0; // Média anual para aprovação

// Array para armazenar os IDs dos bimestres e facilitar a iteração
const BIMESTRES = [1, 2, 3, 4];

// --- FUNÇÕES DE LÓGICA ---

/**
 * Normaliza o valor da nota: garante que é um número e está dentro dos limites.
 * @param {string} value - O valor do campo de input.
 * @returns {number} O valor numérico da nota, ou 0 se for inválido.
 */
function normalizarNota(value) {
    let nota = parseFloat(value);
    
    if (isNaN(nota) || nota < MIN_NOTA) {
        return MIN_NOTA;
    }
    if (nota > MAX_NOTA) {
        return MAX_NOTA;
    }
    return nota;
}

/**
 * Calcula a média de um bimestre e atualiza o DOM (média, status e cor).
 * @param {number} bimestreNum - O número do bimestre (1 a 4).
 */
function calcularBimestre(bimestreNum) {
    // 1. Coletar os elementos (inputs e spans de resultado)
    const inputN1 = document.getElementById(`n1-b${bimestreNum}`);
    const inputN2 = document.getElementById(`n2-b${bimestreNum}`);
    const spanMedia = document.getElementById(`media-b${bimestreNum}`);
    const spanStatus = document.getElementById(`status-b${bimestreNum}`);
    
    // 2. Normalizar e coletar as notas
    const n1 = normalizarNota(inputN1.value);
    const n2 = normalizarNota(inputN2.value);
    
    // 3. Aplicar a normalização (caso a nota estivesse acima do max)
    inputN1.value = n1.toFixed(2);
    inputN2.value = n2.toFixed(2);

    // 4. Calcular a Média
    const media = (n1 + n2) / 2;

    // 5. Atualizar o DOM com a Média
    // toFixed(2) formata o número com duas casas decimais
    spanMedia.textContent = media.toFixed(2);

    // 6. Determinar o Status e a classe de cor
    let statusText = 'Em andamento';
    let statusClass = 'status-bimestre'; // Classe padrão (cinza)

    if (n1 > MIN_NOTA && n2 > MIN_NOTA) {
        if (media >= NOTA_APROVACAO_BIMESTRAL) {
            statusText = 'Aprovado';
            statusClass = 'aprovado'; // Verde
        } else {
            statusText = 'Reprovado';
            statusClass = 'reprovado'; // Vermelho
        }
    } else if (n1 > MIN_NOTA || n2 > MIN_NOTA) {
        statusText = 'Faltam notas';
        statusClass = 'status-bimestre';
    } else {
        statusText = 'Aguardando...';
        statusClass = 'status-bimestre';
    }

    // 7. Aplicar Status e Classe
    spanStatus.textContent = statusText;
    spanStatus.className = `status-bimestre ${statusClass}`;
    
    // 8. Chamar o cálculo anual após cada bimestre ser atualizado
    calcularMediaAnual();
}

/**
 * Calcula a Média Anual com base nas médias bimestrais.
 */
function calcularMediaAnual() {
    let somaMedias = 0;
    let bimestresCompletos = 0;
    const spanMediaAnual = document.getElementById('media-anual');
    const spanSituacaoFinal = document.getElementById('situacao-final');

    // 1. Somar as médias de todos os bimestres
    BIMESTRES.forEach(num => {
        const mediaElement = document.getElementById(`media-b${num}`);
        // Pega o valor da média calculada anteriormente (ex: "6.50")
        const mediaBimestre = parseFloat(mediaElement.textContent); 
        
        if (!isNaN(mediaBimestre) && mediaBimestre > MIN_NOTA) {
            somaMedias += mediaBimestre;
            bimestresCompletos++;
        }
    });

    // 2. Calcular a Média Anual Simples
    const mediaAnual = bimestresCompletos > 0 ? somaMedias / bimestresCompletos : 0;
    
    // 3. Atualizar o DOM da Média Anual
    spanMediaAnual.textContent = mediaAnual.toFixed(2);

    // 4. Determinar a Situação Final
    let situacaoText = 'Aguardando Bimestres...';
    let situacaoClass = 'status-final';

    // Apenas calcula a situação se todos os bimestres tiverem sido considerados
    if (bimestresCompletos === 4) {
        if (mediaAnual >= NOTA_APROVACAO_ANUAL) {
            situacaoText = 'APROVADO';
            situacaoClass = 'status-final aprovado';
        } else if (mediaAnual >= NOTA_APROVACAO_ANUAL - 1) { // Exemplo de regra para Recuperação (ajuste se necessário)
            situacaoText = 'EM RECUPERAÇÃO';
            situacaoClass = 'status-final recuperacao';
        } else {
            situacaoText = 'REPROVADO';
            situacaoClass = 'status-final reprovado';
        }
    } else if (bimestresCompletos > 0) {
        situacaoText = `Faltam ${4 - bimestresCompletos} Bimestre(s)`;
        situacaoClass = 'status-final status-bimestre';
    }

    // 5. Aplicar Situação Final e Classe
    spanSituacaoFinal.textContent = situacaoText;
    spanSituacaoFinal.className = situacaoClass;
}

// --- INICIALIZAÇÃO DA APLICAÇÃO ---

/**
 * Adiciona o Event Listener (ouvinte de evento) a todos os campos de nota.
 */
function inicializarCalculadora() {
    // Seleciona todos os inputs que possuem a classe 'nota-input'
    const inputs = document.querySelectorAll('.nota-input');
    
    // Itera sobre cada input encontrado
    inputs.forEach(input => {
        // Adiciona um ouvinte para o evento 'input' (dispara a cada tecla digitada)
        input.addEventListener('input', (event) => {
            // Extrai o número do bimestre do ID do input (ex: 'n1-b3' -> '3')
            // O regex /\d/g busca todos os dígitos e o [1] pega o segundo (o número do bimestre)
            const bimestreNum = event.target.id.match(/\d/g)[1]; 
            
            calcularBimestre(parseInt(bimestreNum));
        });
    });
    
    // Garante que o cálculo anual seja feito ao carregar a página
    calcularMediaAnual();
}

// Inicia a aplicação após o carregamento completo do DOM
document.addEventListener('DOMContentLoaded', inicializarCalculadora);
