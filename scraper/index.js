const gmaps = require('./gmaps');
const cache = require('./cache');

async function runScan({ industries, cities, maxPages, onProgress }) {
  const allResults = [];

  const reportProgress = (msg) => {
    if (onProgress) onProgress(msg);
    console.log('[Scraper]', msg);
  };

  reportProgress('Starting Google Maps scan...');
  try {
    const results = await gmaps.scan({
      industries: industries || gmaps.INDUSTRIES,
      cities: cities || gmaps.CITIES,
      concurrency: 2,
      progressCb: reportProgress
    });
    const added = cache.addBusinesses(results);
    allResults.push(...results);
    reportProgress(`Scan complete: ${results.length} businesses without websites found (${added} new to database)`);
  } catch (e) {
    reportProgress(`Scan error: ${e.message}`);
    console.error(e);
  }

  const stats = cache.getStats();
  return { results: allResults, stats };
}

module.exports = { runScan };
