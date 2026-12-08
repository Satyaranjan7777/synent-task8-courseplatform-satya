import { useEffect, useMemo, useState } from 'react';
import api from '../../api/axios';

const Enrollments = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEnrollments = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/enrollments');
      setEnrollments(data.enrollments || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load enrollments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return enrollments;
    return enrollments.filter(
      (e) =>
        e.user?.name?.toLowerCase().includes(q) ||
        e.user?.email?.toLowerCase().includes(q) ||
        e.course?.title?.toLowerCase().includes(q)
    );
  }, [enrollments, search]);

  if (loading) {
    return (
      <div className="loading-box">
        <div className="spinner" />
        Loading enrollments...
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="card-title">Enrollments</h1>
          <p className="card-subtitle" style={{ marginBottom: 0 }}>
            Student enrollments and learning progress
          </p>
        </div>
      </div>

      <div className="filters-bar">
        <input
          type="search"
          className="form-input search-input"
          placeholder="Search by student name, email, or course title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && (
        <div className="alert alert-error">
          {error}{' '}
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ marginLeft: '10px' }}
            onClick={fetchEnrollments}
          >
            Retry
          </button>
        </div>
      )}

      {!error && filtered.length === 0 ? (
        <div className="card empty-state">
          <h2 className="card-title">No enrollments found</h2>
          <p className="card-subtitle">
            Enrollments will appear here once students join courses.
          </p>
        </div>
      ) : (
        <div className="card table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Email</th>
                <th>Course</th>
                <th>Progress</th>
                <th>Enrolled Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item._id}>
                  <td>{item.user?.name || 'N/A'}</td>
                  <td>{item.user?.email || 'N/A'}</td>
                  <td>{item.course?.title || 'Deleted Course'}</td>
                  <td>{item.progress}%</td>
                  <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Enrollments;
