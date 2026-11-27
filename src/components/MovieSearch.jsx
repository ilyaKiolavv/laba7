import { useEffect, useState } from 'react';
import { searchMovies } from '../omdb.js';
import { readHistory, saveHistory } from '../storage.js';
import MovieCard from './MovieCard.jsx';

export default function MovieSearch({ query, onSearch }) {
  const [input, setInput] = useState(query);
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [yearFrom, setYearFrom] = useState('');
  const [yearTo, setYearTo] = useState('');
  const [history, setHistory] = useState(readHistory);
  const [result, setResult] = useState(null);
  const [emptyInput, setEmptyInput] = useState(false);
  const loading = Boolean(query) && result?.page !== page;

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();

    searchMovies(query, page, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) setResult({ ...data, page });
      })
      .catch(error => {
        if (error.name !== 'AbortError' && !controller.signal.aborted) {
          setResult({ error: error.message, page });
        }
      });

    return () => controller.abort();
  }, [query, page, attempt]);

  function submit(title) {
    const value = title.trim();
    if (loading) return;
    setEmptyInput(!value);
    if (!value) return;

    const updated = [value, ...history.filter(item => item.toLowerCase() !== value.toLowerCase())].slice(0, 5);
    saveHistory(updated);
    setHistory(updated);
    if (value === query) changePage(1);
    onSearch(value);
  }

  function changePage(nextPage) {
    setResult(null);
    setPage(nextPage);
    setAttempt(value => value + 1);
  }

  const yearsInvalid = yearFrom !== '' && yearTo !== '' && Number(yearFrom) > Number(yearTo);
  const movies = result?.movies ?? [];
  const displayed = yearsInvalid ? [] : movies.filter(movie => {
    if (!yearFrom && !yearTo) return true;
    const year = Number(movie.Year?.match(/^\d{4}/)?.[0]);
    return Number.isFinite(year) && (!yearFrom || year >= Number(yearFrom))
      && (!yearTo || year <= Number(yearTo));
  });
  const pageCount = Math.min(100, Math.ceil((result?.total ?? 0) / 10));

  return (
    <>
      <form className="search-form panel" onSubmit={event => {
        event.preventDefault();
        submit(input);
      }}>
        <label className="field search-field">
          Название фильма
          <input value={input} placeholder="Например, Matrix" onChange={event => {
            setInput(event.target.value);
            setEmptyInput(false);
          }} />
        </label>
        <button disabled={loading}>Найти</button>
        {emptyInput && <p className="error" role="alert">Введите название фильма.</p>}
      </form>

      {history.length > 0 && (
        <div className="history">
          <span className="muted">Недавние запросы</span>
          {history.map(item => (
            <button type="button" className="secondary" disabled={loading} key={item} onClick={() => {
              setInput(item);
              submit(item);
            }}>{item}</button>
          ))}
        </div>
      )}

      {!query && <p className="muted">Введите название фильма и нажмите «Найти».</p>}
      {loading && <p role="status">Загрузка фильмов…</p>}
      {!loading && result?.error && <p role="alert" className="error">Ошибка: {result.error}</p>}
      {!loading && result?.error && page > 1 && (
        <nav className="pagination" aria-label="Действия при ошибке загрузки страницы">
          <button type="button" onClick={() => changePage(page - 1)}>Предыдущая</button>
          <button type="button" onClick={() => changePage(page)}>Повторить загрузку</button>
        </nav>
      )}
      {!loading && result?.movies?.length === 0 && <p>Ничего не найдено.</p>}
      {query && (
        <div className="filters">
          <label className="field">Год от<input type="number" value={yearFrom} onChange={event => setYearFrom(event.target.value)} /></label>
          <label className="field">Год до<input type="number" value={yearTo} onChange={event => setYearTo(event.target.value)} /></label>
          <span className="muted">Фильтр применяется к текущей странице.</span>
        </div>
      )}
      {yearsInvalid && <p className="error" role="alert">Год «от» должен быть не больше года «до».</p>}
      {!loading && movies.length > 0 && !yearsInvalid && displayed.length === 0 && (
        <p>На этой странице нет фильмов за указанные годы.</p>
      )}
      {!loading && displayed.length > 0 && (
        <div className="movie-grid">
          {displayed.map(movie => <MovieCard key={movie.imdbID} movie={movie} />)}
        </div>
      )}
      {!loading && pageCount > 1 && (
        <nav className="pagination" aria-label="Страницы поиска">
          <button type="button" disabled={page === 1} onClick={() => changePage(page - 1)}>Предыдущая</button>
          <span>Страница {page} из {pageCount}</span>
          <button type="button" disabled={page >= pageCount} onClick={() => changePage(page + 1)}>Следующая</button>
        </nav>
      )}
    </>
  );
}
