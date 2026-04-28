const fs = require('fs');
const cheerio = require('cheerio');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, 'omnibees_dump.html'), 'utf8');
const $ = cheerio.load(html);

// Find elements containing 'Standard'
$('h5:contains("Standard")').each((i, el) => {
  console.log('Room Name found.');
  // Traverse up to find a container that also has .price-after
  const container = $(el).closest('div');
  let current = $(el).parent();
  for(let j=0; j<10; j++) {
    if(current.find('.price-after').length > 0) {
      console.log('Found container with class:', current.attr('class'));
      const priceText = current.find('.price-after').first().text().trim();
      console.log('Price inside this container:', priceText);
      break;
    }
    current = current.parent();
  }
});
