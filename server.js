const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;

const publicDir = path.join(__dirname, 'public');
app.use(express.static(publicDir));

app.get('/', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.get('/demo', (req, res) => {
  res.sendFile(path.join(publicDir, 'demo.html'));
});

app.listen(PORT, () => {
  console.log(`Presentation server running at http://localhost:${PORT}`);
});
