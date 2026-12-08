import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading-box">Loading...</div>;
  }

  if (user) {
    return <Navigate to="/courses" replace />;
  }

  return (
    <div className="container">
      <div className="card">
        <h1 className="card-title">Welcome to Online Course Platform</h1>
        <p className="card-subtitle">
          Browse courses, enroll, and track your learning progress.
        </p>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/register" className="btn btn-primary">
            Get Started
          </Link>
          <Link to="/login" className="btn btn-outline">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;
