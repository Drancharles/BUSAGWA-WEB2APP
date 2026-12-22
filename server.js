const express = require('express');
const path = require('path');
const app = express();
app.use(express.json());
app.use(express.urlencoded({extended:true}));

// Serve your BUSAGWA WEB2APP page
app.get('/', (req,res)=>{
  res.sendFile(path.join(__dirname,'index.html'));
});

// When user clicks "Build my app"
app.post('/build', (req,res)=>{
  const { url, name, pkg, versionName, versionCode, theme, orientation } = req.body;
  console.log('NEW BUILD:', name, url);
  
  // For now, we create a build job
  // Later this will trigger GitHub Actions to build real APK
  const jobId = 'BUSAGWA-' + Date.now();
  
  res.json({
    success: true,
    jobId: jobId,
    message: `Building ${name} from ${url}... This takes 5-10 mins`,
    downloadUrl: `/download/${jobId}`,
    status: 'building'
  });
});

// Check build status
app.get('/status/:jobId', (req,res)=>{
  res.json({ jobId: req.params.jobId, status: 'building', progress: 45 });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=> console.log('BUSAGWA WEB2APP running on '+PORT));
