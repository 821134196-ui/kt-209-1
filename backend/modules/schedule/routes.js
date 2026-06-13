const express = require('express');
const router = express.Router();
const { getLessons, getLessonById, getTeacherSchedule, getStudentSchedule, bookLesson, cancelLesson, completeLesson, getAvailableTimeSlots } = require('./controller');

router.get('/lessons', getLessons);
router.get('/lessons/:id', getLessonById);
router.get('/teacher/:teacherId', getTeacherSchedule);
router.get('/student/:studentId', getStudentSchedule);
router.get('/available/:teacherId', getAvailableTimeSlots);
router.post('/book', bookLesson);
router.post('/cancel/:id', cancelLesson);
router.post('/complete/:id', completeLesson);

module.exports = router;
