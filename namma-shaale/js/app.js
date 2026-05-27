// ============================================================
// app.js  –  Namma-Shaale Inventory App Logic
// ============================================================

// ---- Category Emoji Map ----
const CAT_EMOJI = {
  'Lab Equipment': '🔬',
  'Sports Kit': '⚽',
  'Technology': '💻',
  'Furniture': '🪑',
  'Library': '📚',
};

// ---- Utility ----
function fmt(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}
function relTime(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return fmt(iso);
}
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.add('hidden'), 2500);
}

// ---- Navigation ----
let currentPage = 'dashboard';
function navigateTo(page) {
  // deactivate all
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelectorAll('.bn-btn').forEach(b => b.classList.remove('active'));

  const el = document.getElementById(`page-${page}`);
  if (el) el.classList.add('active');
  document.querySelectorAll(`[data-page="${page}"]`).forEach(n => n.classList.add('active'));

  const titles = {
    'dashboard': 'Dashboard',
    'asset-register': 'Asset Register',
    'health-check': 'Health Check',
    'issue-log': 'Issue Log',
    'repair-requests': 'Repair Requests',
    'summary-report': 'Summary Report',
  };
  document.getElementById('pageTitle').textContent = titles[page] || page;

  currentPage = page;
  closeSidebar();

  // render page
  switch (page) {
    case 'dashboard': renderDashboard(); break;
    case 'asset-register': renderAssetRegister(); break;
    case 'health-check': renderHealthCheck(); break;
    case 'issue-log': renderIssueLog(); break;
    case 'repair-requests': renderRepairRequests(); break;
    case 'summary-report': renderSummaryReport(); break;
  }
}

// ---- Sidebar ----
function openSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('overlay').classList.remove('hidden');
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('overlay').classList.add('hidden');
}

// ---- DASHBOARD ----
function renderDashboard() {
  const assets = DB.getAssets();
  const total = assets.length;
  const working = assets.filter(a => a.condition === 'Working').length;
  const repair = assets.filter(a => a.condition === 'Needs Repair').length;
  const broken = assets.filter(a => a.condition === 'Broken').length;

  animateNum('statTotal', total);
  animateNum('statWorking', working);
  animateNum('statRepair', repair);
  animateNum('statBroken', broken);

  const activity = DB.getActivity();
  const container = document.getElementById('recentActivity');
  if (activity.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">📭</div><h4>No activity yet</h4><p>Actions will appear here</p></div>`;
    return;
  }
  container.innerHTML = activity.slice(0, 5).map(a => `
    <div class="activity-item">
      <div class="activity-dot ${a.type}"></div>
      <div>
        <div class="activity-text">${a.text}</div>
        <div class="activity-time">${relTime(a.time)}</div>
      </div>
    </div>
  `).join('');
}

function animateNum(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  let cur = 0;
  const step = Math.ceil(target / 20);
  const t = setInterval(() => {
    cur = Math.min(cur + step, target);
    el.textContent = cur;
    if (cur >= target) clearInterval(t);
  }, 30);
}

// ---- ASSET REGISTER ----
let editingAssetId = null;

function renderAssetRegister(filter = '') {
  let assets = DB.getAssets();
  const search = (document.getElementById('assetSearch')?.value || '').toLowerCase();
  const cat = document.getElementById('categoryFilter')?.value || '';

  if (search) assets = assets.filter(a => a.name.toLowerCase().includes(search) || (a.serial||'').toLowerCase().includes(search));
  if (cat) assets = assets.filter(a => a.category === cat);

  const list = document.getElementById('assetList');
  if (assets.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">📦</div><h4>No assets found</h4><p>Add your first asset using the button above</p></div>`;
    return;
  }
  list.innerHTML = assets.map(a => `
    <div class="asset-card" data-id="${a.id}">
      <div class="asset-thumb">${CAT_EMOJI[a.category] || '📦'}</div>
      <div class="asset-info">
        <div class="asset-name">${a.name}</div>
        <div class="asset-serial">${a.serial || 'No serial'}</div>
        <div class="asset-cat">${a.category}</div>
        <div class="asset-actions">
          <button class="asset-edit-btn" data-id="${a.id}">✏️ Edit</button>
          <button class="asset-del-btn" data-id="${a.id}">🗑️ Delete</button>
        </div>
      </div>
      <span class="condition-badge ${a.condition}">${condIcon(a.condition)} ${a.condition}</span>
    </div>
  `).join('');

  list.querySelectorAll('.asset-edit-btn').forEach(btn => {
    btn.addEventListener('click', e => { e.stopPropagation(); openEditAsset(btn.dataset.id); });
  });
  list.querySelectorAll('.asset-del-btn').forEach(btn => {
    btn.addEventListener('click', e => { e.stopPropagation(); deleteAsset(btn.dataset.id); });
  });
}

