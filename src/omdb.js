const apiKey = import.meta.env.VITE_OMDB_API_KEY;

async function requestOmdb(params, signal) {
  if (!apiKey?.trim()) {
    throw new Error('Добавьте ключ OMDb в .env.local и перезапустите Vite.');
  }

  const query = new URLSearchParams({ ...params, apikey: apiKey.trim() });
  const response = await fetch(`https://www.omdbapi.com/?${query}`, { signal });
  if (response.status === 401) throw new Error('OMDb отклонил ключ. Проверьте ключ и его активацию.');
  if (!response.ok) throw new Error(`OMDb вернул HTTP ${response.status}.`);
  const data = await response.json();
  if (data?.Response !== 'True' && data?.Response !== 'False') {
    throw new Error('OMDb вернул ответ в неожиданном формате.');
  }
  return data;
}

export async function searchMovies(title, page, signal) {
  const data = await requestOmdb({ s: title, page }, signal);
  if (data.Response === 'False' && /^movie not found[!.]?$/i.test(data.Error?.trim() ?? '')) {
    return { movies: [], total: 0 };
  }
  if (data.Response === 'False') throw new Error(data.Error || 'Ошибка поиска OMDb.');
  return {
    movies: Array.isArray(data.Search) ? data.Search : [],
    total: Number(data.totalResults) || 0,
  };
}

export async function fetchMovie(id, plot, signal) {
  const data = await requestOmdb({ i: id, plot }, signal);
  if (data.Response !== 'True') throw new Error(data.Error || 'Фильм не найден.');
  return data;
}
