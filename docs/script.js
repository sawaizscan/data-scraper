let allBusinesses = [];
let currentPage = 1;
let currentData = [];

const resultsHeader = document.getElementById('resultsHeader');
const resultsTable = document.getElementById('resultsTable');
const pagination = document.getElementById('pagination');
const emptyState = document.getElementById('emptyState');
const tableBody = document.getElementById('tableBody');
const resultsCount = document.getElementById('resultsCount');
const scanTime = document.getElementById('scanTime');
const pageInfo = document.getElementById('pageInfo');
const prevPage = document.getElementById('prevPage');
const nextPage = document.getElementById('nextPage');
const exportBtn = document.getElementById('exportBtn');
const scanBtn = document.getElementById('scanBtn');

function renderTable(data) {
  tableBody.innerHTML = '';
  if (!data || data.length === 0) return;
  data.forEach((biz, i) => {
    const scoreClass = biz.score >= 70 ? 'score-high' : biz.score >= 50 ? 'score-mid' : 'score-low';
    const bars = '<span class="score-bars">' +
      '<span class="bar ' + (biz.score >= 70 ? 'fill' : '') + '"></span>' +
      '<span class="bar ' + (biz.score >= 40 ? 'fill' : '') + '"></span>' +
      '<span class="bar ' + (biz.score >= 10 ? 'fill' : '') + '"></span>' +
      '</span>';
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${(currentPage - 1) * parseInt(document.getElementById('limitSelect').value) + i + 1}</td>
      <td><span class="company-name">${biz.company}</span></td>
      <td><a href="tel:${biz.phone}" class="phone-link">${biz.phone}</a></td>
      <td>${biz.city}, ${biz.state}</td>
      <td>${biz.industry}</td>
      <td><span class="score-cell ${scoreClass}">${biz.score}</span></td>
    `;
    tableBody.appendChild(row);
  });
}

function updatePagination(page, totalPages) {
  pageInfo.textContent = `Page ${page} of ${totalPages}`;
  if (prevPage) prevPage.disabled = page <= 1;
  if (nextPage) nextPage.disabled = page >= totalPages;
}

function loadData() {
  const state = document.getElementById('stateFilter').value;
  const search = document.getElementById('searchInput').value.toLowerCase();
  const limit = parseInt(document.getElementById('limitSelect').value);

  let filtered = [...allBusinesses];
  if (state) filtered = filtered.filter(b => b.state === state);
  if (search) filtered = filtered.filter(b =>
    b.company.toLowerCase().includes(search) ||
    b.city.toLowerCase().includes(search) ||
    b.industry.toLowerCase().includes(search) ||
    b.phone.includes(search)
  );

  const totalResults = filtered.length;
  const totalPages = Math.ceil(totalResults / limit) || 1;
  const startIndex = (currentPage - 1) * limit;
  const paginatedData = filtered.slice(startIndex, startIndex + limit);

  if (paginatedData.length === 0) {
    emptyState.style.display = 'block';
    resultsHeader.style.display = 'none';
    resultsTable.style.display = 'none';
    pagination.style.display = 'none';
    return;
  }

  currentData = paginatedData;
  resultsCount.textContent = totalResults;
  scanTime.textContent = 'Source: Google Maps | Real-time business data';

  resultsHeader.style.display = 'flex';
  resultsTable.style.display = 'block';
  pagination.style.display = 'flex';

  renderTable(paginatedData);
  updatePagination(currentPage, totalPages);
  exportBtn.disabled = false;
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
  let csv = 'Rank,Company,Phone,City,State,Industry,LeadScore\n';
  const startRank = (currentPage - 1) * parseInt(document.getElementById('limitSelect').value) + 1;
  currentData.forEach((b, i) => {
    csv += `${startRank + i},"${b.company}","${b.phone}",${b.city},${b.state},${b.industry},${b.score}\n`;
  });
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'no-website-leads.csv';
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

function loadHeroStats() {
  const states = [...new Set(allBusinesses.map(b => b.state))].length;
  const industries = [...new Set(allBusinesses.map(b => b.industry))].length;
  document.getElementById('heroTotal').textContent = allBusinesses.length;
  document.getElementById('heroStates').textContent = states;
}

async function init() {
  try {
    const res = await fetch('data/businesses.json');
    allBusinesses = await res.json();
    loadHeroStats();
    loadStates();
    loadData();
  } catch (e) {
    emptyState.style.display = 'block';
    emptyState.querySelector('h3').textContent = 'Data Load Failed';
    emptyState.querySelector('p').textContent = 'Could not load business database. Try refreshing.';
  }
}

document.addEventListener('DOMContentLoaded', init);
