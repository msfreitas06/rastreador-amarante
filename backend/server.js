const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const port = process.env.PORT || 3001;
const dataFile = path.join(__dirname, 'data.json');

app.use(cors());

// Initialize data.json if it doesn't exist
if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, JSON.stringify({ lastUpdate: null, bestDates: [] }));
}

app.get('/api/best-dates', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(dataFile, 'utf-8'));
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read data' });
  }
});

// Import cron scheduler to run the jobs
require('./cron');

app.listen(port, () => {
  console.log(`Backend server listening on port ${port}`);
});
