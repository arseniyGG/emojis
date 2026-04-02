const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Хранилище эмодзи
const emojis = require('./emoji.json');

// Вспомогательная функция для поиска
function searchEmojis(query) {
  if (!query) return emojis;
  
  const searchTerm = query.toLowerCase();
  return emojis.filter(emoji => 
    emoji.title.toLowerCase().includes(searchTerm) ||
    emoji.keywords.toLowerCase().includes(searchTerm) ||
    emoji.symbol === query
  );
}

// Вспомогательная функция для пагинации
function paginate(items, page = 1, limit = 20) {
  // Приводим к числам и устанавливаем значения по умолчанию
  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 20)); // Максимум 100, минимум 1
  
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;
  
  const paginatedItems = items.slice(startIndex, endIndex);
  
  return {
    data: paginatedItems,
    pagination: {
      currentPage: pageNum,
      itemsPerPage: limitNum,
      totalItems: items.length,
      totalPages: Math.ceil(items.length / limitNum),
      hasNextPage: endIndex < items.length,
      hasPrevPage: startIndex > 0
    }
  };
}

// GET - получить все эмодзи с пагинацией и поиском
app.get('/api/emojis', (req, res) => {
  const { q, page, limit } = req.query;
  
  // Сначала выполняем поиск, если есть query параметр
  let results = searchEmojis(q);
  
  // Применяем пагинацию
  const paginatedResults = paginate(results, page, limit);
  
  res.json({
    success: true,
    ...paginatedResults
  });
});

// GET - получить эмодзи по ID
app.get('/api/emojis/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const emoji = emojis.find(e => e.id === id);
  
  if (!emoji) {
    return res.status(404).json({
      success: false,
      message: 'Emoji not found'
    });
  }
  
  res.json({
    success: true,
    data: emoji
  });
});

// GET - поиск по ключевым словам с пагинацией
app.get('/api/emojis/search/:keyword', (req, res) => {
  const keyword = req.params.keyword;
  const { page, limit } = req.query;
  
  let results = searchEmojis(keyword);
  const paginatedResults = paginate(results, page, limit);
  
  res.json({
    success: true,
    searchTerm: keyword,
    ...paginatedResults
  });
});

// POST - добавить новый эмодзи
app.post('/api/emojis', (req, res) => {
  const { title, symbol, keywords } = req.body;
  
  if (!title || !symbol || !keywords) {
    return res.status(400).json({
      success: false,
      message: 'Please provide title, symbol and keywords'
    });
  }
  
  const newEmoji = {
    id: emojis.length + 1,
    title,
    symbol,
    keywords
  };
  
  emojis.push(newEmoji);
  
  res.status(201).json({
    success: true,
    data: newEmoji
  });
});

// PUT - обновить эмодзи
app.put('/api/emojis/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { title, symbol, keywords } = req.body;
  const emojiIndex = emojis.findIndex(e => e.id === id);
  
  if (emojiIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Emoji not found'
    });
  }
  
  emojis[emojiIndex] = {
    ...emojis[emojiIndex],
    title: title || emojis[emojiIndex].title,
    symbol: symbol || emojis[emojiIndex].symbol,
    keywords: keywords || emojis[emojiIndex].keywords
  };
  
  res.json({
    success: true,
    data: emojis[emojiIndex]
  });
});

// DELETE - удалить эмодзи
app.delete('/api/emojis/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const emojiIndex = emojis.findIndex(e => e.id === id);
  
  if (emojiIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Emoji not found'
    });
  }
  
  const deletedEmoji = emojis.splice(emojiIndex, 1)[0];
  
  res.json({
    success: true,
    message: 'Emoji deleted successfully',
    data: deletedEmoji
  });
});

// GET - получить случайное эмодзи
app.get('/api/emojis/random', (req, res) => {
  const randomIndex = Math.floor(Math.random() * emojis.length);
  const randomEmoji = emojis[randomIndex];
  
  res.json({
    success: true,
    data: randomEmoji
  });
});

// GET - получить все уникальные ключевые слова
app.get('/api/keywords', (req, res) => {
  const allKeywords = emojis.flatMap(emoji => 
    emoji.keywords.split(' ').filter(keyword => keyword.trim())
  );
  const uniqueKeywords = [...new Set(allKeywords)];
  
  res.json({
    success: true,
    count: uniqueKeywords.length,
    data: uniqueKeywords
  });
});

// Обработка 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`Emoji Finder API server is running on port ${PORT}`);
  console.log(`Test the API: http://localhost:${PORT}/api/emojis`);
  console.log(`With pagination: http://localhost:${PORT}/api/emojis?limit=5&page=2`);
});

module.exports = app;