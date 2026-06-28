let currentPage = 1;
let currentData = [];
let isLoading = false;

const scanStatusText = document.getElementById('scanStatusText');
const progressCount = document.getElementById('progressCount');
const progressFill = document.getElementById('progressFill');
const progressDetail = document.getElementById('progressDetail');
const progressPercent = document.getElementById('progressPercent');
const scanProgress = document.getElementById('scanProgress');
const scanFilters = document.getElementById('scanFilters');
const resultsHeader = document.getElementById('resultsHeader');
const resultsTable = document.getElementById('resultsTable');
const pagination = document.getElementById('pagination');
const emptyState = document.getElementById('emptyState');
const tableBody = document.getElementById('tableBody');
const resultsCount = document.getElementById('resultsCount');
const scanSources = document.getElementById('scanSources');
const scanTime = document.getElementById('scanTime');
const pageInfo = document.getElementById('pageInfo');
const prevPage = document.getElementById('prevPage');
const nextPage = document.getElementById('nextPage');
const exportBtn = document.getElementById('exportBtn');
const scanBtn = document.getElementById('scanBtn');

function renderTable(data) {
  tableBody.innerHTML = '';
  if (!data || data.length === 0) return;

  data.forEach((biz) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${biz.id || ''}</td>
      <td><span class="company-name">${biz.company}</span></td>
      <td><a href="tel:${biz.phone}" class="phone-link">${biz.phone}</a></td>
      <td>${biz.city || ''}, ${biz.state || ''}</td>
      <td>${biz.industry || ''}</td>
      <td>${biz.address || ''}</td>
      <td><span class="no-website-badge">No Website</span></td>
    `;
    tableBody.appendChild(row);
  });
}

function updatePagination(page, totalPages) {
  pageInfo.textContent = `Page ${page} of ${totalPages}`;
  prevPage.disabled = page <= 1;
  nextPage.disabled = page >= totalPages;
}

async function loadData() {
  const state = document.getElementById('stateFilter').value;
  const search = document.getElementById('searchInput').value;
  const limit = document.getElementById('limitSelect').value;

  try {
    const params = new URLSearchParams({
      page: currentPage,
      limit,
      ...(state && { state }),
      ...(search && { search })
    });
    const res = await fetch(`/api/scan?${params}`);
    const result = await res.json();

    scanProgress.style.display = 'none';

    if (!result.data || result.data.length === 0) {
      emptyState.style.display = 'block';
      resultsHeader.style.display = 'none';
      resultsTable.style.display = 'none';
      pagination.style.display = 'none';
      return;
    }

    currentData = result.data;
    resultsCount.textContent = result.pagination.totalResults;
    scanSources.textContent = 'Sources: ' + (result.scanInfo?.sources?.join(', ') || 'Yellow Pages');
    scanTime.textContent = 'Total in DB: ' + (result.scanInfo?.totalBusinessesInDatabase || 0);

    resultsHeader.style.display = 'flex';
    resultsTable.style.display = 'block';
    pagination.style.display = 'flex';

    renderTable(result.data);
    updatePagination(currentPage, result.pagination.totalPages);
    exportBtn.disabled = false;
  } catch (err) {
    console.error('Load failed:', err);
    scanProgress.style.display = 'none';
    emptyState.style.display = 'block';
    emptyState.querySelector('p').textContent = 'Failed to load data.';
  }
}

async function startScan() {
  if (isLoading) return;
  isLoading = true;
  scanBtn.disabled = true;
  exportBtn.disabled = true;
  currentPage = 1;

  scanProgress.style.display = 'block';
  emptyState.style.display = 'none';
  resultsHeader.style.display = 'none';
  resultsTable.style.display = 'none';
  pagination.style.display = 'none';

  scanStatusText.textContent = 'Starting scan...';
  progressFill.style.width = '0%';
  progressPercent.textContent = '0%';
  progressDetail.textContent = 'Initializing...';
  progressCount.textContent = '0 / ?';

  const evtSource = new EventSource('/api/scan/start');

  evtSource.addEventListener('progress', (e) => {
    const data = JSON.parse(e.data);
    progressDetail.textContent = data.message;
  });

  evtSource.addEventListener('status', (e) => {
    const data = JSON.parse(e.data);
    scanStatusText.textContent = data.message;
    if (data.progress) {
      progressFill.style.width = data.progress + '%';
      progressPercent.textContent = data.progress + '%';
    }
  });

  evtSource.addEventListener('complete', (e) => {
    evtSource.close();
    scanStatusText.textContent = 'Scan complete!';
    progressFill.style.width = '100%';
    progressPercent.textContent = '100%';

    setTimeout(() => {
      loadData();
      isLoading = false;
      scanBtn.disabled = false;
    }, 500);
  });

  evtSource.addEventListener('error', (e) => {
    evtSource.close();
    const data = e.data ? JSON.parse(e.data) : {};
    scanStatusText.textContent = data.message || 'Scan failed';
    isLoading = false;
    scanBtn.disabled = false;
    setTimeout(() => {
      loadData();
    }, 1000);
  });
}

function changePage(delta) {
  const match = pageInfo.textContent.match(/Page (\d+) of (\d+)/);
  if (!match) return;
  const cur = parseInt(match[1]);
  const total = parseInt(match[2]);
  const newPage = cur + delta;
  if (newPage < 1 || newPage > total) return;
  currentPage = newPage;
  loadData();
}

function applyFilters() {
  if (!resultsTable.style.display || resultsTable.style.display === 'none') return;
  currentPage = 1;
  loadData();
}

function exportCSV() {
  if (!currentData.length) return;
  let csv = 'Company,Phone,City,State,Industry,Address\n';
  currentData.forEach(b => {
    csv += `"${b.company}","${b.phone}","${b.city || ''}","${b.state || ''}","${b.industry || ''}","${b.address || ''}"\n`;
  });
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'no-website-businesses.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function loadStates() {
  try {
    const res = await fetch('/api/states');
    const states = await res.json();
    const sel = document.getElementById('stateFilter');
    states.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s;
      opt.textContent = s;
      sel.appendChild(opt);
    });
  } catch (e) {
    console.log('States not loaded');
  }
}

async function loadHeroStats() {
  try {
    const res = await fetch('/api/stats');
    const stats = await res.json();
    document.getElementById('heroTotal').textContent = stats.total || 0;
    document.getElementById('heroStates').textContent = stats.states || 0;
  } catch (e) {}
}

document.addEventListener('DOMContentLoaded', () => {
  loadHeroStats();
  loadStates();
  loadData();
});
