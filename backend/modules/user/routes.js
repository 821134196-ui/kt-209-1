const express = require('express');
const router = express.Router();
const { getStudents, getTeachers, getUserById, getStudentProfile, getTeacherProfile, login } = require('./controller');

router.get('/students', getStudents);
router.get('/teachers', getTeachers);
router.get('/:id', getUserById);
router.get('/student/:id/profile', getStudentProfile);
router.get('/teacher/:id/profile', getTeacherProfile);
router.post('/login', login);

module.exports = router;
