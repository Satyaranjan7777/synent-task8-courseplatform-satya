import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const FALLBACK_THUMB =
  'https://via.placeholder.com/400x225/e2e8f0/475569?text=Course';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await api.get('/courses/categories');
        setCategories(data.categories || []);
      } catch {
        // Non-fatal; dropdown will just show All Categories
      }
    };
    fetchCategories();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (debouncedSearch) params.search = debouncedSearch;
      if (category) params.category = category;

      const { data } = await api.get('/courses', { params });
      setCourses(data.courses || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [debouncedSearch, category]);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="card-title">Explore Courses</h1>
          <p className="card-subtitle" style={{ marginBottom: 0 }}>
            Find the right course to level up your skills
          </p>
        </div>
      </div>

      <div className="filters-bar">
        <input
          type="search"
          className="form-input search-input"
          placeholder="Search courses by title or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="form-input category-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}{' '}
          <button
            type="button"
            className="btn btn-outline"
            style={{ marginLeft: '12px', padding: '4px 10px' }}
            onClick={fetchCourses}
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="courses-grid">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="course-card">
              <div className="skeleton" style={{ height: '170px', borderRadius: 0 }} />
              <div className="course-card-body">
                <div
                  className="skeleton"
                  style={{ height: '20px', width: '40%', marginBottom: '12px' }}
                />
                <div
                  className="skeleton"
                  style={{ height: '24px', width: '85%', marginBottom: '16px' }}
                />
                <div
                  className="skeleton"
                  style={{ height: '18px', width: '60%', marginTop: 'auto' }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="card empty-state">
          <h2 className="card-title">No courses found</h2>
          <p className="card-subtitle">
            Try adjusting your search query or selecting a different category.
          </p>
          {(search || category) && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setSearch('');
                setCategory('');
              }}
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="courses-grid">
          {courses.map((course) => (
            <Link
              key={course._id}
              to={`/courses/${course._id}`}
              className="course-card"
              style={{ textDecoration: 'none' }}
            >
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
                <div className="course-card-meta">
                  <span className="course-price">
                    {course.price === 0 ? 'Free' : `₹${course.price}`}
                  </span>
                  <span className="course-lessons">
                    {course.lessonCount} {course.lessonCount === 1 ? 'lesson' : 'lessons'}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Courses;
