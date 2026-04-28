const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  const intercepted = [];

  page.on('request', request => {
    const url = request.url();
    if (url.includes('niara') || url.includes('otabuilder') || url.includes('amazonaws.com') || url.includes('graphql')) {
      const postData = request.postData();
      if (postData) {
        intercepted.push({
          url: url,
          method: request.method(),
          headers: request.headers(),
          body: postData
        });
      }
    }
  });

  console.log('Navigating to Amarante...');
  try {
    await page.goto('https://reservas.amarantehoteis.com.br/', { waitUntil: 'networkidle', timeout: 20000 });
  } catch (e) {
    // try the main site
    try {
      await page.goto('https://amarantehoteis.com.br', { waitUntil: 'networkidle', timeout: 20000 });
    } catch(e2) {}
  }

  await page.waitForTimeout(5000);
  
  const outFile = path.join(__dirname, 'amarante_payloads.json');
  fs.writeFileSync(outFile, JSON.stringify(intercepted, null, 2));
  console.log('Saved intercepted payloads.');

  await browser.close();
})();
