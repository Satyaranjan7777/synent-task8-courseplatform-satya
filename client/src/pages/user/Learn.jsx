import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { parseVideoUrl } from '../../utils/video';

const Learn = () => {
  const { courseId } = useParams();

  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [currentLessonId, setCurrentLessonId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    const fetchCourseAndEnrollment = async () => {
      setLoading(true);
      setErrorStatus(null);
      setErrorMessage('');

      try {
        const { data } = await api.get(`/enrollments/${courseId}`);
        const fetchedCourse = data.course;
        const fetchedEnrollment = data.enrollment;

        setCourse(fetchedCourse);
        setEnrollment(fetchedEnrollment);

        const allLessons = (fetchedCourse?.modules || []).flatMap(
          (mod) => mod.lessons || []
        );
        const completedSet = new Set(fetchedEnrollment?.completedLessons || []);
        const firstIncomplete =
          allLessons.find((lesson) => !completedSet.has(lesson._id)) ||
          allLessons[0];

        if (firstIncomplete) {
          setCurrentLessonId(firstIncomplete._id);
        }
      } catch (err) {
        const status = err.response?.status;
        const msg =
          err.response?.data?.message || 'Unable to load course content.';
        setErrorStatus(status || 500);
        setErrorMessage(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchCourseAndEnrollment();
  }, [courseId]);

  const flatLessons = useMemo(() => {
    if (!course?.modules) return [];
    return course.modules.flatMap((mod) => mod.lessons || []);
  }, [course]);

  const currentIndex = flatLessons.findIndex(
    (lesson) => lesson._id === currentLessonId
  );
  const currentLesson =
    currentIndex >= 0 ? flatLessons[currentIndex] : flatLessons[0] || null;

  const completedSet = useMemo(
    () => new Set(enrollment?.completedLessons || []),
    [enrollment]
  );

  const isCurrentCompleted = currentLesson
    ? completedSet.has(currentLesson._id)
    : false;

  const handleToggleComplete = async () => {
    if (!currentLesson || toggling) return;
    setToggling(true);

    const endpoint = isCurrentCompleted ? 'incomplete' : 'complete';
    try {
      const { data } = await api.put(
        `/enrollments/${courseId}/lessons/${currentLesson._id}/${endpoint}`
      );
      setEnrollment(data.enrollment);
      toast.success(
        isCurrentCompleted
          ? 'Lesson marked as incomplete'
          : 'Lesson marked as completed!'
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to update lesson progress.'
      );
    } finally {
      setToggling(false);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentLessonId(flatLessons[currentIndex - 1]._id);
    }
  };

  const handleNext = () => {
    if (currentIndex >= 0 && currentIndex < flatLessons.length - 1) {
      setCurrentLessonId(flatLessons[currentIndex + 1]._id);
    }
  };

  if (loading) {
    return <div className="loading-box">Loading course player...</div>;
  }

  if (errorStatus === 403) {
    return (
      <div className="container">
        <div className="card empty-state">
          <h1 className="card-title">Enrollment Required</h1>
          <p className="card-subtitle">
            {errorMessage || 'You must enroll in this course to watch lessons.'}
          </p>
          <Link to={`/courses/${courseId}`} className="btn btn-primary">
            View Course Details
          </Link>
        </div>
      </div>
    );
  }

  if (errorMessage || !course) {
    return (
      <div className="container">
        <div className="card empty-state">
          <h1 className="card-title">Course Unavailable</h1>
          <p className="card-subtitle">
            {errorMessage || 'We could not find this course.'}
          </p>
          <Link to="/my-courses" className="btn btn-outline">
            Back to My Courses
          </Link>
        </div>
      </div>
    );
  }

  const video = currentLesson
    ? parseVideoUrl(currentLesson.videoUrl)
    : { type: 'invalid', src: null };
  const progress = enrollment?.progress ?? 0;

  return (
    <div className="container">
      <div className="card learn-header">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <h1 className="card-title" style={{ marginBottom: 0 }}>
            {course.title}
          </h1>
          <Link to="/my-courses" className="nav-link">
            &larr; My Courses
          </Link>
        </div>

        <div className="progress-wrapper" style={{ marginBottom: 0 }}>
          <div className="progress-header">
            <span>Course Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {progress === 100 && (
          <div className="completed-banner">
            Course completed! Great job finishing all lessons.
          </div>
        )}
      </div>

      {flatLessons.length === 0 ? (
        <div className="card empty-state">
          <h2 className="card-title">No lessons available yet</h2>
          <p className="card-subtitle">
            Check back soon for new content in this course.
          </p>
        </div>
      ) : (
        <div className="learn-layout">
          <div className="card">
            <h2 className="card-title" style={{ fontSize: '1.25rem' }}>
              {currentLesson?.title}
            </h2>
            {currentLesson?.duration && (
              <p className="card-subtitle" style={{ marginBottom: '16px' }}>
                Duration: {currentLesson.duration}
              </p>
            )}

            <div className="video-container">
              {video.type === 'youtube' ? (
                <iframe
                  src={video.src}
                  title={currentLesson?.title || 'Lesson Video'}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : video.type === 'video' ? (
                <video controls src={video.src} />
              ) : (
                <div className="video-invalid">
                  Unable to play this video. The lesson URL appears to be invalid or
                  unsupported.
                </div>
              )}
            </div>

            <div className="learn-controls">
              <button
                type="button"
                className={`btn ${
                  isCurrentCompleted ? 'btn-outline' : 'btn-primary'
                }`}
                onClick={handleToggleComplete}
                disabled={toggling}
              >
                {toggling
                  ? 'Updating...'
                  : isCurrentCompleted
                    ? 'Mark as incomplete'
                    : 'Mark as completed'}
              </button>

              <div className="learn-nav-buttons">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handlePrevious}
                  disabled={currentIndex <= 0}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleNext}
                  disabled={
                    currentIndex < 0 || currentIndex >= flatLessons.length - 1
                  }
                >
                  Next lesson
                </button>
              </div>
            </div>
          </div>

          <aside className="card outline-panel">
            <h2 className="card-title" style={{ fontSize: '1.1rem', marginBottom: '8px' }}>
              Course Outline
            </h2>

            {course.modules.map((mod, mIdx) => (
              <div key={mod._id}>
                <div className="outline-module-title">
                  Module {mIdx + 1}: {mod.title}
                </div>

                {(mod.lessons || []).map((lesson) => {
                  const isActive = lesson._id === currentLesson?._id;
                  const isDone = completedSet.has(lesson._id);

                  return (
                    <button
                      key={lesson._id}
                      type="button"
                      className={`outline-lesson ${isActive ? 'active' : ''}`}
                      onClick={() => setCurrentLessonId(lesson._id)}
                    >
                      <span>
                        {isDone && <span className="outline-check">✓</span>}
                        {lesson.title}
                      </span>
                      <span className="lesson-duration">{lesson.duration}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </aside>
        </div>
      )}
    </div>
  );
};

export default Learn;
