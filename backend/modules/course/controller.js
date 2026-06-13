const { instruments, difficultyLevels, coursePackages, teachers } = require('../../data/mockData');
const { v4: uuidv4 } = require('uuid');

const getInstruments = (req, res) => {
  res.json({
    success: true,
    data: instruments
  });
};

const getDifficultyLevels = (req, res) => {
  res.json({
    success: true,
    data: difficultyLevels
  });
};

const getCoursePackages = (req, res) => {
  const { instrument, level } = req.query;
  let filtered = [...coursePackages];
  
  if (instrument) {
    filtered = filtered.filter(p => p.instrument === instrument);
  }
  if (level) {
    filtered = filtered.filter(p => p.level === level);
  }
  
  res.json({
    success: true,
    data: filtered
  });
};

const getCoursePackageById = (req, res) => {
  const { id } = req.params;
  const pkg = coursePackages.find(p => p.id === id);
  
  if (!pkg) {
    return res.status(404).json({ success: false, message: '课程包不存在' });
  }
  
  res.json({ success: true, data: pkg });
};

const getTeachers = (req, res) => {
  const { instrument, level } = req.query;
  let filtered = [...teachers];
  
  if (instrument) {
    filtered = filtered.filter(t => t.instrument === instrument);
  }
  
  res.json({
    success: true,
    data: filtered
  });
};

const getTeacherById = (req, res) => {
  const { id } = req.params;
  const teacher = teachers.find(t => t.id === id);
  
  if (!teacher) {
    return res.status(404).json({ success: false, message: '老师不存在' });
  }
  
  res.json({ success: true, data: teacher });
};

const searchTeachers = (req, res) => {
  const { keyword, instrument, minRating, maxPrice } = req.query;
  let filtered = [...teachers];
  
  if (keyword) {
    const kw = keyword.toLowerCase();
    filtered = filtered.filter(t => 
      t.name.toLowerCase().includes(kw) ||
      t.specialties.some(s => s.toLowerCase().includes(kw))
    );
  }
  if (instrument) {
    filtered = filtered.filter(t => t.instrument === instrument);
  }
  if (minRating) {
    filtered = filtered.filter(t => t.rating >= parseFloat(minRating));
  }
  if (maxPrice) {
    filtered = filtered.filter(t => t.pricePerHour <= parseFloat(maxPrice));
  }
  
  res.json({ success: true, data: filtered });
};

const bookTrial = (req, res) => {
  const { studentId, teacherId, date, time, instrument } = req.body;
  
  if (!studentId || !teacherId || !date || !time) {
    return res.status(400).json({ success: false, message: '参数不完整' });
  }
  
  const trialBooking = {
    id: uuidv4(),
    studentId,
    teacherId,
    date,
    time,
    instrument,
    type: 'trial',
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  
  res.json({
    success: true,
    message: '试听预约成功，请等待老师确认',
    data: trialBooking
  });
};

module.exports = {
  getInstruments,
  getDifficultyLevels,
  getCoursePackages,
  getCoursePackageById,
  getTeachers,
  getTeacherById,
  searchTeachers,
  bookTrial
};
