const MONTHS = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const CATS = {
  corrida_uber:'Uber', corrida_99:'99', corrida_outro:'Outro app',
  bonus:'Bônus', combustivel:'Combustível', manutencao:'Manutenção',
  alimentacao:'Alimentação', lavagem:'Lavagem', multa:'Multa/Taxa', outro_gasto:'Outro gasto'
};
const ICONS = {
  corrida_uber:'🚗', corrida_99:'🟡', corrida_outro:'🚕', bonus:'⭐',
  combustivel:'⛽', manutencao:'🔧', alimentacao:'🍔', lavagem:'🫧', multa:'⚠️', outro_gasto:'💸'
};

let entries = [];
try { entries = JSON.parse(localStorage.getItem('motocontrole_entries') || '[]'); } catch(e) {}

let currentType = 'income';
let now = new Date();
let histYear = now.getFullYear(), histMonth = now.getMonth();
let repYear = now.getFullYear(), repMonth = now.getMonth();

function fmt(v) { return 'R$ ' + v.toFixed(2).replace('.',','); }
function fmtShort(v) { return 'R$\u00a0' + v.toFixed(0); }

function save() {
  try { localStorage.setItem('motocontrole_entries', JSON.stringify(entries)); } catch(e) {}
}

function setType(t) {
  currentType = t;
  const cat = document.getElementById('category');
  const badge = document.getElementById('type-badge');
  const btn = document.getElementById('add-btn');
  const bi = document.getElementById('btn-income');
  const be = document.getElementById('btn-expense');
  if (t === 'income') {
    cat.innerHTML = '<option value="corrida_uber">Corrida — Uber</option><option value="corrida_99">Corrida — 99</option><option value="corrida_outro">Corrida — Outro app</option><option value="bonus">Bônus / Incentivo</option>';
    badge.className = 'badge income'; badge.textContent = 'GANHO / CORRIDA';
    btn.className = 'btn-submit income'; btn.textContent = 'Registrar Ganho';
    bi.classList.remove('inactive'); be.classList.add('inactive');
  } else {
    cat.innerHTML = '<option value="combustivel">Combustível</option><option value="manutencao">Manutenção</option><option value="alimentacao">Alimentação / Refeição</option><option value="lavagem">Lavagem / Higiene</option><option value="multa">Multa / Taxa</option><option value="outro_gasto">Outro gasto</option>';
    badge.className = 'badge expense'; badge.textContent = 'GASTO / DESPESA';
    btn.className = 'btn-submit expense'; btn.textContent = 'Registrar Gasto';
    be.classList.remove('inactive'); bi.classList.add('inactive');
  }
}

function addEntry() {
  const amount = parseFloat(document.getElementById('amount').value);
  const date = document.getElementById('entry-date').value;
  const cat = document.getElementById('category').value;
  const note = document.getElementById('note').value.trim();
  const msg = document.getElementById('msg');
  if (!amount || amount <= 0) { msg.style.color='#dc2626'; msg.textContent='Informe um valor válido.'; return; }
  if (!date) { msg.style.color='#dc2626'; msg.textContent='Selecione a data.'; return; }
  entries.push({ id: Date.now(), type: currentType, category: cat, amount, date, note });
  save(); updateAll();
  document.getElementById('amount').value = '';
  document.getElementById('note').value = '';
  msg.style.color = currentType === 'income' ? '#16a34a' : '#dc2626';
  msg.textContent = currentType === 'income' ? '✓ Ganho registrado!' : '✓ Gasto registrado!';
  setTimeout(() => { msg.textContent = ''; }, 2500);
}

function getMonthEntries(y, m) {
  return entries.filter(e => {
    const d = new Date(e.date + 'T00:00');
    return d.getFullYear() === y && d.getMonth() === m;
  });
}

function deleteEntry(id) {
  if (!confirm('Remover este lançamento?')) return;
  entries = entries.filter(e => e.id !== id);
  save(); updateAll();
}

