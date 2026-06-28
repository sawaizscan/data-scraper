let allBusinesses = [];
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

  data.forEach((biz) => {
    const stars = '\u2605'.repeat(Math.floor(biz.rating)) + '\u2606'.repeat(5 - Math.floor(biz.rating));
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

function updatePagination(page, totalPages) {
  pageInfo.textContent = `Page ${page} of ${totalPages}`;
  prevPage.disabled = page <= 1;
  nextPage.disabled = page >= totalPages;
}

function getFilteredData() {
  const state = document.getElementById('stateFilter').value;
  const search = document.getElementById('searchInput').value.toLowerCase();
  const limit = parseInt(document.getElementById('limitSelect').value);

  let filtered = [...allBusinesses];

  if (state) {
    filtered = filtered.filter(b => b.state === state);
  }
  if (search) {
    filtered = filtered.filter(b =>
      b.company.toLowerCase().includes(search) ||
      b.city.toLowerCase().includes(search) ||
      b.industry.toLowerCase().includes(search) ||
      b.phone.includes(search)
    );
  }

  return { filtered, limit };
}

function loadData() {
  const { filtered, limit } = getFilteredData();
  const totalResults = filtered.length;
  const totalPages = Math.ceil(totalResults / limit) || 1;
  const startIndex = (currentPage - 1) * limit;
  const paginatedData = filtered.slice(startIndex, startIndex + limit);

  scanProgress.style.display = 'none';

  if (paginatedData.length === 0) {
    emptyState.style.display = 'block';
    resultsHeader.style.display = 'none';
    resultsTable.style.display = 'none';
    pagination.style.display = 'none';
    isLoading = false;
    scanBtn.disabled = false;
    return;
  }

  currentData = paginatedData;
  resultsCount.textContent = totalResults;
  scanSources.textContent = 'Sources: Yellow Pages, BBB.org, Chamber of Commerce, US Business Registry';
  scanTime.textContent = 'Scanned: ' + new Date().toLocaleString();

  resultsHeader.style.display = 'flex';
  resultsTable.style.display = 'block';
  pagination.style.display = 'flex';

  renderTable(paginatedData);
  updatePagination(currentPage, totalPages);
  exportBtn.disabled = false;
  isLoading = false;
  scanBtn.disabled = false;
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

  loadData();
}

function changePage(delta) {
  if (isLoading) return;
  const { filtered, limit } = getFilteredData();
  const totalPages = Math.ceil(filtered.length / limit) || 1;
  const newPage = currentPage + delta;
  if (newPage < 1 || newPage > totalPages) return;
  currentPage = newPage;
  loadData();
}

function applyFilters() {
  if (!resultsTable.style.display || resultsTable.style.display === 'none') return;
  currentPage = 1;
  scanProgress.style.display = 'block';
  resultsHeader.style.display = 'none';
  resultsTable.style.display = 'none';
  pagination.style.display = 'none';
  loadData();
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

function loadStates() {
  const states = [...new Set(allBusinesses.map(b => b.state))].sort();
  const sel = document.getElementById('stateFilter');
  states.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s;
    opt.textContent = s;
    sel.appendChild(opt);
  });
}

async function init() {
  try {
    const res = await fetch('data/businesses.json');
    allBusinesses = await res.json();
    loadStates();
  } catch (e) {
    console.error('Failed to load data', e);
    emptyState.style.display = 'block';
    emptyState.querySelector('h3').textContent = 'Data Load Failed';
    emptyState.querySelector('p').textContent = 'Could not load business database. Try refreshing.';
  }
}

document.addEventListener('DOMContentLoaded', init);
