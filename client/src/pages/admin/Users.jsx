import { useEffect, useMemo, useState } from 'react';
import api from '../../api/axios';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data.users || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q)
    );
  }, [users, search]);

  if (loading) {
    return (
      <div className="loading-box">
        <div className="spinner" />
        Loading users...
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="card-title">Users</h1>
          <p className="card-subtitle" style={{ marginBottom: 0 }}>
            All registered accounts
          </p>
        </div>
      </div>

      <div className="filters-bar">
        <input
          type="search"
          className="form-input search-input"
          placeholder="Search users by name or email..."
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
            onClick={fetchUsers}
          >
            Retry
          </button>
        </div>
      )}

      {!error && filteredUsers.length === 0 ? (
        <div className="card empty-state">
          <h2 className="card-title">No users found</h2>
          <p className="card-subtitle">Try a different search term.</p>
        </div>
      ) : (
        <div className="card table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Verified</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className="badge badge-muted">{u.role}</span>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        u.isVerified ? 'badge-success' : 'badge-muted'
                      }`}
                    >
                      {u.isVerified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Users;
