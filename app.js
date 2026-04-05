// ============== SISTEMA DE AUTENTICACAO ==============

const AUTH_KEY = 'motocash_auth';
const USERS_KEY = 'motocash_users';

let isLoginMode = true;
let currentUser = null;

// Inicializar sistema de usuarios
function initAuth() {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    if (users.length === 0) {
        // Criar usuario padrao para teste
        users.push({
            email: 'teste@teste.com',
            password: '123456',
            createdAt: new Date().toISOString()
        });
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
    
    // Verificar sessao
    const auth = JSON.parse(localStorage.getItem(AUTH_KEY));
    if (auth && auth.isLoggedIn) {
        currentUser = auth.user;
        showDashboard();
    } else {
        showLogin();
    }
}

function showLogin() {
    document.getElementById('loginContainer').classList.remove('hidden');
    document.getElementById('dashboardContainer').classList.remove('show');
    currentUser = null;
}

function showDashboard() {
    document.getElementById('loginContainer').classList.add('hidden');
    document.getElementById('dashboardContainer').classList.add('show');
    if (currentUser) {
        document.getElementById('userEmailDisplay').textContent = currentUser.email;
    }
    atualizarDashboard();
}

function toggleMode() {
    isLoginMode = !isLoginMode;
    const btnText = document.getElementById('btnLoginText');
    const toggleText = document.getElementById('toggleText');
    const toggleLink = document.getElementById('toggleLink');
    
    if (isLoginMode) {
        btnText.textContent = 'Entrar';
        toggleText.textContent = 'Nao tem conta?';
        toggleLink.textContent = 'Cadastre-se';
    } else {
        btnText.textContent = 'Cadastrar';
        toggleText.textContent = 'Ja tem conta?';
        toggleLink.textContent = 'Faca login';
    }
    hideMessage();
}

function showMessage(text, type) {
    const msgBox = document.getElementById('messageBox');
    msgBox.textContent = text;
    msgBox.className = 'message ' + type + ' show';
    setTimeout(hideMessage, 5000);
}

function hideMessage() {
    document.getElementById('messageBox').classList.remove('show');
}

// Login
function handleLoginSubmit(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value;
    
    if (isLoginMode) {
        // Fazer login
        const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            currentUser = { email: user.email };
            localStorage.setItem(AUTH_KEY, JSON.stringify({
                isLoggedIn: true,
                user: currentUser,
                loginAt: new Date().toISOString()
            }));
            showDashboard();
        } else {
            showMessage('Email ou senha incorretos', 'error');
        }
    } else {
        // Cadastrar
        if (password.length < 6) {
            showMessage('Senha deve ter no minimo 6 caracteres', 'error');
            return;
        }
        
        const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
        
        if (users.find(u => u.email === email)) {
            showMessage('Este email ja esta cadastrado', 'error');
            return;
        }
        
        users.push({
            email: email,
            password: password,
            createdAt: new Date().toISOString()
        });
        
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        showMessage('Cadastro realizado! Faca login.', 'success');
        toggleMode();
        document.getElementById('loginPassword').value = '';
    }
}

function logout() {
    localStorage.removeItem(AUTH_KEY);
    currentUser = null;
    showLogin();
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
}

// ============== SISTEMA FINANCEIRO ==============

function getUserDataKey() {
    return 'motocash_data_' + (currentUser ? currentUser.email : 'guest');
}

function getUserMetaKey() {
    return 'motocash_meta_' + (currentUser ? currentUser.email : 'guest');
}

let registros = [];
let metaMensal = 3000;

function carregarDadosUsuario() {
    registros = JSON.parse(localStorage.getItem(getUserDataKey()) || '[]');
    metaMensal = parseFloat(localStorage.getItem(getUserMetaKey())) || 3000;
}

function salvarDados() {
    localStorage.setItem(getUserDataKey(), JSON.stringify(registros));
    localStorage.setItem(getUserMetaKey(), metaMensal);
}

function formatarMoeda(valor) {
    return 'R$ ' + valor.toLocaleString('pt-BR', {minimumFractionDigits: 2});
}

function formatarData(dataStr) {
    const d = new Date(dataStr + 'T00:00:00');
    return d.getDate() + '/' + (d.getMonth() + 1);
}

function calcularPreview() {
    const ganho = parseFloat(document.getElementById('ganhoInput').value) || 0;
    const gasolina = parseFloat(document.getElementById('gasolinaInput').value) || 0;
    const refeicao = parseFloat(document.getElementById('refeicaoInput').value) || 0;
    const manutencao = parseFloat(document.getElementById('manutencaoInput').value) || 0;
    const horas = parseFloat(document.getElementById('horasInput').value) || 1;
    const corridas = parseInt(document.getElementById('corridasInput').value) || 1;
    
    const lucro = ganho - gasolina - refeicao - manutencao;
    
    document.getElementById('previewDia').classList.add('show');
    document.getElementById('previewLucro').textContent = formatarMoeda(lucro);
    document.getElementById('previewLucro').className = 'value ' + (lucro >= 100 ? 'positivo' : lucro > 0 ? '' : 'negativo');
    document.getElementById('previewHora').textContent = formatarMoeda(lucro / horas);
    document.getElementById('previewCorrida').textContent = formatarMoeda(lucro / corridas);
}

