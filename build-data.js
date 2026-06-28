const gmaps = require('./scraper/gmaps');
const fs = require('fs');
const path = require('path');

const INDUSTRIES = [
  'landscaping', 'plumbing', 'electrician', 'cleaning service',
  'painting', 'roofing', 'hvac', 'carpenter',
  'moving company', 'pest control'
];

const CITIES = [
  { city: 'Houston', state: 'TX' }, { city: 'Austin', state: 'TX' },
  { city: 'Dallas', state: 'TX' }, { city: 'San Antonio', state: 'TX' },
  { city: 'Phoenix', state: 'AZ' }, { city: 'Tucson', state: 'AZ' },
  { city: 'Los Angeles', state: 'CA' }, { city: 'San Diego', state: 'CA' },
  { city: 'Chicago', state: 'IL' }, { city: 'Miami', state: 'FL' },
  { city: 'Atlanta', state: 'GA' }, { city: 'Denver', state: 'CO' },
  { city: 'Las Vegas', state: 'NV' }, { city: 'Portland', state: 'OR' },
  { city: 'Charlotte', state: 'NC' }
];

function calculateScore(business) {
  let score = 50;

  const highNeed = [
    'plumbing', 'electrician', 'hvac', 'roofing', 'landscaping',
    'cleaning service', 'painting', 'carpenter', 'moving company',
    'pest control', 'locksmith', 'tree service', 'handyman',
    'pressure washing', 'pool cleaning', 'appliance repair'
  ];

  if (highNeed.includes(business.industry)) score += 20;

  const competitiveCities = [
    'Los Angeles', 'San Diego', 'San Francisco', 'Chicago',
    'Miami', 'Atlanta', 'Denver', 'Seattle', 'Portland',
    'Austin', 'Nashville', 'Charlotte', 'Philadelphia'
  ];
  if (competitiveCities.includes(business.city)) score += 15;

  if (!business.phone) score -= 20;

  return Math.min(100, Math.max(0, score));
}

async function main() {
  const allResults = [];
  const seen = new Set();

  const existing = [];
  try {
    const cacheFile = path.join(__dirname, 'docs', 'data', 'businesses.json');
    if (fs.existsSync(cacheFile)) {
      existing.push(...JSON.parse(fs.readFileSync(cacheFile, 'utf8')));
      existing.forEach(b => seen.add(b.phone));
      console.log(`Loaded ${existing.length} existing businesses`);
    }
  } catch (e) {}

  allResults.push(...existing);

  console.log(`Starting scan: ${INDUSTRIES.length} industries x ${CITIES.length} cities`);
  console.log(`Already have ${allResults.length} businesses`);

  const batchSize = 4;
  let totalNew = 0;

  const usedIndustries = [];
  for (const ind of INDUSTRIES) {
    for (const loc of CITIES) {
      usedIndustries.push({ ind, loc });
    }
  }

  for (let i = 0; i < usedIndustries.length; i += batchSize) {
    const batch = usedIndustries.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map(({ ind, loc, progressCb }) =>
        gmaps.searchOne(ind, loc.city, loc.state)
      )
    );

    let batchNew = 0;
    for (const biz of batchResults.flat()) {
      if (!seen.has(biz.phone)) {
        seen.add(biz.phone);
        biz.score = calculateScore(biz);
        allResults.push(biz);
        batchNew++;
        totalNew++;
      }
    }

    console.log(`Batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(usedIndustries.length / batchSize)}: +${batchNew} new (total: ${allResults.length})`);

    const sorted = [...allResults].sort((a, b) => (b.score || 50) - (a.score || 50));
    const dataDir = path.join(__dirname, 'docs', 'data');
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(path.join(dataDir, 'businesses.json'), JSON.stringify(sorted, null, 2));
  }

  const scored = allResults.map(b => ({
    ...b,
    score: b.score || calculateScore(b)
  }));

  scored.sort((a, b) => b.score - a.score);

  const dataDir = path.join(__dirname, 'docs', 'data');
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(path.join(dataDir, 'businesses.json'), JSON.stringify(scored, null, 2));

  const states = [...new Set(scored.map(b => b.state))].sort();
  const industries = [...new Set(scored.map(b => b.industry))].sort();

  const stats = {
    total: scored.length,
    states: states.length,
    industries: industries.length,
    stateList: states,
    industryList: industries,
    lastUpdated: new Date().toISOString()
  };
  fs.writeFileSync(path.join(dataDir, 'stats.json'), JSON.stringify(stats, null, 2));
  fs.writeFileSync(path.join(dataDir, 'states.json'), JSON.stringify(states, null, 2));

  console.log(`\n=== COMPLETE ===`);
  console.log(`Total businesses: ${scored.length}`);
  console.log(`States: ${states.length}`);
  console.log(`Industries: ${industries.length}`);
  console.log(`Data saved to docs/data/`);
}

main().catch(e => {
  console.error('Fatal:', e);
  process.exit(1);
});
