const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const SEARCHES = [
  { industry: 'electrician', city: 'Los Angeles', state: 'CA' },
  { industry: 'electrician', city: 'San Diego', state: 'CA' },
  { industry: 'electrician', city: 'Austin', state: 'TX' },
  { industry: 'electrician', city: 'Houston', state: 'TX' },
  { industry: 'hvac', city: 'Miami', state: 'FL' },
  { industry: 'hvac', city: 'Phoenix', state: 'AZ' },
  { industry: 'hvac', city: 'Dallas', state: 'TX' },
  { industry: 'plumbing', city: 'Dallas', state: 'TX' },
  { industry: 'plumbing', city: 'Houston', state: 'TX' },
  { industry: 'roofing', city: 'Denver', state: 'CO' },
  { industry: 'roofing', city: 'Dallas', state: 'TX' },
  { industry: 'roofing', city: 'Chicago', state: 'IL' },
  { industry: 'landscaping', city: 'Denver', state: 'CO' },
  { industry: 'landscaping', city: 'Phoenix', state: 'AZ' },
  { industry: 'landscaping', city: 'Houston', state: 'TX' },
  { industry: 'pest control', city: 'Houston', state: 'TX' },
  { industry: 'pest control', city: 'Atlanta', state: 'GA' },
  { industry: 'cleaning service', city: 'Houston', state: 'TX' },
  { industry: 'cleaning service', city: 'Miami', state: 'FL' },
  { industry: 'painting', city: 'Dallas', state: 'TX' },
  { industry: 'tree service', city: 'Houston', state: 'TX' },
  { industry: 'tree service', city: 'Atlanta', state: 'GA' },
  { industry: 'locksmith', city: 'Dallas', state: 'TX' },
  { industry: 'locksmith', city: 'Chicago', state: 'IL' },
  { industry: 'garage doors', city: 'Houston', state: 'TX' },
  { industry: 'garage doors', city: 'Phoenix', state: 'AZ' },
  { industry: 'concrete', city: 'Austin', state: 'TX' },
  { industry: 'concrete', city: 'Dallas', state: 'TX' },
  { industry: 'handyman', city: 'Houston', state: 'TX' },
  { industry: 'handyman', city: 'Los Angeles', state: 'CA' },
  { industry: 'moving company', city: 'Austin', state: 'TX' },
  { industry: 'moving company', city: 'Phoenix', state: 'AZ' },
  { industry: 'window cleaning', city: 'Denver', state: 'CO' },
  { industry: 'window cleaning', city: 'Atlanta', state: 'GA' },
  { industry: 'flooring', city: 'Austin', state: 'TX' },
  { industry: 'flooring', city: 'Houston', state: 'TX' },
  { industry: 'appliance repair', city: 'Dallas', state: 'TX' },
  { industry: 'appliance repair', city: 'Miami', state: 'FL' },
  { industry: 'carpenter', city: 'Austin', state: 'TX' },
  { industry: 'carpenter', city: 'Los Angeles', state: 'CA' },
  { industry: 'masonry', city: 'Houston', state: 'TX' },
  { industry: 'masonry', city: 'Chicago', state: 'IL' },
];

function scoreBiz(industry, city) {
  let score = 70;
  const highNeed = ['plumbing', 'electrician', 'hvac', 'roofing', 'pest control', 'locksmith', 'garage doors', 'tree service', 'handyman'];
  if (highNeed.includes(industry)) score += 15;
  const compCities = ['Austin', 'Los Angeles', 'San Diego', 'Denver', 'Atlanta', 'Miami', 'Chicago'];
  if (compCities.includes(city)) score += 10;
  return Math.min(100, score);
}

