import { NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <header>
      <nav className="navbar" aria-label="Основное меню">
        <NavLink to="/" end>Главная</NavLink>
        <NavLink to="/search">Поиск фильмов</NavLink>
      </nav>
    </header>
  );
}
