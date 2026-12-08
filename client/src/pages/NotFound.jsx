import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="container">
      <div className="card empty-state">
        <h1 className="card-title">404 - Page Not Found</h1>
        <p className="card-subtitle">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/" className="btn btn-primary">
          Go Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
