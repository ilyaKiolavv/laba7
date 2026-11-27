const historyKey = 'movie-search-history';

export function readHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(historyKey) ?? '[]');
    return Array.isArray(saved) ? saved.filter(value => typeof value === 'string').slice(0, 5) : [];
  } catch {
    return [];
  }
}

export function saveHistory(queries) {
  try {
    localStorage.setItem(historyKey, JSON.stringify(queries));
  } catch {
    // Поиск остаётся доступен, если браузер заблокировал хранилище.
  }
}
