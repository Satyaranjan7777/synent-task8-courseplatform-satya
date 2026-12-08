const express = require('express');
const {
  getCourses,
  getCourseById,
  getCategories,
} = require('../controllers/courseController');

const router = express.Router();

router.get('/', getCourses);
router.get('/categories', getCategories);
router.get('/:id', getCourseById);

module.exports = router;
