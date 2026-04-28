const formatadorMoeda = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
});

const formatadorPercentual = new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
});

function formatarMoeda(valor) {
    return formatadorMoeda.format(valor);
}

function calcularPrice(valorFinanciado, jurosMensal, numParcelas, seguroMensal) {
    const parcelas = [];
    let saldo = valorFinanciado;

    const fator = Math.pow(1 + jurosMensal, numParcelas);
    const parcelaBase = jurosMensal === 0
        ? valorFinanciado / numParcelas
        : valorFinanciado * (jurosMensal * fator) / (fator - 1);

    let totalJuros = 0;
    let totalPago = 0;

    for (let mes = 1; mes <= numParcelas; mes++) {
        const juros = saldo * jurosMensal;
        const amortizacao = parcelaBase - juros;
        saldo -= amortizacao;

        if (mes === numParcelas) {
            saldo = 0;
        }

        const parcelaTotal = parcelaBase + seguroMensal;
        totalJuros += juros;
        totalPago += parcelaTotal;

        parcelas.push({
            mes,
            parcela: parcelaTotal,
            juros,
            amortizacao,
            saldo: Math.max(saldo, 0),
        });
    }

    return {
        parcelas,
        primeiraParcela: parcelas[0].parcela,
        ultimaParcela: parcelas[parcelas.length - 1].parcela,
        totalJuros,
        totalPago,
    };
}

function calcularSac(valorFinanciado, jurosMensal, numParcelas, seguroMensal) {
    const parcelas = [];
    const amortizacao = valorFinanciado / numParcelas;
    let saldo = valorFinanciado;

    let totalJuros = 0;
    let totalPago = 0;

    for (let mes = 1; mes <= numParcelas; mes++) {
        const juros = saldo * jurosMensal;
        const parcelaBase = amortizacao + juros;
        saldo -= amortizacao;

        if (mes === numParcelas) {
            saldo = 0;
        }

        const parcelaTotal = parcelaBase + seguroMensal;
        totalJuros += juros;
        totalPago += parcelaTotal;

        parcelas.push({
            mes,
            parcela: parcelaTotal,
            juros,
            amortizacao,
            saldo: Math.max(saldo, 0),
        });
    }

    return {
        parcelas,
        primeiraParcela: parcelas[0].parcela,
        ultimaParcela: parcelas[parcelas.length - 1].parcela,
        totalJuros,
        totalPago,
    };
}

