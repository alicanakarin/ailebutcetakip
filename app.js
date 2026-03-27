// ========== INITIAL DATA ==========
const INITIAL_EXPENSES = [
  { id: 1,  name: "Kira",             icon: "fa-house",           iconBg: "var(--blue-bg)",   iconColor: "var(--blue)",   amount: 22000, payer: "Selçuk / Ev", paid: false, category: "fixed" },
  { id: 6,  name: "Selçuk Telefon",   icon: "fa-mobile-screen",   iconBg: "var(--green-bg)",  iconColor: "var(--green)",  amount: 450,   payer: "Selçuk",      paid: false, category: "fixed" },
  { id: 7,  name: "Babam Telefon",    icon: "fa-mobile-screen",   iconBg: "var(--green-bg)",  iconColor: "var(--green)",  amount: 350,   payer: "Babam",       paid: false, category: "fixed" },
  { id: 8,  name: "Abim Telefon",     icon: "fa-mobile-screen",   iconBg: "var(--green-bg)",  iconColor: "var(--green)",  amount: 350,   payer: "Abim",        paid: false, category: "fixed" },
  { id: 5,  name: "İnternet",         icon: "fa-wifi",            iconBg: "var(--purple-bg)", iconColor: "var(--purple)", amount: 700,   payer: "Selçuk",      paid: true,  category: "fixed" },
  { id: 11, name: "Netflix",          icon: "fa-tv",              iconBg: "var(--red-bg)",    iconColor: "var(--red)",    amount: 200,   payer: "Selçuk",      paid: true,  category: "fixed" },
  { id: 10, name: "Aidat",            icon: "fa-building",        iconBg: "var(--accent-bg)", iconColor: "var(--accent)", amount: 1200,  payer: "Selçuk",      paid: true,  category: "fixed" },
  { id: 2,  name: "Elektrik",         icon: "fa-bolt",            iconBg: "var(--yellow-bg)", iconColor: "var(--yellow)", amount: 1800,  payer: "Babam",       paid: false, category: "variable" },
  { id: 4,  name: "Doğalgaz",         icon: "fa-fire",            iconBg: "var(--yellow-bg)", iconColor: "var(--yellow)", amount: 2200,  payer: "Babam",       paid: false, category: "variable" },
  { id: 3,  name: "Su",               icon: "fa-droplet",         iconBg: "var(--blue-bg)",   iconColor: "var(--blue)",   amount: 400,   payer: "Anne",        paid: true,  category: "variable" },
  { id: 12, name: "Akü Masrafı",      icon: "fa-car-battery",     iconBg: "var(--purple-bg)", iconColor: "var(--purple)", amount: 0,     payer: "Babam",       paid: false, category: "variable" },
  { id: 13, name: "Ekipman Masrafı",  icon: "fa-toolbox",         iconBg: "var(--green-bg)",  iconColor: "var(--green)",  amount: 0,     payer: "Ortak",       paid: false, category: "variable" },
];

const INITIAL_DEBTS = [
  { id: 1, owner: "Babam",  name: "Ziraat Kredi Kartı", type: "Kredi Kartı", totalInstallments: 24, remainingInstallments: 16, monthlyAmount: 3200, startDate: "2024-03" },
  { id: 2, owner: "Babam",  name: "Garanti BB Kartı",   type: "Kredi Kartı", totalInstallments: 12, remainingInstallments: 7,  monthlyAmount: 1800, startDate: "2024-09" },
  { id: 3, owner: "Alican", name: "İhtiyaç Kredisi",    type: "Kredi",       totalInstallments: 36, remainingInstallments: 22, monthlyAmount: 4500, startDate: "2023-09" },
  { id: 4, owner: "Selçuk", name: "Telefon Taksiti",    type: "Taksit",      totalInstallments: 24, remainingInstallments: 11, monthlyAmount: 11000, startDate: "2024-04" },
  { id: 5, owner: "Annem",  name: "Beyaz Eşya Taksiti", type: "Taksit",      totalInstallments: 12, remainingInstallments: 5,  monthlyAmount: 850,   startDate: "2024-11" },
  { id: 6, owner: "Mustafa",name: "Araba Kredisi",      type: "Kredi",       totalInstallments: 48, remainingInstallments: 30, monthlyAmount: 2200,  startDate: "2023-10" },
  { id: 7, owner: "Ev",     name: "Boya Tadilat",       type: "Taksit",      totalInstallments: 6,  remainingInstallments: 3,  monthlyAmount: 1500,  startDate: "2025-01" },
];