function updateHeader() {
  const y = now.getFullYear(), m = now.getMonth();
  const mn = getMonthEntries(y, m);
  const income = mn.filter(e => e.type === 'income').reduce((a, e) => a + e.amount, 0);
  const expense = mn.filter(e => e.type === 'expense').reduce((a, e) => a + e.amount, 0);
  const rides = mn.filter(e => e.type === 'income').length;
  const profit = income - expense;
  const balEl = document.getElementById('balance');
  balEl.textContent = fmt(profit);
  balEl.style.color = profit >= 0 ? '#4ade80' : '#f87171';
  document.getElementById('total-income').textContent = fmtShort(income);
  document.getElementById('total-expense').textContent = fmtShort(expense);
  document.getElementById('total-rides').textContent = rides;
  document.getElementById('month-name').textContent = MONTHS[m] + ' de ' + y;
  const days = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
  const d = new Date();
  document.getElementById('hdate').textContent = days[d.getDay()] + ', ' + d.toLocaleDateString('pt-BR', {day:'numeric', month:'long', year:'numeric'});
}

function renderHist() {
  document.getElementById('hist-month-label').textContent = MONTHS[histMonth] + ' ' + histYear;
  const mn = getMonthEntries(histYear, histMonth).slice().sort((a, b) => new Date(b.date) - new Date(a.date));
  const el = document.getElementById('hist-list');
  if (!mn.length) {
    el.innerHTML = '<div class="empty-state"><div class="emo">📭</div><p>Nenhum lançamento<br>neste mês.</p></div>';
    return;
  }
  const income = mn.filter(e=>e.type==='income').reduce((a,e)=>a+e.amount,0);
  const expense = mn.filter(e=>e.type==='expense').reduce((a,e)=>a+e.amount,0);
  const summary = `<div style="display:flex;gap:8px;margin-bottom:14px;">
    <div style="flex:1;background:#f0fdf4;border-radius:10px;padding:10px 12px;text-align:center;">
      <div style="font-size:10px;color:#16a34a;font-weight:700;text-transform:uppercase;">Ganhos</div>
      <div style="font-size:16px;font-weight:700;color:#16a34a;">${fmt(income)}</div>
    </div>
    <div style="flex:1;background:#fef2f2;border-radius:10px;padding:10px 12px;text-align:center;">
      <div style="font-size:10px;color:#dc2626;font-weight:700;text-transform:uppercase;">Gastos</div>
      <div style="font-size:16px;font-weight:700;color:#dc2626;">${fmt(expense)}</div>
    </div>
  </div>`;
  el.innerHTML = summary + mn.map(e => `
    <div class="entry-item">
      <div class="entry-left">
        <div class="entry-icon ${e.type==='income'?'ei-green':e.category==='combustivel'?'ei-orange':'ei-red'}">${ICONS[e.category]||'💰'}</div>
        <div>
          <div class="entry-name">${CATS[e.category]||e.category}${e.note?' · <span style="font-weight:400;color:#aaa;">'+e.note+'</span>':''}</div>
          <div class="entry-meta">${new Date(e.date+'T00:00').toLocaleDateString('pt-BR',{weekday:'short',day:'numeric',month:'short'})}</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;">
        <div class="entry-amount ${e.type==='income'?'ea-green':'ea-red'}">${e.type==='income'?'+':'-'}${fmt(e.amount)}</div>
        <button class="delete-btn" onclick="deleteEntry(${e.id})">✕</button>
      </div>
    </div>`).join('');
}

