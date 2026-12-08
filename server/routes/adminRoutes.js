const express = require('express');
const { protect, adminOnly } = require('../middleware/auth');
const {
  createCourse,
  updateCourse,
  deleteCourse,
  getAdminCourseById,
  addModule,
  updateModule,
  deleteModule,
  addLesson,
  updateLesson,
  deleteLesson,
  getAllUsers,
  getAllEnrollments,
} = require('../controllers/adminController');

const router = express.Router();

router.use(protect, adminOnly);

router.post('/courses', createCourse);
router.get('/courses/:id', getAdminCourseById);
router.put('/courses/:id', updateCourse);
router.delete('/courses/:id', deleteCourse);

router.post('/courses/:id/modules', addModule);
router.put('/courses/:id/modules/:moduleId', updateModule);
router.delete('/courses/:id/modules/:moduleId', deleteModule);

router.post('/courses/:id/modules/:moduleId/lessons', addLesson);
router.put('/courses/:id/modules/:moduleId/lessons/:lessonId', updateLesson);
router.delete('/courses/:id/modules/:moduleId/lessons/:lessonId', deleteLesson);

router.get('/users', getAllUsers);
router.get('/enrollments', getAllEnrollments);

module.exports = router;