function condIcon(c) {
  if (c === 'Working') return '✅';
  if (c === 'Needs Repair') return '⚠️';
  if (c === 'Broken') return '❌';
  return '';
}

function openAddAsset() {
  editingAssetId = null;
  document.getElementById('assetModalTitle').textContent = 'Add New Asset';
  document.getElementById('assetName').value = '';
  document.getElementById('assetSerial').value = '';
  document.getElementById('assetCategory').value = 'Lab Equipment';
  document.getElementById('assetNotes').value = '';
  document.getElementById('photoPreview').classList.add('hidden');
  document.getElementById('photoPreview').src = '';
  setConditionPill('Working');
  document.getElementById('addAssetModal').classList.remove('hidden');
}

function openEditAsset(id) {
  const asset = DB.getAssets().find(a => a.id === id);
  if (!asset) return;
  editingAssetId = id;
  document.getElementById('assetModalTitle').textContent = 'Edit Asset';
  document.getElementById('assetName').value = asset.name;
  document.getElementById('assetSerial').value = asset.serial || '';
  document.getElementById('assetCategory').value = asset.category;
  document.getElementById('assetNotes').value = asset.notes || '';
  if (asset.photo) {
    document.getElementById('photoPreview').src = asset.photo;
    document.getElementById('photoPreview').classList.remove('hidden');
  } else {
    document.getElementById('photoPreview').classList.add('hidden');
  }
  setConditionPill(asset.condition);
  document.getElementById('addAssetModal').classList.remove('hidden');
}

function setConditionPill(condition) {
  document.querySelectorAll('.pill[data-condition]').forEach(p => {
    p.classList.toggle('active', p.dataset.condition === condition);
  });
}

function getSelectedCondition() {
  const active = document.querySelector('.pill[data-condition].active');
  return active ? active.dataset.condition : 'Working';
}

function saveAsset() {
  const name = document.getElementById('assetName').value.trim();
  if (!name) { showToast('⚠️ Item name is required'); return; }
  const asset = {
    name,
    serial: document.getElementById('assetSerial').value.trim(),
    category: document.getElementById('assetCategory').value,
    condition: getSelectedCondition(),
    notes: document.getElementById('assetNotes').value.trim(),
    photo: document.getElementById('photoPreview').src || '',
  };
  if (editingAssetId) {
    DB.updateAsset(editingAssetId, asset);
    DB.logActivity(`Updated: ${name} → ${asset.condition}`, asset.condition === 'Working' ? 'green' : asset.condition === 'Broken' ? 'red' : 'yellow');
    showToast('✅ Asset updated');
  } else {
    DB.addAsset(asset);
    DB.logActivity(`Added: ${name} (${asset.category})`, 'blue');
    showToast('✅ Asset added');
  }
  document.getElementById('addAssetModal').classList.add('hidden');
  renderAssetRegister();
}

function deleteAsset(id) {
  const asset = DB.getAssets().find(a => a.id === id);
  if (!asset) return;
  if (!confirm(`Delete "${asset.name}"?`)) return;
  DB.deleteAsset(id);
  DB.logActivity(`Deleted: ${asset.name}`, 'red');
  showToast('🗑️ Asset deleted');
  renderAssetRegister();
}

// ---- HEALTH CHECK ----
let healthUpdates = {};

