const cron = require('node-cron');
const { startBackgroundScraping, calculateBestDates } = require('./scraper');

console.log('Initializing cron jobs...');

// Start the continuous background scraping process
startBackgroundScraping();

// Schedule jobs to present/refresh the data at 9h and 13h (Brasília time)
// This will calculate the top 5 dates based on the scraped data pool and save them.
cron.schedule('0 9 * * *', () => {
  console.log('Running 09:00 summary task...');
  calculateBestDates();
}, {
  timezone: 'America/Sao_Paulo'
});

cron.schedule('0 13 * * *', () => {
  console.log('Running 13:00 summary task...');
  calculateBestDates();
}, {
  timezone: 'America/Sao_Paulo'
});
