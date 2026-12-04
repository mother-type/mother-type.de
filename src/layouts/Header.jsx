import '../css/index.css';
import '../css/elements/grid.css';
import MenuItem from './MenuItem.jsx';

function Header({ theme, onToggleTheme }) {
  return (
    <header className="site-header">
      <nav className="nav-grid" aria-label="Primary">
        <MenuItem href="/" color="black" text="Mother" logo={true} isActive={false} />
        <div className="grid-item nav-grid__spacer" aria-hidden="true" />
        <MenuItem href="/about" color="gray" text="About" />
        <MenuItem href="mailto:itsprinterscanner@gmail.com" color="blue" text="Contact" />
        <MenuItem
          color="green"
          text={theme === 'dark' ? 'Light' : 'Dark'}
          rightText={theme === 'dark' ? '☀' : '☾'}
          onClick={onToggleTheme}
        />
      </nav>
    </header>
  );
}

export default Header;