function renderHealthCheck() {
  healthUpdates = {};
  const assets = DB.getAssets();
  document.getElementById('totalCheckable').textContent = assets.length;
  updateHealthProgress();

  const list = document.getElementById('healthList');
  if (assets.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">💊</div><h4>No assets to check</h4><p>Add assets first</p></div>`;
    return;
  }
  list.innerHTML = assets.map(a => `
    <div class="health-item" data-id="${a.id}">
      <div>
        <div class="health-item-name">${CAT_EMOJI[a.category] || '📦'} ${a.name}</div>
        <div class="health-item-cat">${a.category}</div>
      </div>
      <div class="health-pills">
        <button class="health-pill ${a.condition === 'Working' ? 'selected' : ''}" data-id="${a.id}" data-cond="Working">✅</button>
        <button class="health-pill ${a.condition === 'Needs Repair' ? 'selected' : ''}" data-id="${a.id}" data-cond="Needs Repair">⚠️</button>
        <button class="health-pill ${a.condition === 'Broken' ? 'selected' : ''}" data-id="${a.id}" data-cond="Broken">❌</button>
      </div>
    </div>
  `).join('');

  list.querySelectorAll('.health-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      const id = pill.dataset.id;
      const cond = pill.dataset.cond;
      // deselect siblings
      document.querySelectorAll(`.health-pill[data-id="${id}"]`).forEach(p => p.classList.remove('selected'));
      pill.classList.add('selected');
      healthUpdates[id] = cond;
      updateHealthProgress();
    });
  });
}

function updateHealthProgress() {
  const total = DB.getAssets().length;
  const done = Object.keys(healthUpdates).length;
  document.getElementById('checkedCount').textContent = done;
  const pct = total > 0 ? (done / total) * 100 : 0;
  document.getElementById('healthProgress').style.width = pct + '%';
}

function completeHealthCheck() {
  if (Object.keys(healthUpdates).length === 0) { showToast('⚠️ Update at least one item'); return; }
  Object.entries(healthUpdates).forEach(([id, cond]) => DB.updateAsset(id, { condition: cond }));
  const n = Object.keys(healthUpdates).length;
  DB.logActivity(`Health Check: ${n} items updated`, 'green');
  showToast(`✅ Health Check saved – ${n} items updated`);
  healthUpdates = {};
  renderHealthCheck();
}

// ---- ISSUE LOG ----
function renderIssueLog() {
  const issues = DB.getIssues();
  const list = document.getElementById('issueList');
  if (issues.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">📋</div><h4>No issues logged</h4><p>Tap "Log Issue" to record a problem</p></div>`;
    return;
  }
  list.innerHTML = [...issues].reverse().map(i => `
    <div class="issue-card">
      <div class="issue-title">📋 ${i.description}</div>
      <div class="issue-asset">${i.assetName}</div>
      <div class="issue-meta">
        <span>📅 ${i.date || fmt(i.createdAt)}</span>
        ${i.reason ? `<span>💬 ${i.reason}</span>` : ''}
      </div>
    </div>
  `).join('');
}

function openAddIssue() {
  // populate asset select
  const sel = document.getElementById('issueAsset');
  const assets = DB.getAssets();
  sel.innerHTML = assets.length === 0
    ? '<option value="">No assets</option>'
    : assets.map(a => `<option value="${a.id}">${a.name}</option>`).join('');
  document.getElementById('issueDesc').value = '';
  document.getElementById('issueReason').value = '';
  document.getElementById('issueDate').value = new Date().toISOString().split('T')[0];
  document.getElementById('addIssueModal').classList.remove('hidden');
}

function saveIssue() {
  const desc = document.getElementById('issueDesc').value.trim();
  if (!desc) { showToast('⚠️ Description is required'); return; }
  const assetId = document.getElementById('issueAsset').value;
  const asset = DB.getAssets().find(a => a.id === assetId);
  DB.addIssue({
    description: desc,
    assetId,
    assetName: asset ? asset.name : 'Unknown',
    reason: document.getElementById('issueReason').value.trim(),
    date: document.getElementById('issueDate').value,
  });
  DB.logActivity(`Issue logged: ${desc}`, 'yellow');
  showToast('✅ Issue logged');
  document.getElementById('addIssueModal').classList.add('hidden');
  renderIssueLog();
}

