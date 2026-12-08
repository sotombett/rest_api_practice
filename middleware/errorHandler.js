function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'Маршрут не найден',
    path: req.originalUrl
  });
}

function errorHandler(err, req, res, next) {
  console.error('Ошибка сервера:', err.stack || err.message);

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'Неверный формат JSON',
      message: err.message
    });
  }

  const statusCode = err.status || 500;
  res.status(statusCode).json({
    error: statusCode === 500 ? 'Внутренняя ошибка сервера' : err.message,
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
