const express = require('express');
const axios = require('axios');
const path = require('path');
const fs = require('fs');
const app = express();
app.use(express.json());
app.use(express.static('public'));
app.use(express.static(__dirname));

const TOKEN = process.env.GITHUB_TOKEN;
const OWNER = 'busagwamaker';
const REPO = 'BUSAGWA-WEB2APP';
const GH = { headers: { Authorization: `Bearer ${TOKEN}`, Accept: 'application/vnd.github+json' } };

app.get('/', (req, res) => {
  const p1 = path.join(__dirname, 'public', 'index.html');
  const p2 = path.join(__dirname, 'index.html');
  if (fs.existsSync(p1)) return res.sendFile(p1);
  if (fs.existsSync(p2)) return res.sendFile(p2);
  res.send('<h1>BUSAGWA WEB2APP is LIVE</h1><p>index.html not found</p>');
});

app.post('/build', async (req, res) => {
  try {
    const { url, name, packageId } = req.body;
    await axios.post(`https://api.github.com/repos/${OWNER}/${REPO}/dispatches`,
      { event_type: 'build-apk', client_payload: { url, name, packageId } }, GH);
    res.json({ ok: true });
  } catch(e){ res.json({ ok:false, error: e.message }); }
});

app.get('/status', async (req, res) => {
  try {
    const r = await axios.get(`https://api.github.com/repos/${OWNER}/${REPO}/actions/artifacts?per_page=1`, GH);
    if(!r.data.artifacts.length) return res.json({ ready: false });
    res.json({ ready: true, id: r.data.artifacts[0].id });
  } catch(e){ res.json({ ready:false }); }
});

app.get('/download', async (req, res) => {
  try {
    const r = await axios.get(`https://api.github.com/repos/${OWNER}/${REPO}/actions/artifacts?per_page=1`, GH);
    const art = r.data.artifacts[0];
    const file = await axios.get(art.archive_download_url, { ...GH, responseType: 'stream' });
    res.setHeader('Content-Disposition', 'attachment; filename="BUWASA-ROYAL-SAINTS-FC.apk"');
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    file.data.pipe(res);
  } catch(e){ res.status(500).send('Not ready yet, wait a bit'); }
});

app.listen(10000, ()=> console.log('BUSAGWA LIVE'));
