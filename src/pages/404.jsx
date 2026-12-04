import { Link } from 'react-router-dom';

function FourOhFour() {
  return (
    <article className="section-box">
      <div className="main">
        <h1>404</h1>
        <p>It seems like the page you’re looking for doesn’t exist.</p>
        <Link to="/" className="button">
          Head Home
        </Link>
        <p className="FourOhFour__emoji">☺</p>
      </div>
    </article>
  );
}

export default FourOhFour;
