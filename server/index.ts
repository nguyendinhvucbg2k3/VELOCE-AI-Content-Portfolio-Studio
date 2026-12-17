import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { ENV, GENERATED_DIR, ROOT_DIR, UPLOADS_DIR } from './config.js';
import { apiRouter } from './routes/api.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Static rendered PNGs & user uploads
app.use('/generated', express.static(GENERATED_DIR));
app.use('/uploads', express.static(UPLOADS_DIR));

// REST API
app.use('/api', apiRouter);

// Serve Vite React production build
const distDir = path.join(ROOT_DIR, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(ENV.PORT, () => {
  console.log(`\n⚡ VELOCE AI Studio running at http://localhost:${ENV.PORT}`);
  console.log(`   API Health: http://localhost:${ENV.PORT}/api/health\n`);
});