// ---- REPAIR REQUESTS ----
function renderRepairRequests() {
  const broken = DB.getAssets().filter(a => a.condition === 'Needs Repair' || a.condition === 'Broken');
  const list = document.getElementById('repairList');
  if (broken.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">🔧</div><h4>No repair requests</h4><p>All assets are in working condition!</p></div>`;
    return;
  }
  list.innerHTML = broken.map(a => `
    <div class="repair-card">
      <div class="repair-info">
        <div class="repair-name">${CAT_EMOJI[a.category] || '📦'} ${a.name}</div>
        <div class="repair-serial">${a.serial || 'No serial'}</div>
        ${a.notes ? `<div style="font-size:0.78rem;color:#718096;margin-top:4px;">${a.notes}</div>` : ''}
      </div>
      <span class="condition-badge ${a.condition}">${condIcon(a.condition)} ${a.condition}</span>
    </div>
  `).join('');
}

function shareRepairList() {
  const broken = DB.getAssets().filter(a => a.condition === 'Needs Repair' || a.condition === 'Broken');
  if (broken.length === 0) { showToast('No repair items to share'); return; }
  const txt = `NAMMA-SHAALE REPAIR REQUEST\n${new Date().toLocaleDateString('en-IN')}\n\n` +
    broken.map((a, i) => `${i+1}. ${a.name} [${a.serial || 'N/A'}] – ${a.condition}\n   ${a.notes || ''}`).join('\n');
  if (navigator.share) {
    navigator.share({ title: 'Repair Requests', text: txt }).catch(() => {});
  } else {
    navigator.clipboard.writeText(txt).then(() => showToast('📋 Copied to clipboard'));
  }
}

// ---- SUMMARY REPORT ----
function renderSummaryReport() {
  const assets = DB.getAssets();
  const total = assets.length;
  const working = assets.filter(a => a.condition === 'Working').length;
  const repair = assets.filter(a => a.condition === 'Needs Repair').length;
  const broken = assets.filter(a => a.condition === 'Broken').length;

  document.getElementById('rTotal').textContent = total;
  document.getElementById('rWorking').textContent = working;
  document.getElementById('rRepair').textContent = repair;
  document.getElementById('rBroken').textContent = broken;
  document.getElementById('reportDate').textContent = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

  // Bar chart
  const maxVal = Math.max(total, 1);
  const bars = [
    { label: 'Total', val: total, cls: 'blue' },
    { label: 'Working', val: working, cls: 'green' },
    { label: 'Repair', val: repair, cls: 'yellow' },
    { label: 'Broken', val: broken, cls: 'red' },
  ];
  document.getElementById('reportChart').innerHTML = bars.map(b => `
    <div class="chart-bar-wrap">
      <div class="chart-bar ${b.cls}" style="height:${Math.max((b.val/maxVal)*70, 4)}px"></div>
      <div class="chart-label">${b.label}<br/><strong>${b.val}</strong></div>
    </div>
  `).join('');

  // Category breakdown
  const cats = {};
  assets.forEach(a => { cats[a.category] = (cats[a.category] || 0) + 1; });
  const catHtml = Object.entries(cats).sort((a,b) => b[1]-a[1]).map(([cat, cnt]) => `
    <div class="report-cat-row">
      <span class="report-cat-name">${CAT_EMOJI[cat] || '📦'} ${cat}</span>
      <span class="report-cat-num">${cnt}</span>
    </div>
  `).join('');
  document.getElementById('reportCategoryBreakdown').innerHTML = `
    <div class="report-section-title">Category Breakdown</div>
    ${catHtml || '<div style="color:#718096;font-size:0.85rem">No assets yet</div>'}
  `;
}

