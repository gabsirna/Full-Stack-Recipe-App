const express = require('express');
const multer = require('multer');
const path = require('path');
const pool = require('../db/pool');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../uploads'),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    cb(null, ext && mime);
  },
});

// GET /api/recipes
router.get('/', async (req, res) => {
  const { search, category, vegetarian } = req.query;
  let query = 'SELECT r.*, u.username FROM recipes r JOIN users u ON r.user_id = u.id WHERE 1=1';
  const params = [];

  if (search) {
    params.push(`%${search}%`);
    query += ` AND (r.title ILIKE $${params.length} OR r.description ILIKE $${params.length})`;
  }
  if (category) {
    params.push(category);
    query += ` AND r.category = $${params.length}`;
  }
  if (vegetarian === 'true') {
    query += ' AND r.is_vegetarian = true';
  }

  query += ' ORDER BY r.created_at DESC';

  try {
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/recipes/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT r.*, u.username FROM recipes r JOIN users u ON r.user_id = u.id WHERE r.id = $1',
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Recipe not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/recipes
router.post('/', auth, upload.single('image'), async (req, res) => {
  const { title, description, ingredients, steps, category, prep_time, is_vegetarian } = req.body;

  if (!title) return res.status(400).json({ error: 'Title is required' });

  const image_url = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const result = await pool.query(
      `INSERT INTO recipes (user_id, title, description, ingredients, steps, image_url, category, prep_time, is_vegetarian)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [
        req.user.id,
        title,
        description || null,
        ingredients || '[]',
        steps || '[]',
        image_url,
        category || null,
        prep_time ? parseInt(prep_time) : null,
        is_vegetarian === 'true',
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/recipes/:id
router.put('/:id', auth, upload.single('image'), async (req, res) => {
  try {
    const existing = await pool.query('SELECT * FROM recipes WHERE id = $1', [req.params.id]);
    if (existing.rows.length === 0) return res.status(404).json({ error: 'Recipe not found' });
    if (existing.rows[0].user_id !== req.user.id)
      return res.status(403).json({ error: 'Forbidden' });

    const { title, description, ingredients, steps, category, prep_time, is_vegetarian } = req.body;
    const image_url = req.file
      ? `/uploads/${req.file.filename}`
      : existing.rows[0].image_url;

    const result = await pool.query(
      `UPDATE recipes SET title=$1, description=$2, ingredients=$3, steps=$4, image_url=$5,
       category=$6, prep_time=$7, is_vegetarian=$8 WHERE id=$9 RETURNING *`,
      [
        title || existing.rows[0].title,
        description !== undefined ? description : existing.rows[0].description,
        ingredients ? ingredients : JSON.stringify(existing.rows[0].ingredients),
        steps ? steps : JSON.stringify(existing.rows[0].steps),
        image_url,
        category !== undefined ? category : existing.rows[0].category,
        prep_time ? parseInt(prep_time) : existing.rows[0].prep_time,
        is_vegetarian !== undefined ? is_vegetarian === 'true' : existing.rows[0].is_vegetarian,
        req.params.id,
      ]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/recipes/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const existing = await pool.query('SELECT user_id FROM recipes WHERE id = $1', [req.params.id]);
    if (existing.rows.length === 0) return res.status(404).json({ error: 'Recipe not found' });
    if (existing.rows[0].user_id !== req.user.id)
      return res.status(403).json({ error: 'Forbidden' });

    await pool.query('DELETE FROM recipes WHERE id = $1', [req.params.id]);
    res.json({ message: 'Recipe deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
