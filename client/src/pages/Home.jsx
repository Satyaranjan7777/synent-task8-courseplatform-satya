import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="container">
      <div className="card">
        <h1 className="card-title">Welcome to Online Course Platform</h1>
        <p className="card-subtitle">
          {user
            ? `Signed in as ${user.name} (${user.email}) — Role: ${user.role}`
            : 'Browse courses, enroll, and track your learning progress.'}
        </p>

        {!user && (
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link to="/register" className="btn btn-primary">
              Get Started
            </Link>
            <Link to="/login" className="btn btn-outline">
              Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
