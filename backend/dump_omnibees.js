const axios = require('axios');
const fs = require('fs');
const path = require('path');

(async () => {
  const url = `https://book.omnibees.com/hotelresults?c=5173&q=9098&lang=pt-BR&NRooms=1&CheckIn=01062026&CheckOut=06062026&ad=2&ch=0`;
  try {
    const res = await axios.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    fs.writeFileSync(path.join(__dirname, 'omnibees_dump.html'), res.data);
    console.log('HTML dump saved.');
  } catch (err) {
    console.error('Error:', err.message);
  }
})();
