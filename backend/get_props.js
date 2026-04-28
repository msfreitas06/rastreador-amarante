const { chromium } = require('playwright');

const envVars = { 
  NIARA_URL: 'https://redeamarante.niara.tech/login',
  NIARA_LOGIN: 'cipassofundo',
  NIARA_PASSWORD: 'CI36010500!@'
};

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  try {
    await page.goto(envVars.NIARA_URL, { waitUntil: 'networkidle' });
    await page.fill('input[name="username"]', envVars.NIARA_LOGIN);
    await page.fill('input[type="password"]', envVars.NIARA_PASSWORD);
    await page.click('button[type="submit"]');
    
    await page.waitForNavigation({ waitUntil: 'networkidle' });
    
    // Go to main page or wait for the property list
    await page.goto('https://redeamarante.niara.tech/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(5000);
    
    // Find links that have propertyId in the href
    const links = await page.$$eval('a', els => els.map(el => el.href).filter(h => h.includes('propertyId=')));
    console.log([...new Set(links)]);
    
  } catch (err) {
    console.error(err);
  } finally {
    await browser.close();
  }
})();
