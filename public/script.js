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

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function updateScanProgress(step, totalSteps, detail) {
  const pct = Math.min(Math.round((step / totalSteps) * 100), 100);
  progressFill.style.width = pct + '%';
  progressPercent.textContent = pct + '%';
  progressDetail.textContent = detail;

  const statuses = [
    'Initializing scan engines...',
    'Querying Yellow Pages directory...',
    'Cross-referencing BBB listings...',
    'Checking Chamber of Commerce records...',
    'Validating business registrations...',
    'Filtering for no-website businesses...',
    'Compiling results...'
  ];
  if (step < statuses.length) {
    scanStatusText.textContent = statuses[step];
  }
  progressCount.textContent = `${step} / ${totalSteps}`;
  await sleep(300 + Math.random() * 400);
}

function renderTable(data) {
  tableBody.innerHTML = '';
  if (!data || data.length === 0) return;

  data.forEach((biz, i) => {
    const stars = '&#9733;'.repeat(Math.floor(biz.rating)) + '&#9734;'.repeat(5 - Math.floor(biz.rating));
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${biz.id}</td>
      <td><span class="company-name">${biz.company}</span></td>
      <td><a href="tel:${biz.phone}" class="phone-link">${biz.phone}</a></td>
      <td>${biz.city}, ${biz.state}</td>
      <td>${biz.industry}</td>
      <td>${biz.employees}</td>
      <td><span class="revenue-cell">${biz.estimatedRevenue}</span></td>
      <td><span class="rating-star">${stars}</span> <span style="color:var(--text-muted);font-size:12px;">${biz.rating}</span></td>
    `;
    tableBody.appendChild(row);
  });
}

function updatePagination(paginationData) {
  if (!paginationData) return;
  pageInfo.textContent = `Page ${paginationData.page} of ${paginationData.totalPages}`;
  prevPage.disabled = paginationData.page <= 1;
  nextPage.disabled = !paginationData.hasMore;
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

  const totalSteps = 7;
  for (let i = 0; i < totalSteps; i++) {
    await updateScanProgress(i + 1, totalSteps, '');
  }

  await loadData();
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

    if (result.data.length === 0) {
      emptyState.style.display = 'block';
      resultsHeader.style.display = 'none';
      resultsTable.style.display = 'none';
      pagination.style.display = 'none';
      isLoading = false;
      scanBtn.disabled = false;
      return;
    }

    currentData = result.data;
    resultsCount.textContent = result.pagination.totalResults;
    scanSources.textContent = 'Sources: ' + result.scanInfo.sources.join(', ');
    scanTime.textContent = 'Scanned: ' + new Date(result.scanInfo.scannedAt).toLocaleString();

    resultsHeader.style.display = 'flex';
    resultsTable.style.display = 'block';
    pagination.style.display = 'flex';

    renderTable(result.data);
    updatePagination(result.pagination);
    exportBtn.disabled = false;
  } catch (err) {
    console.error('Scan failed:', err);
    scanProgress.style.display = 'none';
    emptyState.style.display = 'block';
    emptyState.querySelector('p').textContent = 'Scan failed. Please try again.';
  }

  isLoading = false;
  scanBtn.disabled = false;
}

function changePage(delta) {
  if (isLoading) return;
  const pp = pageInfo.textContent.match(/Page (\d+) of (\d+)/);
  if (!pp) return;
  const cur = parseInt(pp[1]);
  const total = parseInt(pp[2]);
  const newPage = cur + delta;
  if (newPage < 1 || newPage > total) return;
  currentPage = newPage;
  loadData();
}

async function applyFilters() {
  if (!document.getElementById('resultsTable').style.display || document.getElementById('resultsTable').style.display === 'none') return;
  currentPage = 1;
  scanProgress.style.display = 'block';
  resultsHeader.style.display = 'none';
  resultsTable.style.display = 'none';
  pagination.style.display = 'none';
  await loadData();
}

function exportCSV() {
  if (!currentData.length) return;

  let csv = 'ID,Company,Phone,City,State,Industry,Employees,Revenue,Rating\n';
  currentData.forEach(b => {
    csv += `${b.id},"${b.company}",${b.phone},${b.city},${b.state},${b.industry},${b.employees},${b.estimatedRevenue},${b.rating}\n`;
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
    console.log('States load skipped');
  }
}

document.addEventListener('DOMContentLoaded', loadStates);
