import { Link } from 'react-router-dom';

export default function MovieLink({ movie, children }) {
  return (
    <Link className="movie-card__link" aria-label={movie.Title} to={`/movie/${movie.imdbID}`} state={{ movie }}>
      {children}
    </Link>
  );
}
