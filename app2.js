// ========== DEBTS ==========
const DEBT_OWNERS = ["Alican", "Selçuk", "Mustafa", "Babam", "Annem", "Ev"];

const ownerColors = {
  "Alican":  { color: "#4ade80", bg: "rgba(74,222,128,0.15)" },
  "Selçuk": { color: "#f87171", bg: "rgba(248,113,113,0.15)" },
  "Mustafa":{ color: "#fbbf24", bg: "rgba(251,191,36,0.15)" },
  "Babam":  { color: "#60a5fa", bg: "rgba(96,165,250,0.15)" },
  "Annem":  { color: "#a78bfa", bg: "rgba(167,139,250,0.15)" },
  "Ev":     { color: "#2dd4bf", bg: "rgba(45,212,191,0.15)" },
};

function renderOwnerTags(selectedOwner) {
  const container = document.getElementById('owner-tag-list');
  container.innerHTML = DEBT_OWNERS.map(o => {
    const oc = ownerColors[o] || { color: '#888', bg: '#222' };
    return `<button type="button" class="owner-tag ${selectedOwner === o ? 'selected' : ''}" onclick="selectOwnerTag('${o}')" style="${selectedOwner === o ? 'border-color:'+oc.color+';color:'+oc.color+';background:'+oc.bg : ''}">${o}</button>`;
  }).join('');
  document.getElementById('edit-debt-owner').value = selectedOwner || '';
}

function selectOwnerTag(owner) {
  document.getElementById('edit-debt-owner').value = owner;
  renderOwnerTags(owner);
}

