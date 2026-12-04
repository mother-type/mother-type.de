import { Link, useLocation } from 'react-router-dom';
import '../css/elements/grid.css';
import '../css/index.css';

function MenuItem({ href, color, text, logo, onClick, isActive, rightText }) {
  const location = useLocation();
  const isInternal = typeof href === 'string' && href.startsWith('/');
  const active =
    typeof isActive === 'boolean'
      ? isActive
      : isInternal && (href === '/' ? location.pathname === '/' : location.pathname.startsWith(href));

  const className = `grid-item grid-item--link grid-item__color ${color}${active ? ' is-active' : ''}`;
  const content = (
    <>
      {logo ? <span className="logo">{text}</span> : <span>{text}</span>}
      {rightText && <span className="grid-item__meta">{rightText}</span>}
    </>
  );

  if (onClick) {
    return (
      <button type="button" className={`${className} grid-item--button`} onClick={onClick}>
        {content}
      </button>
    );
  }

  if (isInternal) {
    return (
      <Link className={className} to={href}>
        {content}
      </Link>
    );
  }

  const isExternal = typeof href === 'string' && href.startsWith('http');
  return (
    <a
      className={className}
      href={href}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
    >
      {content}
    </a>
  );
}

export default MenuItem;
