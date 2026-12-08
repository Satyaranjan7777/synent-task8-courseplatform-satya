import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const FALLBACK_THUMB =
  'https://via.placeholder.com/400x225/e2e8f0/475569?text=Course';

const MyCourses = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEnrollments = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/enrollments/my');
      setEnrollments(data.enrollments || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load your enrolled courses.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollments();
  }, []);

  if (loading) {
    return <div className="loading-box">Loading your courses...</div>;
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="card-title">My Courses</h1>
          <p className="card-subtitle" style={{ marginBottom: 0 }}>
            Track your progress and continue learning
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}{' '}
          <button
            type="button"
            className="btn btn-outline"
            style={{ marginLeft: '12px', padding: '4px 10px' }}
            onClick={fetchEnrollments}
          >
            Retry
          </button>
        </div>
      )}

      {!error && enrollments.length === 0 ? (
        <div className="card empty-state">
          <h2 className="card-title">You haven&apos;t enrolled in any courses yet</h2>
          <p className="card-subtitle">
            Browse our catalog and start learning something new today.
          </p>
          <Link to="/courses" className="btn btn-primary">
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="courses-grid">
          {enrollments.map((enrollment) => {
            const { course, progress } = enrollment;
            return (
              <div key={enrollment._id} className="course-card">
                <img
                  src={course.thumbnail || FALLBACK_THUMB}
                  alt={course.title}
                  className="course-thumb"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_THUMB;
                  }}
                />
                <div className="course-card-body">
                  <span className="course-badge">{course.category}</span>
                  <h2 className="course-card-title">{course.title}</h2>

                  <div className="progress-wrapper">
                    <div className="progress-header">
                      <span>Progress</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <Link
                    to={`/learn/${course._id}`}
                    className="btn btn-primary btn-full"
                    style={{ marginTop: 'auto' }}
                  >
                    Continue Learning
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyCourses;
