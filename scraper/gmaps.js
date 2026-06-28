const { chromium } = require('playwright');

const INDUSTRIES = [
  'landscaping', 'plumbing', 'electrician', 'cleaning service', 'contractor',
  'auto repair', 'painting', 'roofing', 'hvac', 'carpenter',
  'moving company', 'pest control', 'flooring', 'window cleaning', 'masonry',
  'lawn care', 'appliance repair', 'catering', 'photographer', 'pet grooming',
  'tutoring', 'personal trainer', 'massage therapy', 'event planner', 'janitorial',
  'concrete', 'fencing', 'deck building', 'tile installation', 'drywall',
  'locksmith', 'tree service', 'pressure washing', 'pool cleaning', 'garage doors',
  'septic', 'excavation', 'asphalt paving', 'handyman', 'remodeling'
];

const CITIES = [
  { city: 'Houston', state: 'TX' }, { city: 'Los Angeles', state: 'CA' },
  { city: 'Chicago', state: 'IL' }, { city: 'Phoenix', state: 'AZ' },
  { city: 'San Antonio', state: 'TX' }, { city: 'Dallas', state: 'TX' },
  { city: 'San Diego', state: 'CA' }, { city: 'Austin', state: 'TX' },
  { city: 'Jacksonville', state: 'FL' }, { city: 'Fort Worth', state: 'TX' },
  { city: 'Charlotte', state: 'NC' }, { city: 'Detroit', state: 'MI' },
  { city: 'Nashville', state: 'TN' }, { city: 'Memphis', state: 'TN' },
  { city: 'Portland', state: 'OR' }, { city: 'Oklahoma City', state: 'OK' },
  { city: 'Las Vegas', state: 'NV' }, { city: 'Louisville', state: 'KY' },
  { city: 'Milwaukee', state: 'WI' }, { city: 'Albuquerque', state: 'NM' },
  { city: 'Tucson', state: 'AZ' }, { city: 'Fresno', state: 'CA' },
  { city: 'Sacramento', state: 'CA' }, { city: 'Mesa', state: 'AZ' },
  { city: 'Kansas City', state: 'MO' }, { city: 'Atlanta', state: 'GA' },
  { city: 'Omaha', state: 'NE' }, { city: 'Colorado Springs', state: 'CO' },
  { city: 'Raleigh', state: 'NC' }, { city: 'Miami', state: 'FL' },
  { city: 'Cleveland', state: 'OH' }, { city: 'Tampa', state: 'FL' },
  { city: 'Orlando', state: 'FL' }, { city: 'St. Louis', state: 'MO' },
  { city: 'Cincinnati', state: 'OH' }, { city: 'Buffalo', state: 'NY' },
  { city: 'Indianapolis', state: 'IN' }, { city: 'Columbus', state: 'OH' },
  { city: 'Denver', state: 'CO' }, { city: 'Baltimore', state: 'MD' }
];

function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function searchGoogleMaps(browser, industry, city, state, progressCb) {
  const query = `${industry} near ${city}, ${state}`;
  const url = `https://www.google.com/maps/search/${encodeURIComponent(query)}/`;

  if (progressCb) progressCb(`Searching: ${industry} in ${city}, ${state}`);

  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1920, height: 1080 },
    locale: 'en-US'
  });
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
  });

    const page = await context.newPage();
  const results = [];

  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await delay(4000);

    try {
      await page.waitForSelector('[role="feed"]', { timeout: 10000 });
    } catch {
      return results;
    }

    for (let scroll = 0; scroll < 8; scroll++) {
      try {
        await page.evaluate(() => {
          const feed = document.querySelector('[role="feed"]');
          if (feed) feed.scrollBy(0, 800);
        });
      } catch {}
      await delay(1000);
    }

    const businesses = await page.evaluate(() => {
      const feed = document.querySelector('[role="feed"]');
      if (!feed) return [];

      const articles = feed.querySelectorAll('[role="article"]');
      const entries = [];

      articles.forEach(article => {
        const nameEl = article.querySelector('.hfpxzc');
        if (!nameEl) return;
        const name = nameEl.getAttribute('aria-label') || '';
        if (!name) return;

        const text = article.textContent || '';
        const hasWebsite = !!article.querySelector('a.lcr4fd.S9kvJb, a[aria-label="Website"]');

        const phoneMatch = text.match(/([(+]?\d{3}[)]?[-\s.]?\d{3}[-\s.]?\d{4})/);
        const phone = phoneMatch ? phoneMatch[1] : '';

        entries.push({ name, phone, hasWebsite });
      });

      return entries;
    });

    for (const biz of businesses) {
      if (!biz.phone) continue;
      if (biz.hasWebsite) continue;
      results.push({
        company: biz.name,
        phone: biz.phone,
        address: '',
        city,
        state,
        industry,
        source: 'Google Maps',
        scannedAt: new Date().toISOString(),
        hasWebsite: false
      });
    }

  } catch (e) {
    if (progressCb) progressCb(`Error: ${industry} in ${city}: ${e.message}`);
  }

  try { await context.close(); } catch {}
  return results;
}

async function scan({ industries = INDUSTRIES, cities = CITIES, concurrency = 2, progressCb }) {
  const allResults = [];
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-blink-features=AutomationControlled']
  });

  try {
    const tasks = [];
    for (const ind of industries.slice(0, 10)) {
      for (const loc of cities.slice(0, 10)) {
        tasks.push({ ind, loc });
      }
    }

    for (let i = 0; i < tasks.length; i += concurrency) {
      const batch = tasks.slice(i, i + concurrency);
      const batchResults = await Promise.all(
        batch.map(t => searchGoogleMaps(browser, t.ind, t.loc.city, t.loc.state, progressCb))
      );
      batchResults.forEach(r => allResults.push(...r));
      const batchCount = batchResults.reduce((a, b) => a + b.length, 0);
      if (progressCb) {
        progressCb(`Batch done: ${batchCount} businesses without websites (${allResults.length} total)`);
      }
    }
  } finally {
    await browser.close();
  }

  return allResults;
}

async function searchOne(industry, city, state) {
  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-blink-features=AutomationControlled']
    });
    return await searchGoogleMaps(browser, industry, city, state, null);
  } catch (e) {
    return [];
  } finally {
    if (browser) try { await browser.close(); } catch {}
  }
}

module.exports = { scan, searchOne, INDUSTRIES, CITIES };
