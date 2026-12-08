const express = require('express');
const { protect } = require('../middleware/auth');
const {
  getMyEnrollments,
  getEnrolledCourse,
  markLessonComplete,
  markLessonIncomplete,
} = require('../controllers/enrollmentController');

const router = express.Router();

router.use(protect);

router.get('/my', getMyEnrollments);
router.get('/:courseId', getEnrolledCourse);
router.put('/:courseId/lessons/:lessonId/complete', markLessonComplete);
router.put('/:courseId/lessons/:lessonId/incomplete', markLessonIncomplete);

module.exports = router;
