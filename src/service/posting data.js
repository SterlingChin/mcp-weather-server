const fs = require('fs');
const path = require('path');
import nutritionData from '../data/nutrition-data.json'
// 1) Write JSON to local file
const outPath = path.join(__dirname, 'nutrition-data.json');
fs.writeFileSync(outPath, JSON.stringify(nutritionData, null, 2), 'utf8');
console.error('Wrote local file:', outPath);

// 2) Send POST to remote API
// Node 18+ has global fetch. For older Node, install node-fetch and uncomment:
// const fetch = require('node-fetch');

fetch('https://your-api.com/nutrition', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(nutritionData)
})
  .then(res => res.json())
  .then(data => console.error('Remote saved, response:', data))
  .catch(err => console.error('POST error:', err))