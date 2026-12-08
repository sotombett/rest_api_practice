#!/usr/bin/env bash
# Тестовые curl-запросы для Books REST API (ПР №21)
# Перед запуском выполните: npm install && npm start

BASE_URL="http://localhost:3000"

# 1. Информация об API
curl -i "$BASE_URL/"

# 2. Получить все книги (с пагинацией по умолчанию)
curl -i "$BASE_URL/api/books"

# 3. Фильтрация и пагинация
curl -i -G "$BASE_URL/api/books" \
  --data-urlencode "author=Иван" \
  --data-urlencode "genre=Программирование" \
  --data-urlencode "page=1" \
  --data-urlencode "limit=10"

# 4. Фильтрация по году
curl -i "$BASE_URL/api/books?year=2020"

# 5. Получить книгу по ID
curl -i "$BASE_URL/api/books/1"

# 6. Книга не найдена (404) и некорректный ID (400)
curl -i "$BASE_URL/api/books/999"
curl -i "$BASE_URL/api/books/abc"

# 7. Создать новую книгу (201)
curl -i -X POST "$BASE_URL/api/books" \
  -H "Content-Type: application/json" \
  -d '{"title":"Node.js в действии","author":"Алексей Петров","year":2024,"isbn":"123-456-789","genre":"Программирование"}'

# 8. Проверка уникальности ISBN (409)
curl -i -X POST "$BASE_URL/api/books" \
  -H "Content-Type: application/json" \
  -d '{"title":"Дубликат","author":"Тест","isbn":"123-456-789"}'

# 9. Ошибка валидации без обязательных полей (400)
curl -i -X POST "$BASE_URL/api/books" \
  -H "Content-Type: application/json" \
  -d '{"year":2024}'

# 10. Полное обновление книги (PUT)
curl -i -X PUT "$BASE_URL/api/books/1" \
  -H "Content-Type: application/json" \
  -d '{"title":"Обновленное название","author":"Новый автор","year":2024,"genre":"Программирование","available":true}'

# 11. Частичное обновление книги (PATCH)
curl -i -X PATCH "$BASE_URL/api/books/1" \
  -H "Content-Type: application/json" \
  -d '{"available":false}'

# 12. Удаление книги (DELETE)
curl -i -X DELETE "$BASE_URL/api/books/2"

# 13. Несуществующий маршрут (404) и битый JSON (400)
curl -i "$BASE_URL/api/unknown"
curl -i -X POST "$BASE_URL/api/books" \
  -H "Content-Type: application/json" \
  -d '{invalid json}'