function renderDebtFilterTags() {
  const owners = ['Tümü', ...new Set(data.debts.map(d => d.owner))];
  const container = document.getElementById('debt-filter-tags');
  container.innerHTML = owners.map(o => `
    <button class="filter-chip ${activeDebtFilter === o ? 'active' : ''}" onclick="filterDebts('${o}', this)">
      ${o !== 'Tümü' ? `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${(ownerColors[o]||{color:'#71717a'}).color};"></span>` : '<i class="fa-solid fa-list"></i>'}
      ${o}
    </button>
  `).join('');
}

function filterDebts(owner, btn) {
  activeDebtFilter = owner;
  document.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderDebtTable(); renderDebtSummary();
}

function renderDebts() { renderDebtFilterTags(); renderDebtTable(); renderDebtSummary(); }

function renderDebtTable() {
  const table = document.getElementById('debt-table-body');
  const filtered = activeDebtFilter === 'Tümü' ? data.debts : data.debts.filter(d => d.owner === activeDebtFilter);
  const pct = d => Math.round((d.totalInstallments - d.remainingInstallments) / d.totalInstallments * 100);

  if (filtered.length === 0) {
    table.innerHTML = '<tr><td colspan="6" class="empty-state">Kayıtlı borç bulunamadı.</td></tr>';
    return;
  }

  table.innerHTML = `
    <thead><tr><th>Borç Detayı</th><th>Sahibi</th><th>Aylık Taksit</th><th>Kalan</th><th>Bitiş</th><th></th></tr></thead>
    <tbody>
      ${filtered.map(d => {
        const p = pct(d);
        const oc = ownerColors[d.owner] || { color: '#a1a1aa', bg: '#27272a' };
        const badgeClass = d.remainingInstallments > 18 ? 'badge-red' : d.remainingInstallments > 9 ? 'badge-yellow' : 'badge-green';
        return `
        <tr>
          <td>
            <div style="font-weight:600;font-size:14px;color:var(--text-primary);margin-bottom:4px;">${d.name}</div>
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:6px;">${d.type}</div>
            <div class="progress" style="width:120px"><div class="progress-bar" style="width:${p}%; background:${p > 70 ? 'var(--green)' : p > 40 ? 'var(--yellow)' : 'var(--red)'}"></div></div>
          </td>
          <td>
            <div class="owner-cell">
              <div class="avatar" style="background:${oc.bg}; color:${oc.color}">${d.owner.charAt(0)}</div>
              <span style="font-size:13px;font-weight:600;color:${oc.color}">${d.owner}</span>
            </div>
          </td>
          <td><span style="font-weight:600;font-family:var(--mono);">${fmt(d.monthlyAmount)}</span></td>
          <td><span class="badge ${badgeClass}">${d.remainingInstallments} ay</span></td>
          <td style="font-size:12px; color:var(--text-secondary); font-family:var(--mono)">${endDate(d)}</td>
          <td>
            <div style="display:flex;gap:4px;justify-content:flex-end;">
              <button class="icon-btn" onclick="openEditDebt(${d.id})" title="Düzenle"><i class="fa-solid fa-pen"></i></button>
              <button class="icon-btn icon-btn-danger" onclick="deleteDebt(${d.id})" title="Sil"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        </tr>`;
      }).join('')}
    </tbody>
  `;
}

function renderDebtSummary() {
  const filtered = activeDebtFilter === 'Tümü' ? data.debts : data.debts.filter(d => d.owner === activeDebtFilter);
  document.getElementById('d-total').textContent = fmt(filtered.reduce((s, d) => s + d.remainingInstallments * d.monthlyAmount, 0));
  document.getElementById('d-monthly').textContent = fmt(filtered.reduce((s, d) => s + d.monthlyAmount, 0));
  document.getElementById('d-total-sub').textContent = activeDebtFilter === 'Tümü' ? 'Tüm yükümlülükler' : `${activeDebtFilter} - toplam borç`;
  document.getElementById('d-monthly-sub').textContent = activeDebtFilter === 'Tümü' ? 'Bu ay ödenmesi gereken' : `${activeDebtFilter} - aylık taksit`;
}

function openEditDebt(id) {
  const d = data.debts.find(x => x.id === id);
  if (!d) return;
  editingDebtId = id;
  document.getElementById('edit-debt-name').value = d.name;
  renderOwnerTags(d.owner);
  document.getElementById('edit-debt-type').value = d.type;
  document.getElementById('edit-debt-monthly').value = d.monthlyAmount;
  document.getElementById('edit-debt-remaining').value = d.remainingInstallments;
  document.getElementById('edit-debt-total').value = d.totalInstallments;
  document.getElementById('editDebtModal').classList.add('open');
}

function saveDebtEdit() {
  const name = document.getElementById('edit-debt-name').value.trim();
  const owner = document.getElementById('edit-debt-owner').value.trim();
  if (!name || !owner) return;

  if (editingDebtId) {
    const d = data.debts.find(x => x.id === editingDebtId);
    if (!d) return;
    d.name = name; d.owner = owner;
    d.type = document.getElementById('edit-debt-type').value;
    d.monthlyAmount = parseInt(document.getElementById('edit-debt-monthly').value) || 0;
    d.remainingInstallments = parseInt(document.getElementById('edit-debt-remaining').value) || 0;
    d.totalInstallments = parseInt(document.getElementById('edit-debt-total').value) || 0;
  } else {
    data.debts.push({
      id: nextId(data.debts), owner, name,
      type: document.getElementById('edit-debt-type').value || 'Taksit',
      totalInstallments: parseInt(document.getElementById('edit-debt-total').value) || 12,
      remainingInstallments: parseInt(document.getElementById('edit-debt-remaining').value) || 12,
      monthlyAmount: parseInt(document.getElementById('edit-debt-monthly').value) || 0,
      startDate: data.currentMonth
    });
  }
  saveData(); closeModal('editDebtModal'); renderDebts();
}

function openAddDebt() {
  editingDebtId = null;
  document.getElementById('edit-debt-name').value = '';
  renderOwnerTags('');
  document.getElementById('edit-debt-type').value = '';
  document.getElementById('edit-debt-monthly').value = '';
  document.getElementById('edit-debt-remaining').value = '';
  document.getElementById('edit-debt-total').value = '';
  document.getElementById('editDebtModal').classList.add('open');
}

function deleteDebt(id) {
  data.debts = data.debts.filter(x => x.id !== id);
  saveData(); renderDebts();
}

// ========== TIMELINE ==========
function renderTimeline() {
  const now = new Date();
  const withEnd = data.debts.map(d => {
    const end = new Date(now);
    end.setMonth(end.getMonth() + d.remainingInstallments);
    return { ...d, endDate: end };
  }).sort((a, b) => a.endDate - b.endDate);

  const container = document.getElementById('timeline-content');
  const totalMonthly = data.debts.reduce((s, d) => s + d.monthlyAmount, 0);

  if (withEnd.length === 0) {
    container.innerHTML = '<div class="empty-state">Tüm borçlar bitmiş harika! 🎉</div>';
    renderProjectionChart(withEnd);
    return;
  }

  container.innerHTML = withEnd.map((m, i) => {
    const dotClass = m.remainingInstallments <= 2 ? 'tl-dot-soon' : m.remainingInstallments === 0 ? 'tl-dot-done' : 'tl-dot-future';
    const dateStr = m.endDate.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
    return `
      <div class="tl-item">
        <div class="tl-dot ${dotClass}">${m.remainingInstallments === 0 ? '<i class="fa-solid fa-check"></i>' : i + 1}</div>
        <div class="tl-title" style="color:${m.remainingInstallments <= 2 ? 'var(--yellow)' : 'var(--text-primary)'}">
          ${m.name} <span style="color:var(--text-muted); font-size:12px; font-weight:500;">(${m.owner})</span>
        </div>
        <div class="tl-meta">${dateStr} · ${m.remainingInstallments} ay kaldı · ${fmt(m.monthlyAmount)}/ay</div>
        ${m.remainingInstallments <= 6 ? `<div class="tl-highlight"><div class="tl-highlight-text"><i class="fa-solid fa-bolt"></i> Bu bitince aylık ${fmt(m.monthlyAmount)} serbest kalıyor!</div></div>` : ''}
      </div>`;
  }).join('');

  if (withEnd.length > 0) {
    const lastEnd = withEnd[withEnd.length - 1];
    container.innerHTML += `
      <div class="tl-item">
        <div class="tl-dot tl-dot-star"><i class="fa-solid fa-star"></i></div>
        <div class="tl-title" style="color:var(--accent)">FİNANSAL ÖZGÜRLÜK 🎉</div>
        <div class="tl-meta">${lastEnd.endDate.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}</div>
        <div class="tl-highlight"><div class="tl-highlight-text"><i class="fa-solid fa-rocket"></i> Aylık ${fmt(totalMonthly)} tamamen serbest kalacak!</div></div>
      </div>`;
  }
  renderProjectionChart(withEnd);
}

function renderProjectionChart(debtsSorted) {
  const ctx = document.getElementById('projectionChart').getContext('2d');
  if (window._projChart) window._projChart.destroy();
  const now = new Date();
  const labels = [], burdens = [];
  for (let i = 0; i <= 36; i++) {
    const m = new Date(now); m.setMonth(m.getMonth() + i);
    labels.push(m.toLocaleDateString('tr-TR', { month: 'short', year: '2-digit' }));
    let burden = 0;
    debtsSorted.forEach(d => { if (i < d.remainingInstallments) burden += d.monthlyAmount; });
    burdens.push(burden);
  }
  window._projChart = new Chart(ctx, {
    type: 'line',
    data: { labels, datasets: [{ label: 'Aylık Taksit Yükü', data: burdens, borderColor: '#a78bfa', backgroundColor: 'rgba(167,139,250,0.1)', tension: 0.3, fill: true, pointRadius: 3, pointBackgroundColor: '#8b5cf6', borderWidth: 2 }] },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { backgroundColor: '#27272a', titleFont: { family: 'Inter', size: 13 }, bodyFont: { family: 'JetBrains Mono', size: 13 }, callbacks: { label: c => ` ${c.parsed.y.toLocaleString('tr-TR')} ₺/ay` } } },
      scales: {
        x: { ticks: { color: '#a1a1aa', font: { family: 'JetBrains Mono', size: 10 }, maxTicksLimit: 8 }, grid: { color: '#27272a' } },
        y: { ticks: { color: '#a1a1aa', font: { family: 'JetBrains Mono', size: 10 }, callback: v => v.toLocaleString('tr-TR') + ' ₺' }, grid: { color: '#27272a' } }
      }
    }
  });
}

// ========== MUTFAK HAVUZU ==========
function renderMutfak() {
  const md = getMonthData();
  const totalBudget = md.poolBudget !== undefined ? md.poolBudget : data.foodBudget;
  const memberCount = data.members.length;
  const defaultPerPerson = memberCount > 0 ? Math.round(totalBudget / memberCount) : 0;

  if (!md.poolPayments) md.poolPayments = {};
  if (!md.poolTargets) md.poolTargets = {};

  data.members.forEach(m => { if (md.poolPayments[m] === undefined) md.poolPayments[m] = 0; });

  const totalPaid = data.members.reduce((s, m) => s + (md.poolPayments[m] || 0), 0);
  const totalExpected = data.members.reduce((s, m) => s + (md.poolTargets[m] !== undefined ? md.poolTargets[m] : defaultPerPerson), 0);

  document.getElementById('pool-total-budget').textContent = fmt(totalBudget);
  document.getElementById('pool-total-paid').textContent = fmt(totalPaid);
  document.getElementById('pool-total-remaining').textContent = fmt(Math.max(0, totalExpected - totalPaid));
  
  const rowsContainer = document.getElementById('pool-member-rows');
  if (data.members.length === 0) {
    rowsContainer.innerHTML = '<div class="empty-state">Havuza dahil kişi yok. Yukarıdan ekleyebilirsin.</div>';
    return;
  }

  rowsContainer.innerHTML = data.members.map((m, i) => {
    const oc = ownerColors[m] || { color: '#a1a1aa', bg: '#27272a' };
    const paid = md.poolPayments[m] || 0;
    const required = md.poolTargets[m] !== undefined ? md.poolTargets[m] : defaultPerPerson;
    const remaining = Math.max(0, required - paid);
    const pct = required > 0 ? Math.min(100, Math.round(paid / required * 100)) : 0;
    const done = remaining <= 0;
    return `
      <div class="pool-row">
        <div class="pool-avatar" style="background:${oc.bg};color:${oc.color}">${m.charAt(0)}</div>
        <div class="pool-info">
          <div class="pool-name">${m}</div>
          <div class="pool-pct">${pct}% ödendi</div>
          <div class="progress" style="width:140px"><div class="progress-bar" style="width:${pct}%;background:${done ? 'var(--green)' : pct > 50 ? 'var(--yellow)' : 'var(--red)'}"></div></div>
        </div>
        <div class="pool-stats">
          <div class="pool-stat"><div class="pool-stat-label">Gereken</div><div class="pool-stat-value text-muted">${fmt(required)}</div></div>
          <div class="pool-stat"><div class="pool-stat-label">Ödedi</div><div class="pool-stat-value text-green">${fmt(paid)}</div></div>
          <div class="pool-stat"><div class="pool-stat-label">Kalan</div><div class="pool-stat-value ${done ? 'text-green' : 'text-red'}">${done ? '<i class="fa-solid fa-check"></i> Tamam' : fmt(remaining)}</div></div>
        </div>
        <div style="display:flex;gap:4px; margin-left:12px;">
          <button class="icon-btn" onclick="openEditPool('${m}', ${required}, ${paid})" title="Düzenle"><i class="fa-solid fa-pen"></i></button>
          <button class="icon-btn icon-btn-danger" onclick="deletePoolMember('${m}')" title="Sil"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>`;
  }).join('');
}

function openEditPool(member, required, paid) {
  editingPoolMember = member;
  document.getElementById('edit-pool-member').value = member;
  document.getElementById('edit-pool-required').value = required;
  document.getElementById('edit-pool-paid').value = paid;
  document.getElementById('editPoolModal').classList.add('open');
}

function savePoolEdit() {
  if (!editingPoolMember) return;
  const md = getMonthData();
  if (!md.poolPayments) md.poolPayments = {};
  if (!md.poolTargets) md.poolTargets = {};
  
  md.poolTargets[editingPoolMember] = parseInt(document.getElementById('edit-pool-required').value) || 0;
  md.poolPayments[editingPoolMember] = parseInt(document.getElementById('edit-pool-paid').value) || 0;
  
  saveData(); closeModal('editPoolModal'); renderMutfak();
}

function openEditPoolBudget() {
  const md = getMonthData();
  const totalBudget = md.poolBudget !== undefined ? md.poolBudget : data.foodBudget;
  document.getElementById('edit-pool-budget-amount').value = totalBudget;
  document.getElementById('editPoolBudgetModal').classList.add('open');
}

function savePoolBudget() {
  const md = getMonthData();
  const newBudget = parseInt(document.getElementById('edit-pool-budget-amount').value);
  if (!isNaN(newBudget) && newBudget >= 0) {
    md.poolBudget = newBudget;
  }
  saveData();
  closeModal('editPoolBudgetModal');
  renderMutfak();
}

function openAddPoolMember() {
  document.getElementById('new-pool-member-name').value = '';
  document.getElementById('addPoolMemberModal').classList.add('open');
}

function saveNewPoolMember() {
  const name = document.getElementById('new-pool-member-name').value.trim();
  if (!name || data.members.includes(name)) return;
  data.members.push(name);
  const md = getMonthData();
  if (!md.poolPayments) md.poolPayments = {};
  md.poolPayments[name] = 0;
  saveData(); closeModal('addPoolMemberModal'); renderMutfak();
}

function deletePoolMember(name) {
  data.members = data.members.filter(m => m !== name);
  Object.keys(data.monthlyData).forEach(key => {
    if (data.monthlyData[key].poolPayments) delete data.monthlyData[key].poolPayments[name];
  });
  saveData(); renderMutfak();
}

// ========== INIT ==========
function initAppReady() {
  const now = new Date();
  document.getElementById('headerDate').innerHTML = now.toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric', month: 'short' }) + ' <br> ' + now.getFullYear();
  if (!data.currentMonth) data.currentMonth = makeMonthKey(now);
  updateMonthDisplay();
  renderDashboard();
}

initFirebaseAndLoad();
