const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Course title is required'],
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: 0
  },
  img: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: 'Premium course on EduPro platform.'
  },
  instructor: {
    type: String,
    default: 'EduPro Expert'
  }
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
