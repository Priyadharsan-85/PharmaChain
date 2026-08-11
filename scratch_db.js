const https = require('https');

https.get('https://pharmachain-787c5-default-rtdb.firebaseio.com/medicines.json', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log(data.substring(0, 1000));
  });
}).on('error', err => {
  console.log('Error: ', err.message);
});
