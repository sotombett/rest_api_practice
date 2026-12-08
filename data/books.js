const initialTimestamp = '2024-01-01T00:00:00.000Z';

let books = [
  {
    id: 1,
    title: 'JavaScript для начинающих',
    author: 'Иван Иванов',
    year: 2023,
    isbn: '978-5-00100-001-1',
    genre: 'Программирование',
    available: true,
    createdAt: initialTimestamp,
    updatedAt: initialTimestamp
  },
  {
    id: 2,
    title: 'Чистый код',
    author: 'Роберт Мартин',
    year: 2019,
    isbn: '978-5-4461-0960-9',
    genre: 'Программирование',
    available: true,
    createdAt: initialTimestamp,
    updatedAt: initialTimestamp
  },
  {
    id: 3,
    title: 'Дюна',
    author: 'Фрэнк Герберт',
    year: 2020,
    isbn: '978-5-17-118366-0',
    genre: 'Фантастика',
    available: true,
    createdAt: initialTimestamp,
    updatedAt: initialTimestamp
  },
  {
    id: 4,
    title: 'Солярис',
    author: 'Станислав Лем',
    year: 2021,
    isbn: '978-5-17-120451-8',
    genre: 'Фантастика',
    available: false,
    createdAt: initialTimestamp,
    updatedAt: initialTimestamp
  },
  {
    id: 5,
    title: 'Мастер и Маргарита',
    author: 'Михаил Булгаков',
    year: 2018,
    isbn: '978-5-389-01667-5',
    genre: 'Классика',
    available: true,
    createdAt: initialTimestamp,
    updatedAt: initialTimestamp
  }
];

function getAllBooks() {
  return books;
}

function getBookById(id) {
  return books.find((b) => b.id === id) || null;
}

function findBookByIsbn(isbn, excludeId = null) {
  if (!isbn) return null;
  const normalized = String(isbn).trim().toLowerCase();
  return books.find(
    (b) => b.isbn && b.isbn.toLowerCase() === normalized && b.id !== excludeId
  ) || null;
}

function createBook(data) {
  const now = new Date().toISOString();
  const nextId = books.length > 0 ? Math.max(...books.map((b) => b.id)) + 1 : 1;

  const newBook = {
    id: nextId,
    title: data.title,
    author: data.author,
    year: data.year ?? null,
    isbn: data.isbn ?? null,
    genre: data.genre ?? 'Без жанра',
    available: data.available ?? true,
    createdAt: now,
    updatedAt: now
  };

  books.push(newBook);
  return newBook;
}

function replaceBook(id, data) {
  const index = books.findIndex((b) => b.id === id);
  if (index === -1) return null;

  const existing = books[index];
  const updated = {
    id: existing.id,
    title: data.title,
    author: data.author,
    year: data.year ?? null,
    isbn: data.isbn ?? null,
    genre: data.genre ?? 'Без жанра',
    available: data.available ?? true,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString()
  };

  books[index] = updated;
  return updated;
}

function patchBook(id, updates) {
  const index = books.findIndex((b) => b.id === id);
  if (index === -1) return null;

  const updated = {
    ...books[index],
    ...updates,
    id: books[index].id,
    createdAt: books[index].createdAt,
    updatedAt: new Date().toISOString()
  };

  books[index] = updated;
  return updated;
}

function deleteBook(id) {
  const index = books.findIndex((b) => b.id === id);
  if (index === -1) return null;
  return books.splice(index, 1)[0];
}

module.exports = {
  getAllBooks,
  getBookById,
  findBookByIsbn,
  createBook,
  replaceBook,
  patchBook,
  deleteBook
};