function makeMonthKey(date) {
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
}

function getInitialData() {
  const key = makeMonthKey(new Date());
  return {
    currentMonth: key,
    members: ["Alican", "Selçuk", "Mustafa", "Babam", "Annem"],
    foodBudget: 16000,
    debts: JSON.parse(JSON.stringify(INITIAL_DEBTS)),
    monthlyData: {
      [key]: {
        incomes: [],
        expenses: JSON.parse(JSON.stringify(INITIAL_EXPENSES)),
        poolPayments: { "Alican": 0, "Selçuk": 0, "Mustafa": 0, "Babam": 0, "Annem": 0 }
      }
    }
  };
}

// ========== STATE ==========
let data = null;
let db;
let isFirebaseInitialized = false;

const firebaseConfig = {
  apiKey: "AIzaSyBE7pnlbuMXJZlzRfuO-xR1r7K98-Acv7Y",
  authDomain: "akarinbutcetakip.firebaseapp.com",
  databaseURL: "https://akarinbutcetakip-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "akarinbutcetakip",
  storageBucket: "akarinbutcetakip.firebasestorage.app",
  messagingSenderId: "405676422909",
  appId: "1:405676422909:web:8f81dc50f0b1996a0e7094"
};

function initFirebaseAndLoad() {
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  db = firebase.database();
  
  db.ref('aileBudgetData_v3').on('value', (snapshot) => {
    if (snapshot.exists()) {
      data = snapshot.val();
      
      if (!data.monthlyData) data.monthlyData = {};
      Object.keys(data.monthlyData).forEach(k => {
        const md = data.monthlyData[k];
        if (!md.expenses) md.expenses = [];
        else {
          if (!Array.isArray(md.expenses)) md.expenses = Object.values(md.expenses);
          md.expenses.forEach(e => { if (!e.category) e.category = 'fixed'; });
        }
        
        if (!md.incomes) md.incomes = [];
        else if (!Array.isArray(md.incomes)) md.incomes = Object.values(md.incomes);
        
        if (!md.poolPayments) md.poolPayments = {};
      });
      if (!data.debts) data.debts = [];
      else if (!Array.isArray(data.debts)) data.debts = Object.values(data.debts);
      
      if (!data.members) data.members = [];
      else if (!Array.isArray(data.members)) data.members = Object.values(data.members);
    } else {
      const newRaw = localStorage.getItem('aileBudgetData_v3');
      const oldRaw = localStorage.getItem('aileBudgetData_v2');
      if (newRaw) data = JSON.parse(newRaw);
      else if (oldRaw) {
        const old = JSON.parse(oldRaw);
        const key = makeMonthKey(new Date());
        data = {
          currentMonth: key,
          members: old.members || ["Alican", "Selçuk", "Mustafa", "Babam", "Annem"],
          foodBudget: old.foodBudget || 16000,
          debts: old.debts || [],
          monthlyData: { [key]: { incomes: [], expenses: old.expenses || [], poolPayments: old.poolPayments || {} } }
        };
      } else {
        data = getInitialData();
      }
      db.ref('aileBudgetData_v3').set(data);
    }
    
    if (!isFirebaseInitialized) {
      isFirebaseInitialized = true;
      initAppReady();
    } else {
      refreshActiveTab();
    }
  });
}

function refreshActiveTab() {
  updateMonthDisplay();
  const activeTab = document.querySelector('.section.active');
  if (activeTab) {
    const tabId = activeTab.id;
    if (tabId === 'tab-dashboard') renderDashboard();
    if (tabId === 'tab-income') renderIncome();
    if (tabId === 'tab-expenses') renderExpenses();
    if (tabId === 'tab-debts') { if(typeof renderDebts === 'function') renderDebts(); else if(typeof renderDebtTable === 'function') renderDebtTable(); }
    if (tabId === 'tab-mutfak') if(typeof renderMutfak === 'function') renderMutfak();
    if (tabId === 'tab-timeline') if(typeof renderTimeline === 'function') renderTimeline();
  }
}

let activeDebtFilter = 'Tümü';
let editingDebtId = null;
let editingPoolMember = null;
let editingIncomeId = null;

function getMonthData() {
  const key = data.currentMonth;
  if (!data.monthlyData[key]) {
    data.monthlyData[key] = { incomes: [], expenses: [], poolPayments: {} };
  }
  return data.monthlyData[key];
}

