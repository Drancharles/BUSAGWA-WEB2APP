const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());
app.use(express.static('public'));

const TOKEN = process.env.GITHUB_TOKEN;
const OWNER = 'busagwamaker';
const REPO = 'BUSAGWA-WEB2APP';
const GH = { headers: { Authorization: `Bearer ${TOKEN}`, Accept: 'application/vnd.github+json' } };

// Tap Build -> Start GitHub build
app.post('/build', async (req, res) => {
  try {
    const { url, name, packageId } = req.body;
    await axios.post(`https://api.github.com/repos/${OWNER}/${REPO}/dispatches`,
      { event_type: 'build-apk', client_payload: { url, name, packageId } }, GH);
    res.json({ ok: true, startedAt: Date.now() });
  } catch(e){ res.json({ ok:false, error: e.message }); }
});

// Check if APK is ready
app.get('/status', async (req, res) => {
  try {
    const r = await axios.get(`https://api.github.com/repos/${OWNER}/${REPO}/actions/artifacts?per_page=1`, GH);
    if(!r.data.artifacts.length) return res.json({ ready: false });
    res.json({ ready: true, id: r.data.artifacts[0].id, name: r.data.artifacts[0].name });
  } catch(e){ res.json({ ready:false }); }
});

// Download -> Goes to Downloads folder -> Tap to Install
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