async function searchNoWeb(industry, city, state) {
  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-blink-features=AutomationControlled']
    });
    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      viewport: { width: 1920, height: 1080 }
    });
    await context.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); });
    const page = await context.newPage();

    const url = `https://www.google.com/maps/search/${encodeURIComponent(industry + ' near ' + city + ', ' + state)}/`;
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await new Promise(r => setTimeout(r, 4000));
    try { await page.waitForSelector('[role="feed"]', { timeout: 10000 }); } catch { return []; }

    for (let s = 0; s < 10; s++) {
      try { await page.evaluate(() => { document.querySelector('[role="feed"]')?.scrollBy(0, 1000); }); } catch {}
      await new Promise(r => setTimeout(r, 500));
    }

    const businesses = await page.evaluate(() => {
      const feed = document.querySelector('[role="feed"]');
      if (!feed) return [];
      const articles = feed.querySelectorAll('[role="article"]');
      const biz = [];
      articles.forEach(a => {
        const nameEl = a.querySelector('.hfpxzc');
        if (!nameEl) return;
        const name = nameEl.getAttribute('aria-label') || '';
        if (!name) return;
        const hasWeb = !!a.querySelector('a.lcr4fd.S9kvJb');
        const text = a.textContent || '';
        const phoneM = text.match(/([(+]?\d{3}[)]?[-\s.]?\d{3}[-\s.]?\d{4})/);
        if (!hasWeb && phoneM) biz.push({ name, phone: phoneM[1] });
      });
      return biz;
    });

    // For each no-web biz, try to get the owner from inner details page
    for (const b of businesses) {
      try {
        const cleanName = b.name.replace(/['"\/]/g, ' ').trim();
        await page.goto(`https://www.google.com/maps/search/${encodeURIComponent(cleanName + ' ' + city)}/`, { waitUntil: 'domcontentloaded', timeout: 15000 });
        await new Promise(r => setTimeout(r, 2000));
        b.owner = await page.evaluate(() => {
          const txt = document.body.innerText || '';
          const m = txt.match(/(?:Owner|Owned by|Proprietor)[:\s]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})/);
          return m ? m[1] : '';
        });
      } catch { b.owner = ''; }
    }

    await context.close().catch(() => {});
    return businesses;
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}

async function main() {
  let allResults = [];
  const seen = new Set();
  const dataDir = path.join(__dirname, 'docs', 'data');
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

  for (let i = 0; i < SEARCHES.length && allResults.length < 110; i++) {
    const { industry, city, state } = SEARCHES[i];
    const startTime = Date.now();

    try {
      const businesses = await searchNoWeb(industry, city, state);
      let added = 0;
      for (const b of businesses) {
        if (allResults.length >= 100) break;
        if (seen.has(b.phone)) continue;
        seen.add(b.phone);
        allResults.push({
          company: b.name,
          owner: b.owner || '',
          phone: b.phone,
          city, state, industry,
          score: scoreBiz(industry, city),
          hasWebsite: false
        });
        added++;
      }

      const elapsed = ((Date.now() - startTime) / 1000).toFixed(0);
      console.log(`${i+1}/${SEARCHES.length} ${industry} in ${city}: +${added} (total: ${allResults.length}) [${elapsed}s]`);

      // Save after each batch
      const sorted = [...allResults].sort((a, b) => b.score - a.score);
      fs.writeFileSync(path.join(dataDir, 'businesses.json'), JSON.stringify(sorted, null, 2));

    } catch (e) {
      console.log(`${i+1}/${SEARCHES.length} ${industry} in ${city}: error - ${e.message.substring(0, 50)}`);
    }
  }

  allResults.sort((a, b) => b.score - a.score);
  const slice = allResults.slice(0, 100);

  fs.writeFileSync(path.join(dataDir, 'businesses.json'), JSON.stringify(slice, null, 2));
  const states = [...new Set(slice.map(b => b.state))].sort();
  fs.writeFileSync(path.join(dataDir, 'states.json'), JSON.stringify(states));
  fs.writeFileSync(path.join(dataDir, 'stats.json'), JSON.stringify({ total: slice.length, states: states.length, industries: [...new Set(slice.map(b => b.industry))].length }));

  console.log(`\n=== DONE ===`);
  console.log(`Total: ${slice.length} verified no-website businesses`);
  console.log(`With owner: ${slice.filter(b => b.owner).length}`);
  slice.slice(0, 5).forEach((b, i) => console.log(`  ${i+1}. ${b.company} ${b.owner ? '(' + b.owner + ')' : ''} - ${b.phone} - ${b.city},${b.state} - Score: ${b.score}`));
}

main().catch(e => { console.error(e); process.exit(1); });
