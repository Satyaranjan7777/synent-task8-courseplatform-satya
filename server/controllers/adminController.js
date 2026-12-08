const mongoose = require('mongoose');
const Course = require('../models/Course');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
const { isValidUrl, isNonNegativeNumber } = require('../utils/validators');

const isNonEmptyString = (val) => typeof val === 'string' && val.trim().length > 0;

const findCourseById = async (id, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ message: 'Invalid course ID' });
    return null;
  }
  const course = await Course.findById(id);
  if (!course) {
    res.status(404).json({ message: 'Course not found' });
    return null;
  }
  return course;
};

const validateModules = (modules) => {
  if (!Array.isArray(modules)) {
    return 'Modules must be an array';
  }
  for (const mod of modules) {
    if (!isNonEmptyString(mod.title)) {
      return 'Each module must have a valid title';
    }
    if (mod.lessons !== undefined) {
      if (!Array.isArray(mod.lessons)) {
        return 'Module lessons must be an array';
      }
      for (const lesson of mod.lessons) {
        if (!isNonEmptyString(lesson.title)) {
          return 'Each lesson must have a valid title';
        }
        if (!isValidUrl(lesson.videoUrl)) {
          return 'Each lesson must have a valid videoUrl';
        }
        if (!isNonEmptyString(lesson.duration)) {
          return 'Each lesson must have a valid duration';
        }
      }
    }
  }
  return null;
};

const createCourse = async (req, res, next) => {
  try {
    const { title, description, price, thumbnail, category, modules } = req.body;

    if (!isNonEmptyString(title)) {
      return res.status(400).json({ message: 'Course title is required' });
    }
    if (!isNonEmptyString(description)) {
      return res.status(400).json({ message: 'Course description is required' });
    }
    const numericPrice = Number(price);
    if (price === undefined || price === '' || !isNonNegativeNumber(numericPrice)) {
      return res
        .status(400)
        .json({ message: 'Price must be a non-negative number' });
    }
    if (!isNonEmptyString(category)) {
      return res.status(400).json({ message: 'Course category is required' });
    }
    if (modules !== undefined) {
      const moduleError = validateModules(modules);
      if (moduleError) {
        return res.status(400).json({ message: moduleError });
      }
    }

    const course = await Course.create({
      title: title.trim(),
      description: description.trim(),
      price: numericPrice,
      thumbnail: typeof thumbnail === 'string' ? thumbnail.trim() : '',
      category: category.trim(),
      modules: modules || [],
    });

    return res.status(201).json({ course });
  } catch (error) {
    next(error);
  }
};

const updateCourse = async (req, res, next) => {
  try {
    const course = await findCourseById(req.params.id, res);
    if (!course) return;

    const { title, description, price, thumbnail, category, modules } = req.body;

    if (title !== undefined) {
      if (!isNonEmptyString(title)) {
        return res.status(400).json({ message: 'Course title cannot be empty' });
      }
      course.title = title.trim();
    }
    if (description !== undefined) {
      if (!isNonEmptyString(description)) {
        return res.status(400).json({ message: 'Course description cannot be empty' });
      }
      course.description = description.trim();
    }
    if (price !== undefined) {
      const numericPrice = Number(price);
      if (price === '' || !isNonNegativeNumber(numericPrice)) {
        return res
          .status(400)
          .json({ message: 'Price must be a non-negative number' });
      }
      course.price = numericPrice;
    }
    if (thumbnail !== undefined) {
      course.thumbnail = typeof thumbnail === 'string' ? thumbnail.trim() : '';
    }
    if (category !== undefined) {
      if (!isNonEmptyString(category)) {
        return res.status(400).json({ message: 'Course category cannot be empty' });
      }
      course.category = category.trim();
    }
    if (modules !== undefined) {
      const moduleError = validateModules(modules);
      if (moduleError) {
        return res.status(400).json({ message: moduleError });
      }
      course.modules = modules;
    }

    await course.save();
    return res.status(200).json({ course });
  } catch (error) {
    next(error);
  }
};