function shareReport() {
  const assets = DB.getAssets();
  const total = assets.length;
  const working = assets.filter(a => a.condition === 'Working').length;
  const repair = assets.filter(a => a.condition === 'Needs Repair').length;
  const broken = assets.filter(a => a.condition === 'Broken').length;
  const txt = `NAMMA-SHAALE INVENTORY SUMMARY\n${new Date().toLocaleDateString('en-IN')}\n\n` +
    `Total Assets: ${total}\n✅ Working: ${working}\n⚠️ Needs Repair: ${repair}\n❌ Broken: ${broken}\n\n` +
    `Generated by Namma-Shaale Digital Asset Auditor`;
  if (navigator.share) {
    navigator.share({ title: 'Asset Summary', text: txt }).catch(() => {});
  } else {
    navigator.clipboard.writeText(txt).then(() => showToast('📋 Report copied!'));
  }
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {

  // Splash
  setTimeout(() => {
    document.getElementById('splash').classList.add('fade-out');
    setTimeout(() => {
      document.getElementById('splash').classList.add('hidden');
      document.getElementById('app').classList.remove('hidden');
      navigateTo('dashboard');
    }, 500);
  }, 1500);

  // Sidebar toggle
  document.getElementById('menuBtn').addEventListener('click', openSidebar);
  document.getElementById('overlay').addEventListener('click', closeSidebar);

  // Nav items (sidebar)
  document.querySelectorAll('.nav-item[data-page]').forEach(item => {
    item.addEventListener('click', () => navigateTo(item.dataset.page));
  });

  // Bottom nav
  document.querySelectorAll('.bn-btn[data-page]').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.page));
  });

  // Quick action buttons
  document.querySelectorAll('.qa-btn[data-page]').forEach(btn => {
    btn.addEventListener('click', () => {
      navigateTo(btn.dataset.page);
      if (btn.dataset.action === 'add') {
        setTimeout(() => {
          if (btn.dataset.page === 'asset-register') openAddAsset();
          if (btn.dataset.page === 'issue-log') openAddIssue();
        }, 300);
      }
    });
  });

  // Link buttons
  document.querySelectorAll('.link-btn[data-page]').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.page));
  });

  // Asset Register
  document.getElementById('addAssetBtn')?.addEventListener('click', openAddAsset);
  document.getElementById('closeAssetModal')?.addEventListener('click', () => document.getElementById('addAssetModal').classList.add('hidden'));
  document.getElementById('saveAssetBtn')?.addEventListener('click', saveAsset);
  document.getElementById('assetSearch')?.addEventListener('input', () => renderAssetRegister());
  document.getElementById('categoryFilter')?.addEventListener('change', () => renderAssetRegister());

  // Condition pills
  document.querySelectorAll('.pill[data-condition]').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.pill[data-condition]').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
    });
  });

  // Photo upload
  document.getElementById('photoUpload')?.addEventListener('click', () => document.getElementById('photoInput').click());
  document.getElementById('photoInput')?.addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      document.getElementById('photoPreview').src = ev.target.result;
      document.getElementById('photoPreview').classList.remove('hidden');
    };
    reader.readAsDataURL(file);
  });

  // Health Check
  document.getElementById('completeHealthBtn')?.addEventListener('click', completeHealthCheck);

  // Issue Log
  document.getElementById('addIssueBtn')?.addEventListener('click', openAddIssue);
  document.getElementById('closeIssueModal')?.addEventListener('click', () => document.getElementById('addIssueModal').classList.add('hidden'));
  document.getElementById('saveIssueBtn')?.addEventListener('click', saveIssue);

  // Repair Requests
  document.getElementById('shareRepairBtn')?.addEventListener('click', shareRepairList);

  // Summary Report
  document.getElementById('shareReportBtn')?.addEventListener('click', shareReport);
  document.getElementById('printReportBtn')?.addEventListener('click', () => window.print());

  // Notification bell
  document.getElementById('notifBtn')?.addEventListener('click', () => {
    const broken = DB.getAssets().filter(a => a.condition !== 'Working').length;
    showToast(broken > 0 ? `🔔 ${broken} assets need attention` : '🔔 All assets are in good condition');
  });

});
