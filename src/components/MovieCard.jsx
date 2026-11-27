import { useEffect, useState } from 'react';
import { fetchMovie } from '../omdb.js';
import MovieLink from './MovieLink.jsx';
import MoviePoster from './MoviePoster.jsx';

export default function MovieCard({ movie, showPlot = true }) {
  const [description, setDescription] = useState('');
  const { imdbID, Title, Year } = movie;

  useEffect(() => {
    if (!showPlot) return;
    const controller = new AbortController();

    fetchMovie(imdbID, 'short', controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setDescription(data.Plot && data.Plot !== 'N/A' ? data.Plot : 'Описание отсутствует.');
        }
      })
      .catch(error => {
        if (error.name !== 'AbortError' && !controller.signal.aborted) {
          setDescription('Описание не удалось загрузить.');
        }
      });

    return () => controller.abort();
  }, [imdbID, showPlot]);

  return (
    <article className="movie-card">
      <MovieLink movie={movie}>
        <MoviePoster movie={movie} />
        <div className="movie-card__body">
          <h2>{Title}</h2>
          <p className="muted">{Year}</p>
          {showPlot && <p className={description ? 'plot' : 'plot loading'}>{description || 'Загрузка описания…'}</p>}
        </div>
      </MovieLink>
    </article>
  );
}
