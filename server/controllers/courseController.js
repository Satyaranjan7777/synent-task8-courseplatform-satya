const mongoose = require('mongoose');
const Course = require('../models/Course');

const getCourses = async (req, res, next) => {
  try {
    const { search, category, minPrice, maxPrice } = req.query;
    const filter = {};

    if (search && typeof search === 'string' && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    if (category && typeof category === 'string' && category.trim()) {
      filter.category = category.trim();
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== '') {
        const min = Number(minPrice);
        if (!Number.isNaN(min)) filter.price.$gte = min;
      }
      if (maxPrice !== undefined && maxPrice !== '') {
        const max = Number(maxPrice);
        if (!Number.isNaN(max)) filter.price.$lte = max;
      }
      if (Object.keys(filter.price).length === 0) {
        delete filter.price;
      }
    }

    const courses = await Course.find(filter).sort({ createdAt: -1 }).lean();

    const summary = courses.map((course) => {
      const modules = course.modules || [];
      const moduleCount = modules.length;
      const lessonCount = modules.reduce(
        (total, mod) => total + (mod.lessons ? mod.lessons.length : 0),
        0
      );

      return {
        _id: course._id,
        title: course.title,
        description: course.description,
        price: course.price,
        thumbnail: course.thumbnail,
        category: course.category,
        moduleCount,
        lessonCount,
        createdAt: course.createdAt,
        updatedAt: course.updatedAt,
      };
    });

    return res.status(200).json({ courses: summary });
  } catch (error) {
    next(error);
  }
};

const getCourseById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid course ID' });
    }

    const course = await Course.findById(id)
      .select('-modules.lessons.videoUrl')
      .lean();

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    return res.status(200).json({ course });
  } catch (error) {
    next(error);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const categories = await Course.distinct('category');
    categories.sort((a, b) => a.localeCompare(b));
    return res.status(200).json({ categories });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCourses,
  getCourseById,
  getCategories,
};
