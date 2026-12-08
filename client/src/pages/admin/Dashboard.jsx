import { useEffect, useState } from 'react';
import api from '../../api/axios';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalUsers: 0,
    totalEnrollments: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const [coursesRes, usersRes, enrollmentsRes] = await Promise.all([
        api.get('/courses'),
        api.get('/admin/users'),
        api.get('/admin/enrollments'),
      ]);

      const courses = coursesRes.data.courses || [];
      const users = usersRes.data.users || [];
      const enrollments = enrollmentsRes.data.enrollments || [];

      const priceMap = new Map(courses.map((c) => [c._id, Number(c.price) || 0]));
      const totalRevenue = enrollments.reduce((sum, enrollment) => {
        const courseId = enrollment.course?._id || enrollment.course;
        return sum + (priceMap.get(courseId) || 0);
      }, 0);

      setStats({
        totalCourses: courses.length,
        totalUsers: users.length,
        totalEnrollments: enrollments.length,
        totalRevenue,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard stats.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="loading-box">
        <div className="spinner" />
        Loading dashboard...
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="card-title">Admin Dashboard</h1>
          <p className="card-subtitle" style={{ marginBottom: 0 }}>
            Platform overview and key metrics
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}{' '}
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ marginLeft: '10px' }}
            onClick={fetchStats}
          >
            Retry
          </button>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Courses</div>
          <div className="stat-value">{stats.totalCourses}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Users</div>
          <div className="stat-value">{stats.totalUsers}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Enrollments</div>
          <div className="stat-value">{stats.totalEnrollments}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value">₹{stats.totalRevenue}</div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