function renderReport() {
  document.getElementById('rep-month-label').textContent = MONTHS[repMonth] + ' ' + repYear;
  const mn = getMonthEntries(repYear, repMonth);
  const el = document.getElementById('rep-content');
  if (!mn.length) {
    el.innerHTML = '<div class="empty-state"><div class="emo">📊</div><p>Sem dados para este mês.<br>Comece registrando suas corridas!</p></div>';
    return;
  }
  const income = mn.filter(e=>e.type==='income').reduce((a,e)=>a+e.amount,0);
  const expense = mn.filter(e=>e.type==='expense').reduce((a,e)=>a+e.amount,0);
  const profit = income - expense;
  const rides = mn.filter(e=>e.type==='income').length;
  const fuel = mn.filter(e=>e.category==='combustivel').reduce((a,e)=>a+e.amount,0);
  const maint = mn.filter(e=>e.category==='manutencao').reduce((a,e)=>a+e.amount,0);
  const food = mn.filter(e=>e.category==='alimentacao').reduce((a,e)=>a+e.amount,0);
  const wash = mn.filter(e=>e.category==='lavagem').reduce((a,e)=>a+e.amount,0);
  const fine = mn.filter(e=>e.category==='multa').reduce((a,e)=>a+e.amount,0);
  const otherExp = mn.filter(e=>e.type==='expense'&&!['combustivel','manutencao','alimentacao','lavagem','multa'].includes(e.category)).reduce((a,e)=>a+e.amount,0);
  const uber = mn.filter(e=>e.category==='corrida_uber').reduce((a,e)=>a+e.amount,0);
  const n99 = mn.filter(e=>e.category==='corrida_99').reduce((a,e)=>a+e.amount,0);
  const otherInc = mn.filter(e=>e.type==='income'&&!['corrida_uber','corrida_99'].includes(e.category)).reduce((a,e)=>a+e.amount,0);
  const pct = income > 0 ? Math.min(100, Math.round(expense/income*100)) : 0;
  const avgRide = rides > 0 ? income/rides : 0;
  const margin = income > 0 ? Math.round(profit/income*100) : 0;

  const incRows = [
    uber>0?`<div class="rep-row"><span>🚗 Uber</span><span style="color:#16a34a">${fmt(uber)}</span></div>`:'',
    n99>0?`<div class="rep-row"><span>🟡 99</span><span style="color:#16a34a">${fmt(n99)}</span></div>`:'',
    otherInc>0?`<div class="rep-row"><span>⭐ Outros</span><span style="color:#16a34a">${fmt(otherInc)}</span></div>`:'',
    `<div class="rep-row total"><span>Total</span><span style="color:#16a34a">${fmt(income)}</span></div>`
  ].join('');

  const expRows = [
    fuel>0?`<div class="rep-row"><span>⛽ Combustível</span><span style="color:#dc2626">${fmt(fuel)}</span></div>`:'',
    maint>0?`<div class="rep-row"><span>🔧 Manutenção</span><span style="color:#dc2626">${fmt(maint)}</span></div>`:'',
    food>0?`<div class="rep-row"><span>🍔 Alimentação</span><span style="color:#dc2626">${fmt(food)}</span></div>`:'',
    wash>0?`<div class="rep-row"><span>🫧 Lavagem</span><span style="color:#dc2626">${fmt(wash)}</span></div>`:'',
    fine>0?`<div class="rep-row"><span>⚠️ Multa/Taxa</span><span style="color:#dc2626">${fmt(fine)}</span></div>`:'',
    otherExp>0?`<div class="rep-row"><span>💸 Outros</span><span style="color:#dc2626">${fmt(otherExp)}</span></div>`:'',
    `<div class="rep-row total"><span>Total</span><span style="color:#dc2626">${fmt(expense)}</span></div>`
  ].join('');

  el.innerHTML = `
    <div class="rep-card" style="background: ${profit>=0?'#f0fdf4':'#fef2f2'}; border-color: ${profit>=0?'#bbf7d0':'#fecaca'};">
      <h3>Lucro Líquido</h3>
      <div class="rep-big ${profit>=0?'profit':'loss'}">${fmt(profit)}</div>
      <div class="rep-sub">${rides} corrida${rides!==1?'s':''} · média ${fmt(avgRide)}/corrida · margem ${margin}%</div>
      <div class="bar-wrap">
        <div class="bar-fill" style="width:${pct}%;background:${pct>75?'#dc2626':pct>50?'#f59e0b':'#16a34a'};"></div>
      </div>
      <div style="font-size:10px;color:#aaa;margin-top:4px;">Gastos representam ${pct}% dos ganhos</div>
    </div>
    <div class="rep-card">
      <h3>Ganhos por plataforma</h3>
      ${incRows}
    </div>
    <div class="rep-card">
      <h3>Gastos detalhados</h3>
      ${expRows}
    </div>
    <div class="rep-card" style="background:#fafaf8;">
      <h3>Indicadores</h3>
      <div class="rep-row"><span>Dias trabalhados</span><span>${new Set(mn.map(e=>e.date)).size}</span></div>
      <div class="rep-row"><span>Média diária (ganhos)</span><span style="color:#16a34a">${new Set(mn.filter(e=>e.type==='income').map(e=>e.date)).size > 0 ? fmt(income / new Set(mn.filter(e=>e.type==='income').map(e=>e.date)).size) : 'R$ 0,00'}</span></div>
      <div class="rep-row"><span>Média por corrida</span><span>${fmt(avgRide)}</span></div>
      <div class="rep-row"><span>Custo por corrida</span><span style="color:#dc2626">${rides > 0 ? fmt(expense/rides) : 'R$ 0,00'}</span></div>
    </div>
    <button class="analyze-btn" onclick="exportReport()">📋 Exportar relatório (texto)</button>
  `;
}

