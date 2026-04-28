const fs = require('fs');
const path = require('path');
const axios = require('axios');
const cheerio = require('cheerio');
const { addDays, format, isBefore, addYears } = require('date-fns');

const rawDataFile = path.join(__dirname, 'raw_data_v2.json');
const dataFile = path.join(__dirname, 'data.json');

const HOTELS = [
  { id: '9098', name: 'Salinas Maragogi' },
  { id: '9694', name: 'Salinas Maceió' },
  { id: '8259', name: 'Japaratinga Lounge Resort' }
];

// Initialize raw data
if (!fs.existsSync(rawDataFile)) {
  fs.writeFileSync(rawDataFile, JSON.stringify({ '9098': {}, '9694': {}, '8259': {} }));
}

function generateDates() {
  const dates = [];
  let currentDate = addDays(new Date(), 1);
  const endDate = addYears(currentDate, 1);

  while (isBefore(currentDate, endDate)) {
    dates.push(currentDate);
    currentDate = addDays(currentDate, 1);
  }
  return dates;
}

async function startBackgroundScraping() {
  console.log('Iniciando o Scraper Multi-Resort (Omnibees)...');
  const datesToScrape = generateDates();
  
  while (true) {
    for (const checkInDate of datesToScrape) {
      const checkOutDate = addDays(checkInDate, 5); // 5 nights
      
      for (const hotel of HOTELS) {
        try {
          const priceObj = await scrapePriceForDate(checkInDate, checkOutDate, hotel);
          if (priceObj) {
            saveRawPrice(checkInDate, checkOutDate, priceObj, hotel.id);
            // Atualiza o Top 5 a cada novo preço encontrado
            calculateBestDates();
          }
        } catch (err) {
          console.error(`Erro ao consultar ${hotel.name} em ${format(checkInDate, 'dd/MM/yyyy')}:`, err.message);
        }
        
        // Pequeno delay entre os hotéis para não sobrecarregar
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      
      // Delay entre as datas (para não bombardear a API da Omnibees)
      const delay = Math.floor(Math.random() * 5000) + 5000;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

async function scrapePriceForDate(checkIn, checkOut, hotel) {
  const checkInStr = format(checkIn, 'ddMMyyyy');
  const checkOutStr = format(checkOut, 'ddMMyyyy');
  console.log(`Buscando ${hotel.name}: ${format(checkIn, 'dd/MM/yyyy')} a ${format(checkOut, 'dd/MM/yyyy')}...`);

  const url = `https://book.omnibees.com/hotelresults?c=5173&q=${hotel.id}&lang=pt-BR&NRooms=1&CheckIn=${checkInStr}&CheckOut=${checkOutStr}&ad=2&ch=0`;
  
  try {
    const res = await axios.get(url, { 
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      timeout: 15000
    });
    
    const $ = cheerio.load(res.data);
    let bestOption = null;
    
    $('.roomrate').each((i, el) => {
      let priceText = $(el).find('.price-after, .date-holder-total-value').first().text().replace('R$', '').replace(/\./g, '').replace(',', '.').trim();
      let roomName = $(el).find('h5.full-gallery-title').text().trim() || "Quarto Standard";
      
      let val = parseFloat(priceText);
      if (!isNaN(val) && val > 0 && (!bestOption || val < bestOption.price)) {
        bestOption = { price: val, roomType: roomName, bookingUrl: url };
      }
    });

    if (bestOption) {
      console.log(`> Encontrado: ${bestOption.roomType} por R$ ${bestOption.price.toFixed(2)}`);
      return bestOption;
    }
    console.log('> Sem disponibilidade na data.');
  } catch (err) {
    console.log('> Falha na requisição:', err.message);
  }
  return null;
}

function saveRawPrice(checkIn, checkOut, result, hotelId) {
  let rawData;
  try {
    rawData = JSON.parse(fs.readFileSync(rawDataFile, 'utf-8'));
  } catch(e) {
    rawData = { '9098': {}, '9694': {}, '8259': {} };
  }
  
  if (!rawData[hotelId]) rawData[hotelId] = {};
  
  const key = `${format(checkIn, 'yyyy-MM-dd')}_${format(checkOut, 'yyyy-MM-dd')}`;
  
  rawData[hotelId][key] = {
    checkIn: format(checkIn, 'yyyy-MM-dd'),
    checkOut: format(checkOut, 'yyyy-MM-dd'),
    price: result.price,
    roomType: result.roomType,
    guests: "2 Adultos",
    boardType: "All Inclusive",
    bookingUrl: result.bookingUrl,
    updatedAt: new Date().toISOString()
  };
  
  fs.writeFileSync(rawDataFile, JSON.stringify(rawData, null, 2));
}

function calculateBestDates() {
  if (!fs.existsSync(rawDataFile)) return;
  
  const rawData = JSON.parse(fs.readFileSync(rawDataFile, 'utf-8'));
  const finalData = {};
  
  for (const hotelId of ['9098', '9694', '8259']) {
    if (!rawData[hotelId]) continue;
    
    const allDates = Object.values(rawData[hotelId]);
    allDates.sort((a, b) => a.price - b.price);
    const bestDates = allDates.slice(0, 5);
    
    finalData[hotelId] = {
      lastUpdate: new Date().toISOString(),
      bestDates: bestDates
    };
  }
  
  fs.writeFileSync(dataFile, JSON.stringify(finalData, null, 2));
}

module.exports = { startBackgroundScraping, calculateBestDates };
