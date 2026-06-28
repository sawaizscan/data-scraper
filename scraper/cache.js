const fs = require('fs');
const path = require('path');

const CACHE_DIR = path.join(__dirname, '..', 'cache');
const CACHE_FILE = path.join(CACHE_DIR, 'businesses.json');
const LOCK_FILE = path.join(CACHE_DIR, '.lock');

if (!fs.existsSync(CACHE_DIR)) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
}

function loadCache() {
  try {
    if (fs.existsSync(CACHE_FILE)) {
      return JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    }
  } catch (e) {
    console.error('Cache load error:', e.message);
  }
  return [];
}

function saveCache(data) {
  fs.writeFileSync(CACHE_FILE + '.tmp', JSON.stringify(data, null, 2));
  fs.renameSync(CACHE_FILE + '.tmp', CACHE_FILE);
}

let db = loadCache();

function getStats() {
  const stateCounts = {};
  const industryCounts = {};
  db.forEach(b => {
    stateCounts[b.state] = (stateCounts[b.state] || 0) + 1;
    industryCounts[b.industry] = (industryCounts[b.industry] || 0) + 1;
  });
  return {
    total: db.length,
    states: Object.keys(stateCounts).length,
    industries: Object.keys(industryCounts).length,
    stateCounts,
    industryCounts,
    lastScan: db.length > 0 ? db[db.length - 1].scannedAt : null
  };
}

function addBusinesses(newBiz) {
  const existingUrls = new Set(db.map(b => b.phone));
  let added = 0;
  newBiz.forEach(b => {
    if (!existingUrls.has(b.phone)) {
      db.push(b);
      existingUrls.add(b.phone);
      added++;
    }
  });
  if (added > 0) saveCache(db);
  return added;
}

function search({ state, search, page, limit }) {
  let results = [...db];
  if (state) {
    results = results.filter(b => b.state === state);
  }
  if (search) {
    const q = search.toLowerCase();
    results = results.filter(b =>
      b.company.toLowerCase().includes(q) ||
      b.city.toLowerCase().includes(q) ||
      b.industry.toLowerCase().includes(q) ||
      b.phone.includes(q)
    );
  }
  const total = results.length;
  const totalPages = Math.ceil(total / limit) || 1;
  const start = (page - 1) * limit;
  return {
    data: results.slice(start, start + limit),
    pagination: { page, limit, totalResults: total, totalPages, hasMore: page < totalPages }
  };
}

function getStates() {
  return [...new Set(db.map(b => b.state))].sort();
}

module.exports = { addBusinesses, search, getStates, getStats };