function preencherTabela(tbodySelector, parcelas) {
    const tbody = document.querySelector(tbodySelector);
    tbody.innerHTML = '';

    const fragment = document.createDocumentFragment();
    for (const item of parcelas) {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.mes}</td>
            <td>${formatarMoeda(item.parcela)}</td>
            <td>${formatarMoeda(item.juros)}</td>
            <td>${formatarMoeda(item.amortizacao)}</td>
            <td>${formatarMoeda(item.saldo)}</td>
        `;
        fragment.appendChild(tr);
    }
    tbody.appendChild(fragment);
}

function renderizarResumoSistema(containerId, resultado) {
    const container = document.getElementById(containerId);
    container.innerHTML = `
        <div class="resumo-item">
            <div class="label">Primeira parcela</div>
            <div class="valor">${formatarMoeda(resultado.primeiraParcela)}</div>
        </div>
        <div class="resumo-item">
            <div class="label">Última parcela</div>
            <div class="valor">${formatarMoeda(resultado.ultimaParcela)}</div>
        </div>
        <div class="resumo-item">
            <div class="label">Total de juros</div>
            <div class="valor">${formatarMoeda(resultado.totalJuros)}</div>
        </div>
        <div class="resumo-item">
            <div class="label">Total pago</div>
            <div class="valor">${formatarMoeda(resultado.totalPago)}</div>
        </div>
    `;
}

function renderizarComparativo(price, sac, valorFinanciado) {
    const grid = document.getElementById('comparativo-grid');
    grid.innerHTML = `
        <div class="comparativo-item">
            <h3>Valor financiado</h3>
            <div class="valores">
                <div class="valor-linha">
                    <span class="label">Total</span>
                    <span class="valor">${formatarMoeda(valorFinanciado)}</span>
                </div>
            </div>
        </div>
        <div class="comparativo-item">
            <h3>Primeira parcela</h3>
            <div class="valores">
                <div class="valor-linha">
                    <span class="label">PRICE</span>
                    <span class="valor">${formatarMoeda(price.primeiraParcela)}</span>
                </div>
                <div class="valor-linha">
                    <span class="label">SAC</span>
                    <span class="valor">${formatarMoeda(sac.primeiraParcela)}</span>
                </div>
            </div>
        </div>
        <div class="comparativo-item">
            <h3>Última parcela</h3>
            <div class="valores">
                <div class="valor-linha">
                    <span class="label">PRICE</span>
                    <span class="valor">${formatarMoeda(price.ultimaParcela)}</span>
                </div>
                <div class="valor-linha">
                    <span class="label">SAC</span>
                    <span class="valor">${formatarMoeda(sac.ultimaParcela)}</span>
                </div>
            </div>
        </div>
        <div class="comparativo-item">
            <h3>Total de juros</h3>
            <div class="valores">
                <div class="valor-linha">
                    <span class="label">PRICE</span>
                    <span class="valor">${formatarMoeda(price.totalJuros)}</span>
                </div>
                <div class="valor-linha">
                    <span class="label">SAC</span>
                    <span class="valor">${formatarMoeda(sac.totalJuros)}</span>
                </div>
            </div>
        </div>
        <div class="comparativo-item">
            <h3>Total pago</h3>
            <div class="valores">
                <div class="valor-linha">
                    <span class="label">PRICE</span>
                    <span class="valor">${formatarMoeda(price.totalPago)}</span>
                </div>
                <div class="valor-linha">
                    <span class="label">SAC</span>
                    <span class="valor">${formatarMoeda(sac.totalPago)}</span>
                </div>
            </div>
        </div>
    `;
}

function atualizarHints() {
    const valorImovel = parseFloat(document.getElementById('valor-imovel').value) || 0;
    const valorEntrada = parseFloat(document.getElementById('valor-entrada').value) || 0;
    const jurosAnual = parseFloat(document.getElementById('juros-anual').value) || 0;
    const prazoAnos = parseInt(document.getElementById('prazo-anos').value, 10) || 0;

    const hintEntrada = document.getElementById('entrada-percentual');
    if (valorImovel > 0) {
        const pct = (valorEntrada / valorImovel) * 100;
        hintEntrada.textContent = `${pct.toFixed(1)}% do valor do imóvel`;
    } else {
        hintEntrada.textContent = '';
    }

    const hintJuros = document.getElementById('juros-mensal-info');
    const jurosMensal = Math.pow(1 + jurosAnual / 100, 1 / 12) - 1;
    hintJuros.textContent = `Equivale a ${formatadorPercentual.format(jurosMensal)} ao mês`;

    const hintPrazo = document.getElementById('prazo-meses-info');
    hintPrazo.textContent = `${prazoAnos * 12} meses`;
}

function validarEntrada(valorImovel, valorEntrada, jurosAnual, prazoAnos) {
    if (valorImovel <= 0) {
        return 'O valor do imóvel deve ser maior que zero.';
    }
    if (valorEntrada < 0) {
        return 'O valor de entrada não pode ser negativo.';
    }
    if (valorEntrada >= valorImovel) {
        return 'O valor de entrada deve ser menor que o valor do imóvel.';
    }
    if (jurosAnual < 0) {
        return 'A taxa de juros não pode ser negativa.';
    }
    if (prazoAnos <= 0) {
        return 'O prazo deve ser maior que zero.';
    }
    return null;
}

function calcular(event) {
    event.preventDefault();

    const valorImovel = parseFloat(document.getElementById('valor-imovel').value);
    const valorEntrada = parseFloat(document.getElementById('valor-entrada').value);
    const jurosAnual = parseFloat(document.getElementById('juros-anual').value);
    const prazoAnos = parseInt(document.getElementById('prazo-anos').value, 10);
    const sistema = document.getElementById('sistema').value;
    const seguroMensal = parseFloat(document.getElementById('seguro-mensal').value) || 0;

    const erro = validarEntrada(valorImovel, valorEntrada, jurosAnual, prazoAnos);
    if (erro) {
        alert(erro);
        return;
    }

    const valorFinanciado = valorImovel - valorEntrada;
    const numParcelas = prazoAnos * 12;
    const jurosMensal = Math.pow(1 + jurosAnual / 100, 1 / 12) - 1;

    const resultadoEl = document.getElementById('resultado');
    const comparativoEl = document.getElementById('resumo-comparativo');
    const priceEl = document.getElementById('resultado-price');
    const sacEl = document.getElementById('resultado-sac');

    resultadoEl.classList.remove('oculto');
    comparativoEl.classList.add('oculto');
    priceEl.classList.add('oculto');
    sacEl.classList.add('oculto');

    let resultadoPrice = null;
    let resultadoSac = null;

    if (sistema === 'price' || sistema === 'ambos') {
        resultadoPrice = calcularPrice(valorFinanciado, jurosMensal, numParcelas, seguroMensal);
        renderizarResumoSistema('resumo-price', resultadoPrice);
        preencherTabela('#tabela-price tbody', resultadoPrice.parcelas);
        priceEl.classList.remove('oculto');
    }

    if (sistema === 'sac' || sistema === 'ambos') {
        resultadoSac = calcularSac(valorFinanciado, jurosMensal, numParcelas, seguroMensal);
        renderizarResumoSistema('resumo-sac', resultadoSac);
        preencherTabela('#tabela-sac tbody', resultadoSac.parcelas);
        sacEl.classList.remove('oculto');
    }

    if (sistema === 'ambos' && resultadoPrice && resultadoSac) {
        renderizarComparativo(resultadoPrice, resultadoSac, valorFinanciado);
        comparativoEl.classList.remove('oculto');
    }

    resultadoEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function inicializar() {
    const form = document.getElementById('financiamento-form');
    form.addEventListener('submit', calcular);

    form.addEventListener('reset', () => {
        document.getElementById('resultado').classList.add('oculto');
        setTimeout(atualizarHints, 0);
    });

    ['valor-imovel', 'valor-entrada', 'juros-anual', 'prazo-anos'].forEach(id => {
        document.getElementById(id).addEventListener('input', atualizarHints);
    });

    atualizarHints();
}

document.addEventListener('DOMContentLoaded', inicializar);