function adicionarDia() {
    const data = document.getElementById('dataInput').value;
    const ganho = parseFloat(document.getElementById('ganhoInput').value) || 0;
    const km = parseFloat(document.getElementById('kmInput').value) || 0;
    const gasolina = parseFloat(document.getElementById('gasolinaInput').value) || 0;
    const refeicao = parseFloat(document.getElementById('refeicaoInput').value) || 0;
    const manutencao = parseFloat(document.getElementById('manutencaoInput').value) || 0;
    const horas = parseFloat(document.getElementById('horasInput').value) || 0;
    const corridas = parseInt(document.getElementById('corridasInput').value) || 0;
    
    if (!data || ganho <= 0) {
        alert('Preencha a data e o ganho!');
        return;
    }
    
    registros.push({
        data, ganho, km, gasolina, refeicao, manutencao, horas, corridas,
        totalGastos: gasolina + refeicao + manutencao,
        lucro: ganho - (gasolina + refeicao + manutencao)
    });
    
    registros.sort((a, b) => new Date(a.data) - new Date(b.data));
    salvarDados();
    atualizarDashboard();
    
    document.getElementById('ganhoInput').value = '';
    document.getElementById('kmInput').value = '';
    document.getElementById('gasolinaInput').value = '';
    document.getElementById('refeicaoInput').value = '';
    document.getElementById('manutencaoInput').value = '';
    document.getElementById('horasInput').value = '';
    document.getElementById('corridasInput').value = '';
    document.getElementById('previewDia').classList.remove('show');
    
    alert('Registro salvo!');
}

function ajustarMeta() {
    const nova = prompt('Nova meta de lucro mensal (R$):', metaMensal);
    if (nova && !isNaN(nova)) {
        metaMensal = parseFloat(nova);
        salvarDados();
        atualizarDashboard();
    }
}

function atualizarDashboard() {
    carregarDadosUsuario();
    
    const mesAtual = new Date().getMonth();
    const anoAtual = new Date().getFullYear();
    
    const registrosMes = registros.filter(r => {
        const d = new Date(r.data);
        return d.getMonth() === mesAtual && d.getFullYear() === anoAtual;
    });
    
    const totalGanho = registrosMes.reduce((s, r) => s + r.ganho, 0);
    const totalGastos = registrosMes.reduce((s, r) => s + r.totalGastos, 0);
    const lucroTotal = totalGanho - totalGastos;
    const totalCorridas = registrosMes.reduce((s, r) => s + r.corridas, 0);
    const totalHoras = registrosMes.reduce((s, r) => s + r.horas, 0);
    const totalKm = registrosMes.reduce((s, r) => s + r.km, 0);
    
    document.getElementById('lucroMes').textContent = formatarMoeda(lucroTotal);
    document.getElementById('lucroMes').className = 'valor ' + (lucroTotal >= 0 ? 'positivo' : 'negativo');
    
    document.getElementById('ganhoBruto').textContent = formatarMoeda(totalGanho);
    document.getElementById('totalCorridas').textContent = totalCorridas + ' corridas';
    
    document.getElementById('totalGastos').textContent = formatarMoeda(totalGastos);
    document.getElementById('pctGastos').textContent = totalGanho > 0 
        ? ((totalGastos/totalGanho)*100).toFixed(0) + '%' 
        : '0%';
    
    document.getElementById('mediaHora').textContent = formatarMoeda(totalHoras > 0 ? lucroTotal/totalHoras : 0);
    document.getElementById('totalHoras').textContent = totalHoras.toFixed(1) + 'h';
    
    const pctMeta = Math.min(100, (lucroTotal / metaMensal * 100));
    document.getElementById('metaValor').textContent = 'Meta: ' + formatarMoeda(metaMensal);
    document.getElementById('barraMeta').style.width = pctMeta + '%';
    document.getElementById('barraMeta').textContent = pctMeta.toFixed(0) + '%';
    
    const hoje = new Date();
    const ultimoDia = new Date(anoAtual, mesAtual + 1, 0).getDate();
    const diasRestantes = ultimoDia - hoje.getDate() + 1;
    const falta = Math.max(0, metaMensal - lucroTotal);
    document.getElementById('porDia').textContent = 'Falta: ' + formatarMoeda(falta / Math.max(1, diasRestantes)) + '/dia';
    
    document.getElementById('rendimentoKm').textContent = totalKm > 0 
        ? 'R$ ' + (totalGanho/totalKm).toFixed(2) 
        : 'R$ 0';
    
    const totalGasolina = registrosMes.reduce((s, r) => s + r.gasolina, 0);
    document.getElementById('consumoKm').textContent = totalGasolina > 0 
        ? (totalKm / (totalGasolina/6)).toFixed(1)
        : '0';
    
    document.getElementById('kmPorCorrida').textContent = totalCorridas > 0 
        ? (totalKm/totalCorridas).toFixed(1)
        : '0';
    
    document.getElementById('eficiencia').textContent = totalGanho > 0 
        ? ((lucroTotal/totalGanho)*100).toFixed(0) + '%'
        : '0%';
    
    atualizarGraficos();
    atualizarHistorico();
}

