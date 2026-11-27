import { useEffect, useState } from 'react';
import MovieCard from '../components/MovieCard.jsx';
import { searchMovies } from '../omdb.js';

export default function HomePage() {
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    searchMovies('Marvel', 1, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) setResult(data);
      })
      .catch(error => {
        if (error.name !== 'AbortError' && !controller.signal.aborted) {
          setResult({ error: error.message });
        }
      });
    return () => controller.abort();
  }, []);

  return (
    <>
      <h1>Подборка Marvel</h1>
      {!result && <p role="status">Загрузка подборки…</p>}
      {result?.error && <p role="alert" className="error">Ошибка: {result.error}</p>}
      {result?.movies?.length === 0 && <p>Фильмы не найдены.</p>}
      {result?.movies?.length > 0 && (
        <div className="movie-grid">
          {result.movies.map(movie => (
            <MovieCard key={movie.imdbID} movie={movie} showPlot={false} />
          ))}
        </div>
      )}
    </>
  );
}