function saveData() {
  if (isFirebaseInitialized && db && data) {
    db.ref('aileBudgetData_v3').set(data);
  }
  const el = document.getElementById('saveStatus');
  el.textContent = 'Bulut Senkronize ✓';
  el.style.color = 'var(--green)';
  setTimeout(() => { el.textContent = 'Otomatik kayıt açık'; el.style.color = ''; }, 2000);
}

// ========== UTILS ==========
function fmt(n) { return (n || 0).toLocaleString('tr-TR') + ' ₺'; }
function nextId(arr) { return arr.length ? Math.max(...arr.map(x => x.id)) + 1 : 1; }

function endDate(d) {
  const now = new Date();
  const end = new Date(now);
  end.setMonth(end.getMonth() + d.remainingInstallments);
  return end.toLocaleDateString('tr-TR', { month: 'short', year: 'numeric' });
}

// ========== MODAL ==========
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// ========== MONTH NAVIGATION ==========
function changeMonth(delta) {
  const parts = data.currentMonth.split('-');
  let y = parseInt(parts[0]), m = parseInt(parts[1]);
  m += delta;
  if (m < 1) { m = 12; y--; }
  if (m > 12) { m = 1; y++; }
  data.currentMonth = y + '-' + String(m).padStart(2, '0');
  saveData();
  updateMonthDisplay();
  renderDashboard();
}

function updateMonthDisplay() {
  const parts = data.currentMonth.split('-');
  const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, 1);
  document.getElementById('currentMonth').textContent = d.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }).toUpperCase();
}

// ========== TAB SWITCHING ==========
function showTab(tab, btn) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('tab-' + tab).classList.add('active');
  if (btn) btn.classList.add('active');
  if (tab === 'dashboard') renderDashboard();
  if (tab === 'income') renderIncome();
  if (tab === 'expenses') renderExpenses();
  if (tab === 'debts') renderDebts();
  if (tab === 'timeline') renderTimeline();
  if (tab === 'mutfak') renderMutfak();
}

// ========== DASHBOARD ==========
function renderDashboard() {
  updateMonthDisplay();
  const md = getMonthData();
  const totalIncome = (md.incomes || []).reduce((s, i) => s + i.amount, 0);
  const total = md.expenses.reduce((s, e) => s + e.amount, 0);
  const paid = md.expenses.filter(e => e.paid).reduce((s, e) => s + e.amount, 0);
  const remaining = total - paid;
  const unpaidCount = md.expenses.filter(e => !e.paid).length;

  document.getElementById('c-total-income').textContent = fmt(totalIncome);
  document.getElementById('c-total-expense').textContent = fmt(total);
  document.getElementById('c-paid').textContent = fmt(paid);
  document.getElementById('c-paid-pct').textContent = total > 0 ? `%${Math.round(paid / total * 100)}` : '%0';
  document.getElementById('c-remaining').textContent = fmt(remaining);
  document.getElementById('c-remaining-count').textContent = `${unpaidCount} kalem`;

  const ctx = document.getElementById('expenseChart').getContext('2d');
  if (window._expChart) window._expChart.destroy();
  
  const expenseSums = {};
  md.expenses.forEach(e => {
    if (e.amount > 0 && (e.category === 'fixed' || e.paid)) {
      expenseSums[e.name] = (expenseSums[e.name] || 0) + e.amount;
    }
  });
  
  const sortedExpenses = Object.entries(expenseSums).sort((a,b) => b[1] - a[1]);
  const labels = [];
  const dataVals = [];
  
  sortedExpenses.forEach((item) => {
    labels.push(item[0]);
    dataVals.push(item[1]);
  });

  const totalChartVal = dataVals.reduce((a,b)=>a+b, 0);
  const baseColors = ['#60a5fa', '#a78bfa', '#fbbf24', '#f87171', '#4ade80', '#2dd4bf'];
  const dynamicColors = labels.map((_, i) => baseColors[i % baseColors.length]);
  
  const chartHeight = Math.max(160, labels.length * 26 + 30);
  ctx.canvas.parentNode.style.height = chartHeight + 'px';
  
  window._expChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels.length ? labels : ['Gider Yok'],
      datasets: [{ 
        data: dataVals.length ? dataVals : [0], 
        backgroundColor: labels.length ? dynamicColors : ['#27272a'], 
        borderRadius: 4,
        barThickness: 10
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#27272a',
          titleFont: { family: 'Inter', size: 13 },
          bodyFont: { family: 'JetBrains Mono', size: 13 },
          padding: 12,
          callbacks: { 
            label: (c) => {
              if (!labels.length) return ' Gider Yok';
              const val = c.raw;
              const pct = totalChartVal > 0 ? Math.round((val / totalChartVal) * 100) : 0;
              return ` ${val.toLocaleString('tr-TR')} ₺ (%${pct})`;
            }
          }
        }
      },
      scales: {
        x: {
          display: false,
          beginAtZero: true,
          grid: { display: false },
          grace: '5%'
        },
        y: {
          grid: { display: false },
          ticks: { autoSkip: false, color: '#a1a1aa', font: { family: 'Inter', size: 12, weight: '500' } },
          border: { display: false }
        }
      },
      layout: { padding: { left: 0, right: 30, top: 10, bottom: 10 } }
    }
  });
}

