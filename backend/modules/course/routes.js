const express = require('express');
const router = express.Router();
const { getInstruments, getDifficultyLevels, getCoursePackages, getCoursePackageById, getTeachers, getTeacherById, searchTeachers, bookTrial } = require('./controller');

router.get('/instruments', getInstruments);
router.get('/difficulty-levels', getDifficultyLevels);
router.get('/packages', getCoursePackages);
router.get('/packages/:id', getCoursePackageById);
router.get('/teachers', getTeachers);
router.get('/teachers/:id', getTeacherById);
router.get('/teachers/search', searchTeachers);
router.post('/trial', bookTrial);

module.exports = router;
