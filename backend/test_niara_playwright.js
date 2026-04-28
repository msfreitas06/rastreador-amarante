const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { format } = require('date-fns');

// Lê manualmente o arquivo .env.txt, pois pode não ter a biblioteca dotenv instalada
const envPath = path.join(__dirname, '.env.txt');
const envVars = {};
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  content.split('\n').forEach(line => {
    const [key, ...val] = line.split('=');
    if (key && val) {
      envVars[key.trim()] = val.join('=').trim();
    }
  });
}

(async () => {
  console.log('Iniciando navegador com Playwright...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log('Acessando página de login...');
    await page.goto(envVars.NIARA_URL || 'https://redeamarante.niara.tech/login');
    
    // O formulário de login na maioria das plataformas usa input type="email" e type="password"
    // Vamos esperar o input aparecer
    await page.waitForSelector('input[type="email"]', { timeout: 15000 });
    
    console.log('Preenchendo credenciais...');
    await page.fill('input[type="email"]', envVars.NIARA_LOGIN);
    await page.fill('input[type="password"]', envVars.NIARA_PASSWORD);
    
    await page.click('button[type="submit"]');
    console.log('Login submetido, aguardando carregamento da dashboard...');
    
    // Aguarda que a URL mude ou a tela principal carregue (ex: barra lateral, ou título)
    await page.waitForNavigation({ waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
    
    console.log('Navegando para busca direta no Salinas Maragogi...');
    const searchUrl = 'https://redeamarante.niara.tech/hotels4/HOTEL_OMNI_9098#adults=2&children=0&clientId=08d74278-cf64-4f00-aa07-ab16b155f787&clientName=CI%20PASSO%20FUNDO&contentType=property&destinationCountry=BR&destinationName=Salinas%20Maragogi%20All%20Inclusive%20Resort&enablePromoCode=true&endDate=2026-05-06&hotelIds[]=HOTEL_OMNI_9098&personName=&propertyId=0ad53e81-0728-43c2-abd9-4985f54c695a&rooms[]=a2&startDate=2026-05-01';
    
    await page.goto(searchUrl, { waitUntil: 'networkidle' });
    
    console.log('Aguardando a renderização dos resultados na SPA...');
    // Espera até que um card de quarto (.roomrate, .room-item, etc) apareça
    await page.waitForTimeout(10000); // 10 segundos de espera fixa para segurança no teste
    
    console.log('Extraindo dados...');
    const rooms = await page.$$eval('.roomrate, .room-item, article, .card', elements => {
      return elements.map(el => {
        const title = el.querySelector('h3, h4, h5, .roomName, .title')?.innerText || 'Desconhecido';
        const price = el.querySelector('.price-after, .total-value, .price, .value')?.innerText || '';
        return { title, price, html: el.innerHTML.substring(0, 200) };
      }).filter(r => r.price);
    });

    console.log('Salas Encontradas:', rooms);
    
  } catch (err) {
    console.error('Erro na automação:', err.message);
  } finally {
    await browser.close();
  }
})();
