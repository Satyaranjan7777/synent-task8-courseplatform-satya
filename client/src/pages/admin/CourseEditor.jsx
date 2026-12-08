import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios';

const CourseEditor = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
    thumbnail: '',
  });
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState('');
  const [savingCourse, setSavingCourse] = useState(false);

  // Module & Lesson states
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [editingModuleId, setEditingModuleId] = useState(null);
  const [editingModuleTitle, setEditingModuleTitle] = useState('');

  const [lessonForms, setLessonForms] = useState({});
  const [editingLesson, setEditingLesson] = useState(null); // { moduleId, lessonId, title, videoUrl, duration }

  const [confirmTarget, setConfirmTarget] = useState(null); // { type: 'module' | 'lesson', moduleId, lessonId?, label }
  const [busyAction, setBusyAction] = useState(false);

  const loadCourse = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/admin/courses/${id}`);
      const c = data.course;
      setFormData({
        title: c.title || '',
        description: c.description || '',
        price: c.price !== undefined ? String(c.price) : '',
        category: c.category || '',
        thumbnail: c.thumbnail || '',
      });
      setModules(c.modules || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load course.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isEdit) {
      loadCourse();
    }
  }, [id, isEdit]);

  const handleCourseChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim() || !formData.category.trim()) {
      toast.error('Title, description, and category are required.');
      return;
    }

    const numericPrice = Number(formData.price);
    if (formData.price === '' || Number.isNaN(numericPrice) || numericPrice < 0) {
      toast.error('Price must be a non-negative number.');
      return;
    }

    setSavingCourse(true);
    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        price: numericPrice,
        category: formData.category.trim(),
        thumbnail: formData.thumbnail.trim(),
      };

      if (isEdit) {
        const { data } = await api.put(`/admin/courses/${id}`, payload);
        setModules(data.course.modules || []);
        toast.success('Course updated successfully');
      } else {
        const { data } = await api.post('/admin/courses', payload);
        toast.success('Course created! You can now add modules and lessons.');
        navigate(`/admin/courses/${data.course._id}/edit`, { replace: true });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save course.');
    } finally {
      setSavingCourse(false);
    }
  };

  const handleAddModule = async (e) => {
    e.preventDefault();
    if (!newModuleTitle.trim() || busyAction) return;
    setBusyAction(true);
    try {
      const { data } = await api.post(`/admin/courses/${id}/modules`, {
        title: newModuleTitle.trim(),
      });
      setModules(data.course.modules || []);
      setNewModuleTitle('');
      toast.success('Module added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add module.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleRenameModule = async (moduleId) => {
    if (!editingModuleTitle.trim() || busyAction) return;
    setBusyAction(true);
    try {
      const { data } = await api.put(`/admin/courses/${id}/modules/${moduleId}`, {
        title: editingModuleTitle.trim(),
      });
      setModules(data.course.modules || []);
      setEditingModuleId(null);
      setEditingModuleTitle('');
      toast.success('Module renamed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to rename module.');
    } finally {
      setBusyAction(false);
    }
  };

  const updateLessonForm = (moduleId, field, value) => {
    setLessonForms((prev) => ({
      ...prev,
      [moduleId]: {
        ...(prev[moduleId] || { title: '', videoUrl: '', duration: '' }),
        [field]: value,
      },
    }));
  };

  const handleAddLesson = async (e, moduleId) => {
    e.preventDefault();
    const form = lessonForms[moduleId] || {};
    if (!form.title?.trim() || !form.videoUrl?.trim() || !form.duration?.trim()) {
      toast.error('Lesson title, video URL, and duration are required.');
      return;
    }

    setBusyAction(true);
    try {
      const { data } = await api.post(
        `/admin/courses/${id}/modules/${moduleId}/lessons`,
        {
          title: form.title.trim(),
          videoUrl: form.videoUrl.trim(),
          duration: form.duration.trim(),
        }
      );
      setModules(data.course.modules || []);
      setLessonForms((prev) => ({
        ...prev,
        [moduleId]: { title: '', videoUrl: '', duration: '' },
      }));
      toast.success('Lesson added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add lesson.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleUpdateLesson = async (e) => {
    e.preventDefault();
    if (!editingLesson || busyAction) return;

    setBusyAction(true);
    try {
      const { data } = await api.put(
        `/admin/courses/${id}/modules/${editingLesson.moduleId}/lessons/${editingLesson.lessonId}`,
        {
          title: editingLesson.title.trim(),
          videoUrl: editingLesson.videoUrl.trim(),
          duration: editingLesson.duration.trim(),
        }
      );
      setModules(data.course.modules || []);
      setEditingLesson(null);
      toast.success('Lesson updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update lesson.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget || busyAction) return;
    setBusyAction(true);
    try {
      const url =
        confirmTarget.type === 'module'
          ? `/admin/courses/${id}/modules/${confirmTarget.moduleId}`
          : `/admin/courses/${id}/modules/${confirmTarget.moduleId}/lessons/${confirmTarget.lessonId}`;

      const { data } = await api.delete(url);
      setModules(data.course.modules || []);
      setConfirmTarget(null);
      toast.success(
        confirmTarget.type === 'module' ? 'Module deleted' : 'Lesson deleted'
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed.');
    } finally {
      setBusyAction(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-box">
        <div className="spinner" />
        Loading course editor...
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error">
        {error}{' '}
        <Link to="/admin/courses" className="btn btn-outline btn-sm" style={{ marginLeft: '10px' }}>
          Back to Courses
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="card-title">
            {isEdit ? 'Edit Course' : 'Create New Course'}
          </h1>
        </div>
        <Link to="/admin/courses" className="btn btn-outline">
          &larr; Back to Courses
        </Link>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <form onSubmit={handleSaveCourse}>
          <div className="form-group">
            <label htmlFor="title" className="form-label">
              Course Title
            </label>
            <input
              id="title"
              name="title"
              className="form-input"
              value={formData.title}
              onChange={handleCourseChange}
              placeholder="e.g., Full-Stack React Bootcamp"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description" className="form-label">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              className="form-input"
              value={formData.description}
              onChange={handleCourseChange}
              placeholder="Describe what students will learn..."
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
            }}
          >
            <div className="form-group">
              <label htmlFor="price" className="form-label">
                Price (INR)
              </label>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                className="form-input"
                value={formData.price}
                onChange={handleCourseChange}
                placeholder="0 for free"
              />
            </div>

            <div className="form-group">
              <label htmlFor="category" className="form-label">
                Category
              </label>
              <input
                id="category"
                name="category"
                className="form-input"
                value={formData.category}
                onChange={handleCourseChange}
                placeholder="e.g., Web Development"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="thumbnail" className="form-label">
              Thumbnail URL
            </label>
            <input
              id="thumbnail"
              name="thumbnail"
              className="form-input"
              value={formData.thumbnail}
              onChange={handleCourseChange}
              placeholder="https://..."
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={savingCourse}
          >
            {savingCourse
              ? 'Saving...'
              : isEdit
                ? 'Update Course Details'
                : 'Create Course'}
          </button>
        </form>
      </div>

      {isEdit && (
        <div className="card">
          <h2 className="card-title" style={{ fontSize: '1.25rem', marginBottom: '16px' }}>
            Modules & Lessons
          </h2>

          <form
            onSubmit={handleAddModule}
            style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}
          >
            <input
              type="text"
              className="form-input"
              style={{ flex: 1, minWidth: '220px' }}
              placeholder="New module title..."
              value={newModuleTitle}
              onChange={(e) => setNewModuleTitle(e.target.value)}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={busyAction}
            >
              + Add Module
            </button>
          </form>

          {modules.length === 0 ? (
            <p className="card-subtitle">No modules yet. Add one above.</p>
          ) : (
            modules.map((mod, mIdx) => {
              const lessonForm = lessonForms[mod._id] || {
                title: '',
                videoUrl: '',
                duration: '',
              };

              return (
                <div
                  key={mod._id}
                  className="accordion-item"
                  style={{ padding: '16px', marginBottom: '18px' }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '10px',
                      marginBottom: '12px',
                    }}
                  >
                    {editingModuleId === mod._id ? (
                      <div style={{ display: 'flex', gap: '8px', flex: 1, flexWrap: 'wrap' }}>
                        <input
                          type="text"
                          className="form-input"
                          style={{ flex: 1, minWidth: '180px' }}
                          value={editingModuleTitle}
                          onChange={(e) => setEditingModuleTitle(e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleRenameModule(mod._id)}
                          disabled={busyAction}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setEditingModuleId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <strong>
                          Module {mIdx + 1}: {mod.title}
                        </strong>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              setEditingModuleId(mod._id);
                              setEditingModuleTitle(mod.title);
                            }}
                          >
                            Rename
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() =>
                              setConfirmTarget({
                                type: 'module',
                                moduleId: mod._id,
                                label: mod.title,
                              })
                            }
                          >
                            Delete Module
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  {(mod.lessons || []).map((lesson, lIdx) => (
                    <div key={lesson._id} className="lesson-row" style={{ gap: '10px', flexWrap: 'wrap' }}>
                      {editingLesson?.lessonId === lesson._id ? (
                        <form
                          onSubmit={handleUpdateLesson}
                          style={{
                            display: 'flex',
                            gap: '8px',
                            flexWrap: 'wrap',
                            width: '100%',
                          }}
                        >
                          <input
                            className="form-input"
                            style={{ flex: 2, minWidth: '150px' }}
                            value={editingLesson.title}
                            onChange={(e) =>
                              setEditingLesson((prev) => ({
                                ...prev,
                                title: e.target.value,
                              }))
                            }
                            placeholder="Lesson title"
                          />
                          <input
                            className="form-input"
                            style={{ flex: 2, minWidth: '180px' }}
                            value={editingLesson.videoUrl}
                            onChange={(e) =>
                              setEditingLesson((prev) => ({
                                ...prev,
                                videoUrl: e.target.value,
                              }))
                            }
                            placeholder="YouTube URL"
                          />
                          <input
                            className="form-input"
                            style={{ flex: 1, minWidth: '90px' }}
                            value={editingLesson.duration}
                            onChange={(e) =>
                              setEditingLesson((prev) => ({
                                ...prev,
                                duration: e.target.value,
                              }))
                            }
                            placeholder="Duration"
                          />
                          <button
                            type="submit"
                            className="btn btn-primary btn-sm"
                            disabled={busyAction}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setEditingLesson(null)}
                          >
                            Cancel
                          </button>
                        </form>
                      ) : (
                        <>
                          <div>
                            <strong>
                              {lIdx + 1}. {lesson.title}
                            </strong>{' '}
                            <span className="lesson-duration">({lesson.duration})</span>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              {lesson.videoUrl}
                            </div>
                          </div>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() =>
                                setEditingLesson({
                                  moduleId: mod._id,
                                  lessonId: lesson._id,
                                  title: lesson.title,
                                  videoUrl: lesson.videoUrl,
                                  duration: lesson.duration,
                                })
                              }
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() =>
                                setConfirmTarget({
                                  type: 'lesson',
                                  moduleId: mod._id,
                                  lessonId: lesson._id,
                                  label: lesson.title,
                                })
                              }
                            >
                              Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}

                  <form
                    onSubmit={(e) => handleAddLesson(e, mod._id)}
                    style={{
                      display: 'flex',
                      gap: '8px',
                      flexWrap: 'wrap',
                      marginTop: '14px',
                      paddingTop: '14px',
                      borderTop: '1px solid var(--border)',
                    }}
                  >
                    <input
                      type="text"
                      className="form-input"
                      style={{ flex: 2, minWidth: '150px' }}
                      placeholder="Lesson title"
                      value={lessonForm.title}
                      onChange={(e) =>
                        updateLessonForm(mod._id, 'title', e.target.value)
                      }
                    />
                    <input
                      type="text"
                      className="form-input"
                      style={{ flex: 2, minWidth: '180px' }}
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={lessonForm.videoUrl}
                      onChange={(e) =>
                        updateLessonForm(mod._id, 'videoUrl', e.target.value)
                      }
                    />
                    <input
                      type="text"
                      className="form-input"
                      style={{ flex: 1, minWidth: '90px' }}
                      placeholder="12:30"
                      value={lessonForm.duration}
                      onChange={(e) =>
                        updateLessonForm(mod._id, 'duration', e.target.value)
                      }
                    />
                    <button
                      type="submit"
                      className="btn btn-outline btn-sm"
                      disabled={busyAction}
                    >
                      + Add Lesson
                    </button>
                  </form>
                </div>
              );
            })
          )}
        </div>
      )}

      {confirmTarget && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h2 className="card-title" style={{ fontSize: '1.2rem' }}>
              Confirm Delete
            </h2>
            <p className="card-subtitle" style={{ marginBottom: 0 }}>
              Are you sure you want to delete{' '}
              <strong>{confirmTarget.label}</strong>?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setConfirmTarget(null)}
                disabled={busyAction}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
                disabled={busyAction}
              >
                {busyAction ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseEditor;
