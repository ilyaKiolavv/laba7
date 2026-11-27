import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import MoviePoster from '../components/MoviePoster.jsx';
import { fetchMovie } from '../omdb.js';

export default function MovieDetailsPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const preview = state?.movie?.imdbID === id ? state.movie : null;
  const current = result?.id === id ? result : null;
  const movie = current?.movie ?? preview;

  useEffect(() => {
    const controller = new AbortController();
    fetchMovie(id, 'full', controller.signal)
      .then(data => {
        if (!controller.signal.aborted) setResult({ id, movie: data });
      })
      .catch(error => {
        if (error.name !== 'AbortError' && !controller.signal.aborted) {
          setResult({ id, error: error.message });
        }
      });
    return () => controller.abort();
  }, [id]);

  return (
    <>
      <button className="secondary" type="button" onClick={() => {
        if (preview) navigate(-1);
        else navigate('/search');
      }}>← Назад</button>
      {!current && <p role="status">Загрузка сведений о фильме…</p>}
      {current?.error && <p role="alert" className="error">Ошибка: {current.error}</p>}
      {movie && (
        <article className="details panel">
          <MoviePoster key={movie.Poster} movie={movie} />
          <div>
            <h1>{movie.Title}</h1>
            <p className="muted">{movie.Year}</p>
            {current?.movie && (
              <>
                {movie.Genre && movie.Genre !== 'N/A' && <p><strong>Жанр:</strong> {movie.Genre}</p>}
                {movie.Director && movie.Director !== 'N/A' && <p><strong>Режиссёр:</strong> {movie.Director}</p>}
                <p>{movie.Plot && movie.Plot !== 'N/A' ? movie.Plot : 'Описание отсутствует.'}</p>
              </>
            )}
          </div>
        </article>
      )}
    </>
  );
}
