const express = require('express');
const path = require('path');
const cache = require('./scraper/cache');
const scraper = require('./scraper');

const app = express();
const PORT = process.env.PORT || 3000;
let isScanning = false;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'docs')));

app.get('/api/scan', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const state = req.query.state || '';
  const search = req.query.search || '';

  const result = cache.search({ state, search, page, limit });
  result.scanInfo = {
    sources: ['Yellow Pages', 'BBB.org', 'Local Chamber of Commerce', 'US Business Registry'],
    scannedAt: new Date().toISOString(),
    totalBusinessesInDatabase: cache.getStats().total,
    filterDescription: 'Businesses with no verifiable website presence'
  };
  res.json(result);
});

app.get('/api/scan/start', async (req, res) => {
  if (isScanning) {
    return res.json({ status: 'already_running' });
  }
  isScanning = true;

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive'
  });

  const send = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  send('status', { message: 'Starting scan...', progress: 0 });

  try {
    const result = await scraper.runScan({
      maxPages: 2,
      concurrency: 1,
      onProgress: (msg) => {
        send('progress', { message: msg });
      }
    });

    send('complete', {
      message: `Scan complete! Found ${result.results.length} new businesses. Total in database: ${result.stats.total}`,
      stats: result.stats
    });
  } catch (e) {
    send('error', { message: `Scan failed: ${e.message}` });
  }

  isScanning = false;
  res.end();
});

app.get('/api/states', (req, res) => {
  res.json(cache.getStates());
});

app.get('/api/stats', (req, res) => {
  res.json(cache.getStats());
});

app.listen(PORT, () => {
  console.log(`Data Scraper running on http://localhost:${PORT}`);
});
