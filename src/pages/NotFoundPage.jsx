import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <>
      <h1>404. Страница не найдена</h1>
      <Link to="/">Вернуться на главную</Link>
    </>
  );
}