const deleteCourse = async (req, res, next) => {
  try {
    const course = await findCourseById(req.params.id, res);
    if (!course) return;

    await Enrollment.deleteMany({ course: course._id });
    await course.deleteOne();

    return res.status(200).json({
      message: 'Course and related enrollments deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

const getAdminCourseById = async (req, res, next) => {
  try {
    const course = await findCourseById(req.params.id, res);
    if (!course) return;

    return res.status(200).json({ course });
  } catch (error) {
    next(error);
  }
};

const addModule = async (req, res, next) => {
  try {
    const course = await findCourseById(req.params.id, res);
    if (!course) return;

    const { title, lessons } = req.body;
    if (!isNonEmptyString(title)) {
      return res.status(400).json({ message: 'Module title is required' });
    }
    if (lessons !== undefined) {
      const moduleError = validateModules([{ title, lessons }]);
      if (moduleError) {
        return res.status(400).json({ message: moduleError });
      }
    }

    course.modules.push({
      title: title.trim(),
      lessons: lessons || [],
    });

    await course.save();
    return res.status(201).json({ course });
  } catch (error) {
    next(error);
  }
};

const updateModule = async (req, res, next) => {
  try {
    const course = await findCourseById(req.params.id, res);
    if (!course) return;

    const mod = course.modules.id(req.params.moduleId);
    if (!mod) {
      return res.status(404).json({ message: 'Module not found' });
    }

    const { title } = req.body;
    if (!isNonEmptyString(title)) {
      return res.status(400).json({ message: 'Module title is required' });
    }

    mod.title = title.trim();
    await course.save();

    return res.status(200).json({ course });
  } catch (error) {
    next(error);
  }
};

const deleteModule = async (req, res, next) => {
  try {
    const course = await findCourseById(req.params.id, res);
    if (!course) return;

    const mod = course.modules.id(req.params.moduleId);
    if (!mod) {
      return res.status(404).json({ message: 'Module not found' });
    }

    mod.deleteOne();
    await course.save();

    return res.status(200).json({ course });
  } catch (error) {
    next(error);
  }
};

const addLesson = async (req, res, next) => {
  try {
    const course = await findCourseById(req.params.id, res);
    if (!course) return;

    const mod = course.modules.id(req.params.moduleId);
    if (!mod) {
      return res.status(404).json({ message: 'Module not found' });
    }

    const { title, videoUrl, duration } = req.body;
    if (!isNonEmptyString(title)) {
      return res.status(400).json({ message: 'Lesson title is required' });
    }
    if (!isValidUrl(videoUrl)) {
      return res.status(400).json({ message: 'A valid lesson videoUrl is required' });
    }
    if (!isNonEmptyString(duration)) {
      return res.status(400).json({ message: 'Lesson duration is required' });
    }

    mod.lessons.push({
      title: title.trim(),
      videoUrl: videoUrl.trim(),
      duration: duration.trim(),
    });

    await course.save();
    return res.status(201).json({ course });
  } catch (error) {
    next(error);
  }
};

const updateLesson = async (req, res, next) => {
  try {
    const course = await findCourseById(req.params.id, res);
    if (!course) return;

    const mod = course.modules.id(req.params.moduleId);
    if (!mod) {
      return res.status(404).json({ message: 'Module not found' });
    }

    const lesson = mod.lessons.id(req.params.lessonId);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    const { title, videoUrl, duration } = req.body;
    if (title !== undefined) {
      if (!isNonEmptyString(title)) {
        return res.status(400).json({ message: 'Lesson title cannot be empty' });
      }
      lesson.title = title.trim();
    }
    if (videoUrl !== undefined) {
      if (!isValidUrl(videoUrl)) {
        return res.status(400).json({ message: 'Invalid lesson videoUrl' });
      }
      lesson.videoUrl = videoUrl.trim();
    }
    if (duration !== undefined) {
      if (!isNonEmptyString(duration)) {
        return res.status(400).json({ message: 'Lesson duration cannot be empty' });
      }
      lesson.duration = duration.trim();
    }

    await course.save();
    return res.status(200).json({ course });
  } catch (error) {
    next(error);
  }
};

const deleteLesson = async (req, res, next) => {
  try {
    const course = await findCourseById(req.params.id, res);
    if (!course) return;

    const mod = course.modules.id(req.params.moduleId);
    if (!mod) {
      return res.status(404).json({ message: 'Module not found' });
    }

    const lesson = mod.lessons.id(req.params.lessonId);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    lesson.deleteOne();
    await course.save();

    return res.status(200).json({ course });
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.status(200).json({ users });
  } catch (error) {
    next(error);
  }
};

const getAllEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find()
      .populate('user', 'name email')
      .populate('course', 'title')
      .sort({ createdAt: -1 });
    return res.status(200).json({ enrollments });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
