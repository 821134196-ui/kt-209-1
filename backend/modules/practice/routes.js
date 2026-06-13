const express = require('express');
const router = express.Router();
const { getPracticeRecords, getPracticeRecordByDate, getStudentStats, getStreakInfo, getMonthlyData, getTrackProgress, addPracticeRecord, setReminder } = require('./controller');

router.get('/records', getPracticeRecords);
router.get('/records/:date', getPracticeRecordByDate);
router.get('/stats/:studentId', getStudentStats);
router.get('/streak/:studentId', getStreakInfo);
router.get('/monthly/:studentId', getMonthlyData);
router.get('/tracks/:studentId', getTrackProgress);
router.post('/checkin', addPracticeRecord);
router.post('/reminder', setReminder);

module.exports = router;
