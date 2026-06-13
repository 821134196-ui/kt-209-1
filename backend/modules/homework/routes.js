const express = require('express');
const router = express.Router();
const { getHomeworks, getHomeworkById, getStudentHomeworks, getTeacherHomeworks, createHomework, submitHomework, gradeHomework, getHomeworkStatusFlow } = require('./controller');

router.get('/', getHomeworks);
router.get('/status-flow', getHomeworkStatusFlow);
router.get('/:id', getHomeworkById);
router.get('/student/:studentId', getStudentHomeworks);
router.get('/teacher/:teacherId', getTeacherHomeworks);
router.post('/create', createHomework);
router.post('/submit/:id', submitHomework);
router.post('/grade/:id', gradeHomework);

module.exports = router;
