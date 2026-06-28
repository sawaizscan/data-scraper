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

async function searchYellowPages(browser, industry, city, state, maxPages = 3, progressCb) {
  const results = [];
  const location = `${city}, ${state}`;

  for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
    const url = `https://www.yellowpages.com/search?search_terms=${encodeURIComponent(industry)}&geo_location_terms=${encodeURIComponent(location)}&page=${pageNum}`;

    let context;
    let page;
    try {
      context = await browser.newContext({
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      });
      page = await context.newPage();
      await page.setDefaultTimeout(30000);

      if (progressCb) progressCb(`Searching YP: ${industry} in ${location} (page ${pageNum})`);

      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await delay(2000 + Math.random() * 1000);

      const listings = await page.$$('.result');
      if (listings.length === 0) break;

      for (const listing of listings) {
        try {
          const nameEl = await listing.$('.business-name span');
          const name = nameEl ? (await nameEl.textContent()).trim() : null;
          if (!name) continue;

          const phoneEl = await listing.$('.phones.phone.primary');
          const phone = phoneEl ? (await phoneEl.textContent()).trim() : null;

          const streetEl = await listing.$('.street-address');
          const street = streetEl ? (await streetEl.textContent()).trim() : '';

          const localityEl = await listing.$('.locality');
          const locality = localityEl ? (await localityEl.textContent()).trim() : '';

          const industryEl = await listing.$('.categories a');
          const category = industryEl ? (await industryEl.textContent()).trim() : industry;

          const linkEl = await listing.$('a.business-name');
          let hasWebsite = false;

          if (linkEl) {
            const href = await linkEl.getAttribute('href');
            if (href) {
              try {
                const detailPage = await context.newPage();
                await detailPage.goto(`https://www.yellowpages.com${href}`, { waitUntil: 'domcontentloaded', timeout: 20000 });
                await delay(1000 + Math.random() * 500);

                const websiteEl = await detailPage.$('a.website-link');
                hasWebsite = !!websiteEl;

                const detailPhoneEl = await detailPage.$('.phone.dockable');
                const detailPhone = detailPhoneEl ? (await detailPhoneEl.textContent()).trim() : phone;

                await detailPage.close();

                if (!hasWebsite && detailPhone) {
                  const addrParts = [street, locality].filter(Boolean);
                  const cityMatch = locality.match(/^([A-Za-z\s]+),/);
                  const stateMatch = locality.match(/,\s*([A-Z]{2})/);

                  results.push({
                    company: name,
                    phone: detailPhone.replace(/\s+/g, ' ').trim(),
                    address: street,
                    city: cityMatch ? cityMatch[1].trim() : city,
                    state: stateMatch ? stateMatch[1] : state,
                    industry: category,
                    source: 'Yellow Pages',
                    scannedAt: new Date().toISOString(),
                    hasWebsite: false
                  });
                }
              } catch (e) {
                // skip detail page errors
              }
            }
          }
        } catch (e) {
          // skip individual listing errors
        }
      }

      await page.close();
      await context.close();

      await delay(2000 + Math.random() * 2000);

    } catch (e) {
      if (context) await context.close().catch(() => {});
      if (page) await page.close().catch(() => {});
      break;
    }
  }

  return results;
}

async function scan({ industries = INDUSTRIES, cities = CITIES, maxPages = 2, concurrency = 2, progressCb }) {
  const allResults = [];
  const browser = await chromium.launch({ headless: true });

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
        batch.map(t => searchYellowPages(browser, t.ind, t.loc.city, t.loc.state, maxPages, progressCb))
      );
      batchResults.forEach(r => {
        allResults.push(...r);
        if (progressCb) progressCb(`Found ${r.length} businesses without websites in this batch`);
      });
    }
  } finally {
    await browser.close();
  }

  return allResults;
}

module.exports = { scan, INDUSTRIES, CITIES };
