const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

// GET /api/courses  (public - sabhi courses)
router.get('/', async (req, res) => {
  try {
    const courses = await Course.find();

    // Agar database empty hai toh default courses bhejo
    if (courses.length === 0) {
      return res.json([
        { _id: '1', title: 'Python Bootcamp', price: 99, img: 'https://img.icons8.com/color/96/python.png' },
        { _id: '2', title: 'JavaScript Mastery', price: 89, img: 'https://img.icons8.com/color/96/javascript.png' },
        { _id: '3', title: 'React Native Pro', price: 120, img: 'https://img.icons8.com/color/96/react-native.png' },
        { _id: '4', title: 'Data Science', price: 150, img: 'https://img.icons8.com/color/96/data-configuration.png' },
        { _id: '5', title: 'Cyber Security', price: 110, img: 'https://img.icons8.com/color/96/hacker.png' },
        { _id: '6', title: 'Flutter Dev', price: 95, img: 'https://img.icons8.com/color/96/flutter.png' }
      ]);
    }

    res.json(courses);
  } catch (err) {
    console.error('Get courses error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/courses/:id  (single course)
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/courses/enroll/:id  (protected - course enroll karo)
router.post('/enroll/:id', authMiddleware, async (req, res) => {
  try {
    const { title, img } = req.body;
    const userId = req.user.id;

    // Check already enrolled
    const user = await User.findById(userId);
    const alreadyEnrolled = user.enrolledCourses.some(
      c => c.courseId && c.courseId.toString() === req.params.id
    );

    if (alreadyEnrolled) {
      return res.status(400).json({ message: 'Already enrolled in this course' });
    }

    // Add to enrolled courses
    user.enrolledCourses.push({
      courseId: req.params.id,
      title: title,
      img: img
    });

    await user.save();

    res.json({
      message: 'Enrollment successful!',
      enrolledCourses: user.enrolledCourses
    });

  } catch (err) {
    console.error('Enroll error:', err.message);
    res.status(500).json({ message: 'Server error during enrollment' });
  }
});

// GET /api/courses/my/enrolled  (protected - meri enrolled courses)
router.get('/my/enrolled', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('enrolledCourses name');
    res.json(user.enrolledCourses);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
