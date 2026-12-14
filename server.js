const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = process.env.PORT || 3000;
const uploadDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file' });
  res.json({ url: '/uploads/' + req.file.filename });
});
app.get('/api/posts', (req, res) => {
  const file = path.join(__dirname, 'posts.json');
  if (!fs.existsSync(file)) return res.json([]);
  res.json(JSON.parse(fs.readFileSync(file, 'utf8')));
});
app.post('/api/posts', (req, res) => {
  const file = path.join(__dirname, 'posts.json');
  let posts = [];
  if (fs.existsSync(file)) posts = JSON.parse(fs.readFileSync(file, 'utf8'));
  const post = { id: Date.now(), ...req.body, createdAt: new Date().toISOString() };
  posts.unshift(post);
  fs.writeFileSync(file, JSON.stringify(posts, null, 2));
  res.json(post);
});
app.listen(PORT, () => console.log('Running on ' + PORT));
