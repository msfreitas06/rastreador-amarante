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
    
    // Test URL sem propertyId
    const testUrl = 'https://redeamarante.niara.tech/hotels4/HOTEL_OMNI_9694#adults=2&children=0&endDate=2026-06-06&hotelIds[]=HOTEL_OMNI_9694&rooms[]=a2&startDate=2026-06-01';
    await page.goto(testUrl, { waitUntil: 'networkidle' });
    await page.waitForTimeout(10000); // aguarda os dados carregarem na SPA
    
    const content = await page.content();
    const prices = await page.$$eval('.price-after, .total-value, .price, .value, [class*="price"]', els => els.map(el => el.innerText).filter(t => t.includes('R$')));
    console.log('Preços encontrados no teste:', prices);
    
  } catch (err) {
    console.error(err);
  } finally {
    await browser.close();
  }
})();