// ========== INCOME ==========
function renderIncome() {
  const md = getMonthData();
  if (!md.incomes) md.incomes = [];
  const rows = document.getElementById('income-rows');
  if (md.incomes.length === 0) {
    rows.innerHTML = '<div class="empty-state">Henüz gelir eklenmedi</div>';
  } else {
    rows.innerHTML = md.incomes.map(inc => `
      <div class="list-row">
        <div class="list-icon" style="background:var(--green-bg);color:var(--green)"><i class="fa-solid fa-arrow-up"></i></div>
        <div class="list-info"><div class="list-name">${inc.name}</div></div>
        <div class="list-amount text-green">+${fmt(inc.amount)}</div>
        <div class="list-actions">
          <button class="icon-btn" onclick="openEditIncome(${inc.id})" title="Düzenle"><i class="fa-solid fa-pen"></i></button>
          <button class="icon-btn icon-btn-danger" onclick="deleteIncome(${inc.id})" title="Sil"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
    `).join('');
  }
  document.getElementById('income-total').textContent = fmt(md.incomes.reduce((s, i) => s + i.amount, 0));
}

function openAddIncome() {
  editingIncomeId = null;
  document.getElementById('income-modal-title').textContent = 'Gelir Ekle';
  document.getElementById('income-name').value = '';
  document.getElementById('income-amount').value = '';
  document.getElementById('incomeModal').classList.add('open');
}

function openEditIncome(id) {
  const md = getMonthData();
  const inc = md.incomes.find(x => x.id === id);
  if (!inc) return;
  editingIncomeId = id;
  document.getElementById('income-modal-title').textContent = 'Gelir Düzenle';
  document.getElementById('income-name').value = inc.name;
  document.getElementById('income-amount').value = inc.amount;
  document.getElementById('incomeModal').classList.add('open');
}

function saveIncome() {
  const md = getMonthData();
  const name = document.getElementById('income-name').value.trim();
  const amount = parseInt(document.getElementById('income-amount').value) || 0;
  if (!name) return;
  if (editingIncomeId) {
    const inc = md.incomes.find(x => x.id === editingIncomeId);
    if (inc) { inc.name = name; inc.amount = amount; }
  } else {
    md.incomes.push({ id: nextId(md.incomes), name, amount });
  }
  saveData(); closeModal('incomeModal'); renderIncome();
}

function deleteIncome(id) {
  const md = getMonthData();
  md.incomes = md.incomes.filter(x => x.id !== id);
  saveData(); renderIncome();
}

