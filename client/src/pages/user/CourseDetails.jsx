import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { enrollWithRazorpay } from '../../utils/razorpay';

const FALLBACK_THUMB =
  'https://via.placeholder.com/600x340/e2e8f0/475569?text=Course';

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [expandedModules, setExpandedModules] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const [courseRes, enrollmentsRes] = await Promise.all([
          api.get(`/courses/${id}`),
          api.get('/enrollments/my'),
        ]);

        const fetchedCourse = courseRes.data.course;
        setCourse(fetchedCourse);

        if (fetchedCourse?.modules?.length > 0) {
          setExpandedModules({ [fetchedCourse.modules[0]._id]: true });
        }

        const enrolled = (enrollmentsRes.data.enrollments || []).some(
          (item) => item.course?._id === id
        );
        setIsEnrolled(enrolled);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load course details.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  const toggleModule = (moduleId) => {
    setExpandedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  const handleEnroll = () => {
    if (!course || enrolling) return;
    setEnrolling(true);

    enrollWithRazorpay({
      courseId: course._id,
      user,
      onSuccess: () => {
        navigate('/my-courses');
      },
      onFinally: () => {
        setEnrolling(false);
      },
    });
  };

  if (loading) {
    return <div className="loading-box">Loading course details...</div>;
  }

  if (error) {
    return (
      <div className="container">
        <div className="alert alert-error">{error}</div>
        <Link to="/courses" className="btn btn-outline">
          Back to Courses
        </Link>
      </div>
    );
  }

  if (!course) return null;

  const totalLessons = (course.modules || []).reduce(
    (sum, mod) => sum + (mod.lessons ? mod.lessons.length : 0),
    0
  );

  return (
    <div className="container">
      <div style={{ marginBottom: '20px' }}>
        <Link to="/courses" className="nav-link">
          &larr; Back to Courses
        </Link>
      </div>

      <div className="course-details-grid">
        <div>
          <div className="card" style={{ marginBottom: '24px' }}>
            <span className="course-badge">{course.category}</span>
            <h1 className="card-title">{course.title}</h1>
            <p className="card-subtitle" style={{ marginBottom: 0 }}>
              {course.description}
            </p>
          </div>

          <div className="card">
            <h2 className="card-title" style={{ fontSize: '1.25rem', marginBottom: '16px' }}>
              Course Curriculum ({course.modules?.length || 0} modules, {totalLessons} lessons)
            </h2>

            {!course.modules || course.modules.length === 0 ? (
              <p className="card-subtitle" style={{ marginBottom: 0 }}>
                Curriculum coming soon.
              </p>
            ) : (
              course.modules.map((mod, idx) => {
                const isOpen = Boolean(expandedModules[mod._id]);
                return (
                  <div key={mod._id} className="accordion-item">
                    <button
                      type="button"
                      className="accordion-header"
                      onClick={() => toggleModule(mod._id)}
                    >
                      <span>
                        Module {idx + 1}: {mod.title}
                      </span>
                      <span>
                        {mod.lessons?.length || 0} lessons {isOpen ? '▲' : '▼'}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="accordion-body">
                        {!mod.lessons || mod.lessons.length === 0 ? (
                          <div className="lesson-row">
                            <span>No lessons in this module yet.</span>
                          </div>
                        ) : (
                          mod.lessons.map((lesson, lIdx) => (
                            <div key={lesson._id} className="lesson-row">
                              <span>
                                {lIdx + 1}. {lesson.title}
                              </span>
                              <span className="lesson-duration">
                                {lesson.duration}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="card">
          <img
            src={course.thumbnail || FALLBACK_THUMB}
            alt={course.title}
            className="course-thumb"
            style={{ borderRadius: '6px', marginBottom: '18px' }}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_THUMB;
            }}
          />

          <div
            style={{
              fontSize: '1.75rem',
              fontWeight: 700,
              marginBottom: '16px',
            }}
          >
            {course.price === 0 ? 'Free' : `₹${course.price}`}
          </div>

          {isEnrolled ? (
            <Link to={`/learn/${course._id}`} className="btn btn-primary btn-full">
              Go to Course
            </Link>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-full"
              onClick={handleEnroll}
              disabled={enrolling}
            >
              {enrolling
                ? 'Processing...'
                : course.price === 0
                  ? 'Enroll for Free'
                  : 'Enroll Now'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseDetails;
