const axios = require('axios');
const cheerio = require('cheerio');

(async () => {
  const url = `https://book.omnibees.com/hotelresults?c=5173&q=9098&lang=pt-BR&NRooms=1&CheckIn=01062026&CheckOut=06062026&ad=2&ch=0`;
  const res = await axios.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  const $ = cheerio.load(res.data);
  
  const matches = new Set();
  $('*').each((i, el) => {
    const text = $(el).text().trim();
    if (text.includes('R$') && text.length < 30) {
      matches.add(`Tag: ${el.name}, Class: ${$(el).attr('class')}, Text: ${text.replace(/\s+/g, ' ')}`);
    }
  });
  
  console.log(Array.from(matches).join('\n'));
})();