// ========== EXPENSES ==========
const defaultIcons = [
  { icon: 'fa-bolt', iconBg: 'var(--yellow-bg)', iconColor: 'var(--yellow)' },
  { icon: 'fa-droplet', iconBg: 'var(--blue-bg)', iconColor: 'var(--blue)' },
  { icon: 'fa-fire', iconBg: 'var(--red-bg)', iconColor: 'var(--red)' },
  { icon: 'fa-wifi', iconBg: 'var(--purple-bg)', iconColor: 'var(--purple)' },
  { icon: 'fa-house', iconBg: 'var(--blue-bg)', iconColor: 'var(--blue)' },
  { icon: 'fa-car', iconBg: 'var(--purple-bg)', iconColor: 'var(--purple)' },
  { icon: 'fa-cart-shopping', iconBg: 'var(--yellow-bg)', iconColor: 'var(--yellow)' },
  { icon: 'fa-basket-shopping', iconBg: 'var(--green-bg)', iconColor: 'var(--green)' },
  { icon: 'fa-utensils', iconBg: 'var(--red-bg)', iconColor: 'var(--red)' },
  { icon: 'fa-mobile-screen', iconBg: 'var(--blue-bg)', iconColor: 'var(--blue)' },
  { icon: 'fa-gamepad', iconBg: 'var(--purple-bg)', iconColor: 'var(--purple)' },
  { icon: 'fa-tv', iconBg: 'var(--yellow-bg)', iconColor: 'var(--yellow)' },
  { icon: 'fa-graduation-cap', iconBg: 'var(--blue-bg)', iconColor: 'var(--blue)' },
  { icon: 'fa-plane', iconBg: 'var(--green-bg)', iconColor: 'var(--green)' },
  { icon: 'fa-briefcase-medical', iconBg: 'var(--red-bg)', iconColor: 'var(--red)' },
  { icon: 'fa-gift', iconBg: 'var(--purple-bg)', iconColor: 'var(--purple)' },
  { icon: 'fa-scissors', iconBg: 'var(--yellow-bg)', iconColor: 'var(--yellow)' },
  { icon: 'fa-shirt', iconBg: 'var(--blue-bg)', iconColor: 'var(--blue)' },
  { icon: 'fa-baby-carriage', iconBg: 'var(--green-bg)', iconColor: 'var(--green)' },
  { icon: 'fa-paw', iconBg: 'var(--purple-bg)', iconColor: 'var(--purple)' }
];
let selectedExpenseIcon = defaultIcons[0];

function renderExpenseRow(e) {
  return `
    <div class="list-row ${e.paid ? 'done' : ''}" id="row-${e.id}" data-id="${e.id}">
      <div class="list-icon" style="background:${e.iconBg}; color:${e.iconColor}">
        <i class="fa-solid ${e.icon}"></i>
      </div>
      <div class="list-info">
        <div class="list-name">${e.name}</div>
        <div class="list-sub"><i class="fa-solid fa-user" style="font-size:10px"></i> ${e.payer}</div>
      </div>
      <div class="list-amount ${e.paid ? 'text-muted' : ''}">${fmt(e.amount)}</div>
      <div class="list-actions">
        <button class="icon-btn" onclick="openEditExpense(${e.id})" title="Düzenle"><i class="fa-solid fa-pen"></i></button>
        <button class="icon-btn icon-btn-danger" onclick="deleteExpense(${e.id})" title="Sil"><i class="fa-solid fa-trash"></i></button>
      </div>
      <div class="check-box ${e.paid ? 'checked' : ''}" onclick="togglePaid(${e.id})">
        <i class="fa-solid fa-check"></i>
      </div>
    </div>
  `;
}

let sortableFixed = null;
let sortableVar = null;

function renderExpenses() {
  const md = getMonthData();
  const fixed = md.expenses.filter(e => e.category === 'fixed');
  const variable = md.expenses.filter(e => e.category === 'variable');
  
  const fContainer = document.getElementById('fixed-expense-rows');
  const vContainer = document.getElementById('variable-expense-rows');
  
  fContainer.innerHTML = fixed.length ? fixed.map(renderExpenseRow).join('') : '<div class="empty-state">Sürükleyip buraya bırakabilirsin</div>';
  vContainer.innerHTML = variable.length ? variable.map(renderExpenseRow).join('') : '<div class="empty-state">Sürükleyip buraya bırakabilirsin</div>';

  initSortables();
}

function initSortables() {
  const fContainer = document.getElementById('fixed-expense-rows');
  const vContainer = document.getElementById('variable-expense-rows');
  
  if (sortableFixed) sortableFixed.destroy();
  if (sortableVar) sortableVar.destroy();

  const options = {
    group: 'expenses',
    animation: 200,
    ghostClass: 'sortable-ghost',
    dragClass: 'sortable-drag',
    onEnd: function() {
      updateExpenseOrder();
    }
  };

  sortableFixed = new Sortable(fContainer, options);
  sortableVar = new Sortable(vContainer, options);
}

function updateExpenseOrder() {
  const md = getMonthData();
  const newExpenses = [];
  const preserved = md.expenses.filter(e => e.category !== 'fixed' && e.category !== 'variable');
  
  document.querySelectorAll('#fixed-expense-rows .list-row').forEach(row => {
    const id = parseInt(row.getAttribute('data-id'));
    const item = md.expenses.find(x => x.id === id);
    if (item) { item.category = 'fixed'; newExpenses.push(item); }
  });

  document.querySelectorAll('#variable-expense-rows .list-row').forEach(row => {
    const id = parseInt(row.getAttribute('data-id'));
    const item = md.expenses.find(x => x.id === id);
    if (item) { item.category = 'variable'; newExpenses.push(item); }
  });
  
  const domIds = newExpenses.map(e => e.id);
  md.expenses.forEach(e => {
    if ((e.category === 'fixed' || e.category === 'variable') && !domIds.includes(e.id)) {
      newExpenses.push(e);
    }
  });

  md.expenses = [...newExpenses, ...preserved];
  saveData();
  renderDashboard();
}

