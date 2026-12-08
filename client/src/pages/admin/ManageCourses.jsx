import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios';

const ManageCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCourses = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/courses');
      setCourses(data.courses || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleConfirmDelete = async () => {
    if (!courseToDelete || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/courses/${courseToDelete._id}`);
      toast.success('Course deleted successfully');
      setCourseToDelete(null);
      await fetchCourses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete course.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-box">
        <div className="spinner" />
        Loading courses...
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="card-title">Manage Courses</h1>
          <p className="card-subtitle" style={{ marginBottom: 0 }}>
            Create, edit, or remove courses
          </p>
        </div>
        <Link to="/admin/courses/new" className="btn btn-primary">
          + Add Course
        </Link>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}{' '}
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ marginLeft: '10px' }}
            onClick={fetchCourses}
          >
            Retry
          </button>
        </div>
      )}

      {!error && courses.length === 0 ? (
        <div className="card empty-state">
          <h2 className="card-title">No courses yet</h2>
          <p className="card-subtitle">
            Create your first course to get started.
          </p>
          <Link to="/admin/courses/new" className="btn btn-primary">
            Add Course
          </Link>
        </div>
      ) : (
        <div className="card table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Price</th>
                <th>Modules</th>
                <th>Lessons</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course._id}>
                  <td>{course.title}</td>
                  <td>{course.category}</td>
                  <td>{course.price === 0 ? 'Free' : `₹${course.price}`}</td>
                  <td>{course.moduleCount}</td>
                  <td>{course.lessonCount}</td>
                  <td>
                    <div className="table-actions">
                      <Link
                        to={`/admin/courses/${course._id}/edit`}
                        className="btn btn-outline btn-sm"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => setCourseToDelete(course)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {courseToDelete && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h2 className="card-title" style={{ fontSize: '1.2rem' }}>
              Delete Course
            </h2>
            <p className="card-subtitle" style={{ marginBottom: 0 }}>
              Are you sure you want to delete{' '}
              <strong>{courseToDelete.title}</strong>? This will also remove all
              related enrollments.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setCourseToDelete(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageCourses;
