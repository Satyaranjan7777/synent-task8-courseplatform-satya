const mongoose = require('mongoose');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

const getMyEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ user: req.user._id })
      .populate('course', 'title description price thumbnail category modules')
      .sort({ createdAt: -1 })
      .lean();

    const formatted = enrollments
      .filter((item) => item.course)
      .map((item) => {
        const modules = item.course.modules || [];
        const moduleCount = modules.length;
        const lessonCount = modules.reduce(
          (total, mod) => total + (mod.lessons ? mod.lessons.length : 0),
          0
        );

        return {
          _id: item._id,
          course: {
            _id: item.course._id,
            title: item.course.title,
            description: item.course.description,
            price: item.course.price,
            thumbnail: item.course.thumbnail,
            category: item.course.category,
            moduleCount,
            lessonCount,
          },
          completedLessons: item.completedLessons,
          progress: item.progress,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
        };
      });

    return res.status(200).json({ enrollments: formatted });
  } catch (error) {
    next(error);
  }
};

const getEnrolledCourse = async (req, res, next) => {
  try {
    const { courseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: 'Invalid course ID' });
    }

    const enrollment = await Enrollment.findOne({
      user: req.user._id,
      course: courseId,
    });

    if (!enrollment) {
      return res
        .status(403)
        .json({ message: 'You are not enrolled in this course' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    return res.status(200).json({ enrollment, course });
  } catch (error) {
    next(error);
  }
};

const updateLessonCompletion = async (req, res, next, shouldComplete) => {
  try {
    const { courseId, lessonId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(courseId) ||
      !mongoose.Types.ObjectId.isValid(lessonId)
    ) {
      return res.status(400).json({ message: 'Invalid course or lesson ID' });
    }

    const enrollment = await Enrollment.findOne({
      user: req.user._id,
      course: courseId,
    });

    if (!enrollment) {
      return res
        .status(403)
        .json({ message: 'You are not enrolled in this course' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const allLessonIds = course.modules.flatMap((mod) =>
      mod.lessons.map((lesson) => lesson._id.toString())
    );

    if (!allLessonIds.includes(lessonId)) {
      return res
        .status(404)
        .json({ message: 'Lesson does not belong to this course' });
    }

    if (shouldComplete) {
      if (!enrollment.completedLessons.includes(lessonId)) {
        enrollment.completedLessons.push(lessonId);
      }
    } else {
      enrollment.completedLessons = enrollment.completedLessons.filter(
        (id) => id !== lessonId
      );
    }

    const totalLessons = allLessonIds.length;
    enrollment.progress =
      totalLessons === 0
        ? 0
        : Math.round((enrollment.completedLessons.length / totalLessons) * 100);

    await enrollment.save();

    return res.status(200).json({ enrollment });
  } catch (error) {
    next(error);
  }
};

const markLessonComplete = (req, res, next) =>
  updateLessonCompletion(req, res, next, true);

const markLessonIncomplete = (req, res, next) =>
  updateLessonCompletion(req, res, next, false);

module.exports = {
  getMyEnrollments,
  getEnrolledCourse,
  markLessonComplete,
  markLessonIncomplete,
};
