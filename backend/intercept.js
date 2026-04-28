const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  console.log('Iniciando navegador para caça à API...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();
  
  const apiCalls = [];

  // Monitor network
  page.on('response', async (response) => {
    const url = response.url();
    if (response.request().resourceType() === 'fetch' || response.request().resourceType() === 'xhr') {
      try {
        const type = response.headers()['content-type'];
        if (type && (type.includes('application/json') || type.includes('text/html'))) {
          apiCalls.push({
            url: url,
            method: response.request().method(),
            type: type
          });
        }
      } catch (e) {}
    }
  });

  console.log('Navegando para a página principal...');
  await page.goto('https://www.iberostar.com/br/hoteis/bahia/iberostar-waves-bahia/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(5000);

  console.log('Simulando busca...');
  await page.goto('https://booking.iberostar.com/', { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForTimeout(5000);

  fs.writeFileSync('network_log.json', JSON.stringify(apiCalls, null, 2));
  console.log(`Log salvo com ${apiCalls.length} requisições interceptadas.`);

  await browser.close();
})();