function togglePaid(id) {
  const md = getMonthData();
  const item = md.expenses.find(e => e.id === id);
  if (item) { item.paid = !item.paid; saveData(); renderExpenses(); renderDashboard(); }
}

function openAddExpense(category) {
  editingExpenseId = null;
  document.getElementById('expense-modal-title').innerHTML = '<i class="fa-solid fa-plus" style="color:var(--accent);margin-right:8px"></i>Gider Ekle';
  document.getElementById('expense-name').value = '';
  document.getElementById('expense-amount').value = '';
  document.getElementById('expense-payer').value = '';
  document.getElementById('expense-category').value = category || 'fixed';
  selectedExpenseIcon = defaultIcons[Math.floor(Math.random() * defaultIcons.length)];
  updateExpenseModalIconBtn();
  document.getElementById('expenseModal').classList.add('open');
}

function openEditExpense(id) {
  const md = getMonthData();
  const item = md.expenses.find(e => e.id === id);
  if (!item) return;
  editingExpenseId = id;
  document.getElementById('expense-modal-title').innerHTML = '<i class="fa-solid fa-pen" style="color:var(--accent);margin-right:8px"></i>Gider Düzenle';
  document.getElementById('expense-name').value = item.name;
  document.getElementById('expense-amount').value = item.amount;
  document.getElementById('expense-payer').value = item.payer;
  document.getElementById('expense-category').value = item.category;
  selectedExpenseIcon = { icon: item.icon, iconBg: item.iconBg, iconColor: item.iconColor };
  updateExpenseModalIconBtn();
  document.getElementById('expenseModal').classList.add('open');
}

function openIconPicker() {
  const grid = document.getElementById('icon-picker-grid');
  grid.innerHTML = defaultIcons.map((ic, i) => `
    <div onclick="selectIcon(${i})" style="width:100%;aspect-ratio:1;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px;cursor:pointer;background:${ic.iconBg};color:${ic.iconColor}; border: 2px solid ${selectedExpenseIcon.icon === ic.icon ? 'var(--text-primary)' : 'transparent'};">
      <i class="fa-solid ${ic.icon}"></i>
    </div>
  `).join('');
  document.getElementById('iconPickerModal').classList.add('open');
}

function selectIcon(index) {
  selectedExpenseIcon = defaultIcons[index];
  updateExpenseModalIconBtn();
  closeModal('iconPickerModal');
}

function updateExpenseModalIconBtn() {
  const btn = document.getElementById('expense-modal-icon-btn');
  btn.style.background = selectedExpenseIcon.iconBg;
  btn.style.color = selectedExpenseIcon.iconColor;
  btn.innerHTML = `<i class="fa-solid ${selectedExpenseIcon.icon}"></i>`;
}

function saveExpense() {
  const md = getMonthData();
  const name = document.getElementById('expense-name').value.trim();
  const amount = parseFloat(document.getElementById('expense-amount').value);
  const payer = document.getElementById('expense-payer').value.trim();
  const category = document.getElementById('expense-category').value;
  if (!name || isNaN(amount) || amount <= 0) { alert('Lütfen geçerli değerler girin.'); return; }
  
  if (editingExpenseId) {
    const item = md.expenses.find(e => e.id === editingExpenseId);
    if (item) {
      item.name = name; item.amount = amount; item.payer = payer; item.category = category;
      item.icon = selectedExpenseIcon.icon; item.iconBg = selectedExpenseIcon.iconBg; item.iconColor = selectedExpenseIcon.iconColor;
    }
  } else {
    md.expenses.push({ id: nextId(md.expenses), name, icon: selectedExpenseIcon.icon, iconBg: selectedExpenseIcon.iconBg, iconColor: selectedExpenseIcon.iconColor, amount, payer: payer || 'Ortak', paid: false, category });
  }
  saveData(); closeModal('expenseModal'); renderExpenses(); renderDashboard();
}

function deleteExpense(id) {
  const md = getMonthData();
  md.expenses = md.expenses.filter(x => x.id !== id);
  saveData(); renderExpenses(); renderDashboard();
}
