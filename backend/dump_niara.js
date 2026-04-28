const { chromium } = require('playwright');
const fs = require('fs');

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
    
    // Test URL WITH clientId and propertyId (for Maragogi, which we know works)
    const testUrl = 'https://redeamarante.niara.tech/hotels4/HOTEL_OMNI_9098#adults=2&children=0&clientId=08d74278-cf64-4f00-aa07-ab16b155f787&hotelIds[]=HOTEL_OMNI_9098&propertyId=0ad53e81-0728-43c2-abd9-4985f54c695a&rooms[]=a2&startDate=2026-06-01&endDate=2026-06-06';
    await page.goto(testUrl, { waitUntil: 'networkidle' });
    
    // Aguarda o carregamento dos resultados
    await page.waitForTimeout(15000); 
    
    const html = await page.content();
    fs.writeFileSync('niara_results.html', html);
    console.log('HTML salvo em niara_results.html');
    
  } catch (err) {
    console.error(err);
  } finally {
    await browser.close();
  }
})();
