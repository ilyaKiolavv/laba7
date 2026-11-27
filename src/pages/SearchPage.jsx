import { useSearchParams } from 'react-router-dom';
import MovieSearch from '../components/MovieSearch.jsx';

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q')?.trim() ?? '';

  return (
    <>
      <h1>Поиск фильмов</h1>
      <MovieSearch
        key={query}
        query={query}
        onSearch={value => { if (value !== query) setParams({ q: value }); }}
      />
    </>
  );
}
