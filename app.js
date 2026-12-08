const express = require('express');
const logger = require('./middleware/logger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const booksRouter = require('./routes/books');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(logger);

app.get('/', (req, res) => {
  res.json({
    message: 'Books REST API (Практическая работа №21)',
    endpoints: {
      'GET /api/books': 'Список книг (фильтры: author, genre, year, available; пагинация: page, limit)',
      'GET /api/books/:id': 'Получить книгу по ID',
      'POST /api/books': 'Создать новую книгу',
      'PUT /api/books/:id': 'Полное обновление книги',
      'PATCH /api/books/:id': 'Частичное обновление книги',
      'DELETE /api/books/:id': 'Удалить книгу'
    }
  });
});

app.use('/api/books', booksRouter);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
