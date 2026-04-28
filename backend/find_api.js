const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  console.log('Iniciando navegador...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  // Log all responses to find the JSON endpoint
  const apiCalls = [];
  page.on('response', async response => {
    const url = response.url();
    if (url.includes('api.niara.tech') || url.includes('graphql') || url.includes('search')) {
      try {
        const json = await response.json();
        apiCalls.push({ url, json });
      } catch (e) {
        // Not JSON
      }
    }
  });

  console.log('Fazendo login...');
  await page.goto('https://redeamarante.niara.tech/login');
  await page.fill('input[type="email"]', 'cipassofundo'); // or whatever the selector is, let's just use placeholder or type
  // Wait, let's use exact selectors from the subagent or generic ones
  // It's usually name="email" or type="email" or placeholder="E-mail"
  
  // Actually, I can just type into the inputs by order
  const inputs = await page.$$('input');
  await inputs[0].fill('cipassofundo');
  await inputs[1].fill('CI36010500!@');
  
  // Click login
  await page.click('button[type="submit"], button:has-text("Entrar"), button:has-text("Login")');
  
  await page.waitForTimeout(5000); // Wait for login to complete

  console.log('Navegando para a página de busca...');
  const searchUrl = 'https://redeamarante.niara.tech/hotels4/HOTEL_OMNI_9098#adults=2&children=0&clientId=08d74278-cf64-4f00-aa07-ab16b155f787&clientName=CI%20PASSO%20FUNDO&contentType=property&destinationCountry=BR&destinationName=Salinas%20Maragogi%20All%20Inclusive%20Resort&enablePromoCode=true&endDate=2026-05-03&hotelIds[]=HOTEL_OMNI_9098&personName=&propertyId=0ad53e81-0728-43c2-abd9-4985f54c695a&rooms[]=a2&startDate=2026-05-01';
  await page.goto(searchUrl);
  
  // Wait for results
  await page.waitForTimeout(10000);

  fs.writeFileSync(path.join(__dirname, 'niara_api_dump.json'), JSON.stringify(apiCalls, null, 2));
  console.log('Dump salvo com sucesso! Foram interceptadas', apiCalls.length, 'chamadas de API.');

  await browser.close();
})();