function atualizarGraficos() {
    const ultimos5 = registros.slice(-5);
    const maxLucro = Math.max(...ultimos5.map(r => r.lucro), 100);
    
    let htmlBarras = '';
    ultimos5.forEach(r => {
        const pct = (r.lucro / maxLucro) * 100;
        const cor = r.lucro >= 100 ? 'lucro' : r.lucro > 0 ? 'ganho' : 'gasto';
        htmlBarras += `
            <div class="barra-item">
                <div class="barra-label">${formatarData(r.data)}</div>
                <div class="barra-container">
                    <div class="barra-fill ${cor}" style="width: ${Math.max(5, pct)}%">
                        ${r.lucro >= 50 ? 'R$' + r.lucro.toFixed(0) : ''}
                    </div>
                </div>
                <div class="barra-valor">${formatarMoeda(r.lucro)}</div>
            </div>
        `;
    });
    document.getElementById('graficoBarras').innerHTML = htmlBarras;
}

function atualizarHistorico() {
    const lista = document.getElementById('listaHistorico');
    lista.innerHTML = '';
    
    [...registros].reverse().slice(0, 5).forEach(r => {
        const status = r.lucro >= 150 ? 'bom' : r.lucro >= 80 ? 'medio' : 'ruim';
        const statusText = r.lucro >= 150 ? 'Otimo' : r.lucro >= 80 ? 'Bom' : 'Fraco';
        
        lista.innerHTML += `
            <div class="historico-item">
                <div>
                    <div class="historico-data">${formatarData(r.data)}</div>
                </div>
                <div class="historico-info">
                    <div class="historico-lucro ${r.lucro >= 0 ? 'positivo' : 'negativo'}">
                        ${formatarMoeda(r.lucro)}
                        <span class="badge ${status}">${statusText}</span>
                    </div>
                    <div class="historico-detalhe">
                        ${r.corridas} entregas | ${r.horas}h | ${formatarMoeda(r.horas > 0 ? r.lucro/r.horas : 0)}/h
                    </div>
                </div>
            </div>
        `;
    });
}

function gerarDadosFake() {
    const hoje = new Date();
    
    for (let i = 10; i >= 0; i--) {
        const data = new Date(hoje);
        data.setDate(data.getDate() - i);
        
        const diaSemana = data.getDay();
        const ehFimSemana = diaSemana === 0 || diaSemana === 6;
        
        const ganho = ehFimSemana ? 180 + Math.random() * 100 : 120 + Math.random() * 80;
        const km = ehFimSemana ? 100 + Math.random() * 40 : 70 + Math.random() * 30;
        const gasolina = km / 12 * 6;
        const refeicao = 20 + Math.random() * 15;
        const horas = ehFimSemana ? 10 : 8;
        const corridas = ehFimSemana ? 18 + Math.floor(Math.random() * 8) : 12 + Math.floor(Math.random() * 6);
        
        registros.push({
            data: data.toISOString().split('T')[0],
            ganho: parseFloat(ganho.toFixed(2)),
            km: parseFloat(km.toFixed(1)),
            gasolina: parseFloat(gasolina.toFixed(2)),
            refeicao: parseFloat(refeicao.toFixed(2)),
            manutencao: i % 10 === 0 ? 50 : 0,
            horas: horas,
            corridas: corridas,
            totalGastos: parseFloat((gasolina + refeicao + (i % 10 === 0 ? 50 : 0)).toFixed(2)),
            lucro: parseFloat((ganho - gasolina - refeicao - (i % 10 === 0 ? 50 : 0)).toFixed(2))
        });
    }
    
    salvarDados();
    atualizarDashboard();
}

function limparTudo() {
    if (confirm('Apagar TODOS os registros?')) {
        registros = [];
        salvarDados();
        atualizarDashboard();
    }
}

function exportarCSV() {
    let csv = 'Data,Ganho,Gasolina,Refeicao,Manutencao,TotalGastos,Lucro,Horas,Corridas,KM\n';
    registros.forEach(r => {
        csv += `${r.data},${r.ganho},${r.gasolina},${r.refeicao},${r.manutencao},${r.totalGastos},${r.lucro},${r.horas},${r.corridas},${r.km}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'motocash.csv';
    a.click();
}

// Event listeners
document.getElementById('loginForm').addEventListener('submit', handleLoginSubmit);

['ganhoInput', 'gasolinaInput', 'refeicaoInput', 'manutencaoInput', 'horasInput', 'corridasInput'].forEach(id => {
    document.getElementById(id).addEventListener('input', calcularPreview);
});

document.getElementById('dataInput').valueAsDate = new Date();

// Inicializar
initAuth();