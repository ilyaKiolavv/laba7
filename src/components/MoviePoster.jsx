import { useState } from 'react';

export default function MoviePoster({ movie }) {
  const [failed, setFailed] = useState(false);
  const url = !failed && movie.Poster && movie.Poster !== 'N/A'
    ? movie.Poster
    : `${import.meta.env.BASE_URL}no-poster.svg`;

  return (
    <img
      className="poster"
      src={url}
      alt={`Постер: ${movie.Title}`}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
