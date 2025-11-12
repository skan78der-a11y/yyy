const express = require('express');
const path = require('path');
const https = require('https');

const app = express();
const PORT = 5000;

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

const visitedIPs = new Set();

function getCountryFlag(countryCode) {
  if (!countryCode || countryCode === 'Unknown') return '🌍';
  
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt());
  return String.fromCodePoint(...codePoints);
}

function getIPGeolocation(ip) {
  return new Promise((resolve) => {
    if (!ip || ip === 'Unknown' || ip.includes('::') || ip === '127.0.0.1') {
      resolve({ country: 'Unknown', countryCode: 'Unknown', city: 'Unknown' });
      return;
    }

    const cleanIP = ip.split(',')[0].trim();
    
    https.get(`https://ip-api.com/json/${cleanIP}?fields=status,country,countryCode,city`, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.status === 'success') {
            resolve({
              country: parsed.country || 'Unknown',
              countryCode: parsed.countryCode || 'Unknown',
              city: parsed.city || 'Unknown'
            });
          } else {
            resolve({ country: 'Unknown', countryCode: 'Unknown', city: 'Unknown' });
          }
        } catch (e) {
          resolve({ country: 'Unknown', countryCode: 'Unknown', city: 'Unknown' });
        }
      });
    }).on('error', () => {
      resolve({ country: 'Unknown', countryCode: 'Unknown', city: 'Unknown' });
    });
  });
}

function sendTelegramNotification(message) {
  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
  const data = JSON.stringify({
    chat_id: TELEGRAM_CHAT_ID,
    text: message,
    parse_mode: 'HTML'
  });

  const options = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    }
  };

  const req = https.request(url, options, (res) => {
    let responseData = '';
    res.on('data', (chunk) => {
      responseData += chunk;
    });
    res.on('end', () => {
      if (res.statusCode === 200) {
        console.log('Telegram notification sent successfully');
      } else {
        console.error('Failed to send Telegram notification:', responseData);
      }
    });
  });

  req.on('error', (error) => {
    console.error('Error sending Telegram notification:', error.message);
  });

  req.write(data);
  req.end();
}

// Visit tracking middleware
app.use(async (req, res, next) => {
  const requestPath = req.path;
  const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.connection.remoteAddress || 'Unknown';
  
  const isStaticAsset = requestPath.match(/\.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|otf|eot|map)$/i);
  const isRootOrPage = requestPath === '/' || (!requestPath.includes('.') && requestPath !== '/');
  
  if (!isStaticAsset && isRootOrPage && !visitedIPs.has(ip)) {
    visitedIPs.add(ip);
    
    setTimeout(() => visitedIPs.delete(ip), 60000);
    
    const timestamp = new Date().toLocaleString('en-US', { 
      timeZone: 'UTC',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    
    const userAgent = req.headers['user-agent'] || 'Unknown';
    
    const geoData = await getIPGeolocation(ip);
    const flag = getCountryFlag(geoData.countryCode);
    const location = geoData.city !== 'Unknown' 
      ? `${geoData.city}, ${geoData.country}` 
      : geoData.country;
    
    const message = `🔔 <b>New Website Visit</b> ${flag}\n\n` +
                   `⏰ Time: ${timestamp} UTC\n` +
                   `📍 Path: ${requestPath}\n` +
                   `🌐 IP: ${ip}\n` +
                   `🗺️ Location: ${location}\n` +
                   `💻 User Agent: ${userAgent.substring(0, 100)}`;
    
    sendTelegramNotification(message);
  }
  
  next();
});

// Disable caching to ensure users see updates immediately
app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// Serve static files from the current directory
app.use(express.static(__dirname));

// Fallback to index.html for any route
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
