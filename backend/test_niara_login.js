const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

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
    
    const local = await page.evaluate(() => JSON.stringify(localStorage));
    fs.writeFileSync(path.join(__dirname, 'niara_localstorage.json'), local);
    console.log('LocalStorage dump salvo.');
  } catch (err) {
    console.error(err);
  } finally {
    await browser.close();
  }
})();