function exportReport() {
  const mn = getMonthEntries(repYear, repMonth);
  const income = mn.filter(e=>e.type==='income').reduce((a,e)=>a+e.amount,0);
  const expense = mn.filter(e=>e.type==='expense').reduce((a,e)=>a+e.amount,0);
  const profit = income - expense;
  const rides = mn.filter(e=>e.type==='income').length;
  const text = `RELATÓRIO MOTOCONTROLE — ${MONTHS[repMonth].toUpperCase()} ${repYear}
${'='.repeat(40)}
Corridas realizadas: ${rides}
Total de ganhos:     ${fmt(income)}
Total de gastos:     ${fmt(expense)}
LUCRO LÍQUIDO:       ${fmt(profit)}
Margem:              ${income>0?Math.round(profit/income*100):0}%

DETALHES DE GANHOS:
${mn.filter(e=>e.type==='income').map(e=>`  ${e.date} | ${CATS[e.category]} | ${fmt(e.amount)}${e.note?' | '+e.note:''}`).join('\n')}

DETALHES DE GASTOS:
${mn.filter(e=>e.type==='expense').map(e=>`  ${e.date} | ${CATS[e.category]} | ${fmt(e.amount)}${e.note?' | '+e.note:''}`).join('\n')}
${'='.repeat(40)}
Gerado por MotoControle`;
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `relatorio_${MONTHS[repMonth]}_${repYear}.txt`;
  a.click(); URL.revokeObjectURL(url);
}

function switchTab(t) {
  document.querySelectorAll('.tab').forEach((el, i) => {
    el.classList.toggle('active', ['registrar','historico','relatorio'][i] === t);
  });
  document.querySelectorAll('.section').forEach(el => el.classList.remove('active'));
  document.getElementById('sec-' + t).classList.add('active');
  if (t === 'historico') renderHist();
  if (t === 'relatorio') renderReport();
}

function changeHistMonth(d) {
  histMonth += d;
  if (histMonth < 0) { histMonth = 11; histYear--; }
  if (histMonth > 11) { histMonth = 0; histYear++; }
  renderHist();
}

function changeRepMonth(d) {
  repMonth += d;
  if (repMonth < 0) { repMonth = 11; repYear--; }
  if (repMonth > 11) { repMonth = 0; repYear++; }
  renderReport();
}

function updateAll() { updateHeader(); renderHist(); renderReport(); }

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('entry-date').value = new Date().toISOString().split('T')[0];
  updateAll();
});
