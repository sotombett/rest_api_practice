const express = require('express');
const {
  getAllBooks,
  getBookById,
  findBookByIsbn,
  createBook,
  replaceBook,
  patchBook,
  deleteBook
} = require('../data/books');

const router = express.Router();

const CURRENT_YEAR = new Date().getFullYear();

function validateBookPayload(body, { partial = false } = {}) {
  const errors = [];
  const clean = {};

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: ['Тело запроса должно быть JSON-объектом'], clean };
  }

  if (!partial || body.title !== undefined) {
    if (typeof body.title !== 'string' || !body.title.trim()) {
      errors.push('Поле title обязательно и должно быть непустой строкой');
    } else {
      clean.title = body.title.trim();
    }
  }

  if (!partial || body.author !== undefined) {
    if (typeof body.author !== 'string' || !body.author.trim()) {
      errors.push('Поле author обязательно и должно быть непустой строкой');
    } else {
      clean.author = body.author.trim();
    }
  }

  if (body.year !== undefined && body.year !== null && body.year !== '') {
    const yearNum = Number(body.year);
    if (!Number.isInteger(yearNum) || yearNum < 1000 || yearNum > CURRENT_YEAR + 1) {
      errors.push(`Поле year должно быть целым числом от 1000 до ${CURRENT_YEAR + 1}`);
    } else {
      clean.year = yearNum;
    }
  } else if (body.year === null) {
    clean.year = null;
  }

  if (body.isbn !== undefined && body.isbn !== null && body.isbn !== '') {
    if (typeof body.isbn !== 'string' || !body.isbn.trim()) {
      errors.push('Поле isbn должно быть непустой строкой');
    } else {
      clean.isbn = body.isbn.trim();
    }
  } else if (body.isbn === null) {
    clean.isbn = null;
  }

  if (body.genre !== undefined && body.genre !== null && body.genre !== '') {
    if (typeof body.genre !== 'string' || !body.genre.trim()) {
      errors.push('Поле genre должно быть непустой строкой');
    } else {
      clean.genre = body.genre.trim();
    }
  }

  if (body.available !== undefined) {
    if (typeof body.available !== 'boolean') {
      errors.push('Поле available должно иметь логический тип (true/false)');
    } else {
      clean.available = body.available;
    }
  }

  return { errors, clean };
}

// Валидация path-параметра :id
router.param('id', (req, res, next, id) => {
  if (!/^\d+$/.test(id) || Number(id) <= 0) {
    return res.status(400).json({ error: 'Некорректный формат ID книги' });
  }
  req.bookId = Number(id);
  next();
});

// GET /api/books (фильтрация + пагинация)
router.get('/', (req, res) => {
  const { author, genre, year, available, page = '1', limit = '10' } = req.query;

  const pageNum = Number(page);
  const limitNum = Number(limit);

  if (!Number.isInteger(pageNum) || pageNum < 1) {
    return res.status(400).json({ error: 'Параметр page должен быть целым числом >= 1' });
  }
  if (!Number.isInteger(limitNum) || limitNum < 1 || limitNum > 100) {
    return res.status(400).json({ error: 'Параметр limit должен быть целым числом от 1 до 100' });
  }

  let filtered = getAllBooks();

  if (author) {
    const q = String(author).trim().toLowerCase();
    filtered = filtered.filter((b) => b.author.toLowerCase().includes(q));
  }

  if (genre) {
    const q = String(genre).trim().toLowerCase();
    filtered = filtered.filter((b) => b.genre.toLowerCase().includes(q));
  }

  if (year !== undefined && year !== '') {
    const yearNum = Number(year);
    if (!Number.isInteger(yearNum)) {
      return res.status(400).json({ error: 'Параметр year должен быть целым числом' });
    }
    filtered = filtered.filter((b) => b.year === yearNum);
  }

  if (available !== undefined && available !== '') {
    if (available !== 'true' && available !== 'false') {
      return res.status(400).json({ error: 'Параметр available должен быть true или false' });
    }
    filtered = filtered.filter((b) => b.available === (available === 'true'));
  }

  const total = filtered.length;
  const totalPages = Math.ceil(total / limitNum);
  const startIndex = (pageNum - 1) * limitNum;
  const items = filtered.slice(startIndex, startIndex + limitNum);

  res.json({
    data: items,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages,
      hasNext: pageNum < totalPages,
      hasPrev: pageNum > 1
    }
  });
});

// GET /api/books/:id
router.get('/:id', (req, res) => {
  const book = getBookById(req.bookId);
  if (!book) {
    return res.status(404).json({ error: 'Книга не найдена' });
  }
  res.json({ data: book });
});

// POST /api/books
router.post('/', (req, res) => {
  const { errors, clean } = validateBookPayload(req.body, { partial: false });
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Ошибка валидации', details: errors });
  }

  if (clean.isbn && findBookByIsbn(clean.isbn)) {
    return res.status(409).json({
      error: 'Книга с таким ISBN уже существует'
    });
  }

  const created = createBook(clean);
  res.status(201).json({
    message: 'Книга создана',
    data: created
  });
});

// PUT /api/books/:id (полное обновление)
router.put('/:id', (req, res) => {
  if (!getBookById(req.bookId)) {
    return res.status(404).json({ error: 'Книга не найдена' });
  }

  const { errors, clean } = validateBookPayload(req.body, { partial: false });
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Ошибка валидации', details: errors });
  }

  if (clean.isbn && findBookByIsbn(clean.isbn, req.bookId)) {
    return res.status(409).json({
      error: 'Книга с таким ISBN уже существует'
    });
  }

  const updated = replaceBook(req.bookId, clean);
  res.json({
    message: 'Книга полностью обновлена',
    data: updated
  });
});

// PATCH /api/books/:id (частичное обновление)
router.patch('/:id', (req, res) => {
  if (!getBookById(req.bookId)) {
    return res.status(404).json({ error: 'Книга не найдена' });
  }

  const { errors, clean } = validateBookPayload(req.body, { partial: true });
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Ошибка валидации', details: errors });
  }

  if (Object.keys(clean).length === 0) {
    return res.status(400).json({ error: 'Не переданы поля для обновления' });
  }

  if (clean.isbn && findBookByIsbn(clean.isbn, req.bookId)) {
    return res.status(409).json({
      error: 'Книга с таким ISBN уже существует'
    });
  }

  const updated = patchBook(req.bookId, clean);
  res.json({
    message: 'Книга частично обновлена',
    data: updated
  });
});

// DELETE /api/books/:id
router.delete('/:id', (req, res) => {
  const deleted = deleteBook(req.bookId);
  if (!deleted) {
    return res.status(404).json({ error: 'Книга не найдена' });
  }

  res.json({
    message: 'Книга удалена',
    data: deleted
  });
});

module.exports = router;
