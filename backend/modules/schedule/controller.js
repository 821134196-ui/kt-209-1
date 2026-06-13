const { lessons, teachers, students, coursePackages } = require('../../data/mockData');
const { v4: uuidv4 } = require('uuid');

const getLessons = (req, res) => {
  const { studentId, teacherId, status, date } = req.query;
  let filtered = [...lessons];
  
  if (studentId) {
    filtered = filtered.filter(l => l.studentId === studentId);
  }
  if (teacherId) {
    filtered = filtered.filter(l => l.teacherId === teacherId);
  }
  if (status) {
    filtered = filtered.filter(l => l.status === status);
  }
  if (date) {
    filtered = filtered.filter(l => l.date === date);
  }
  
  const enriched = filtered.map(lesson => {
    const teacher = teachers.find(t => t.id === lesson.teacherId);
    const student = students.find(s => s.id === lesson.studentId);
    const coursePkg = coursePackages.find(c => c.id === lesson.coursePackageId);
    return {
      ...lesson,
      teacherName: teacher?.name,
      teacherAvatar: teacher?.avatar,
      studentName: student?.name,
      studentAvatar: student?.avatar,
      courseName: coursePkg?.name
    };
  });
  
  res.json({ success: true, data: enriched });
};

const getLessonById = (req, res) => {
  const { id } = req.params;
  const lesson = lessons.find(l => l.id === id);
  
  if (!lesson) {
    return res.status(404).json({ success: false, message: '课时不存在' });
  }
  
  const teacher = teachers.find(t => t.id === lesson.teacherId);
  const student = students.find(s => s.id === lesson.studentId);
  
  res.json({
    success: true,
    data: {
      ...lesson,
      teacherName: teacher?.name,
      teacherAvatar: teacher?.avatar,
      studentName: student?.name,
      studentAvatar: student?.avatar
    }
  });
};

const getTeacherSchedule = (req, res) => {
  const { teacherId } = req.params;
  const { startDate, endDate } = req.query;
  
  let teacherLessons = lessons.filter(l => l.teacherId === teacherId);
  
  if (startDate) {
    teacherLessons = teacherLessons.filter(l => l.date >= startDate);
  }
  if (endDate) {
    teacherLessons = teacherLessons.filter(l => l.date <= endDate);
  }
  
  const enriched = teacherLessons.map(lesson => {
    const student = students.find(s => s.id === lesson.studentId);
    return {
      ...lesson,
      studentName: student?.name,
      studentAvatar: student?.avatar
    };
  });
  
  res.json({ success: true, data: enriched });
};

const getStudentSchedule = (req, res) => {
  const { studentId } = req.params;
  const { startDate, endDate, status } = req.query;
  
  let studentLessons = lessons.filter(l => l.studentId === studentId);
  
  if (startDate) {
    studentLessons = studentLessons.filter(l => l.date >= startDate);
  }
  if (endDate) {
    studentLessons = studentLessons.filter(l => l.date <= endDate);
  }
  if (status) {
    studentLessons = studentLessons.filter(l => l.status === status);
  }
  
  const enriched = studentLessons.map(lesson => {
    const teacher = teachers.find(t => t.id === lesson.teacherId);
    return {
      ...lesson,
      teacherName: teacher?.name,
      teacherAvatar: teacher?.avatar
    };
  });
  
  res.json({ success: true, data: enriched });
};

const getAvailableTimeSlots = (req, res) => {
  const { teacherId } = req.params;
  const { date } = req.query;
  
  const allSlots = [
    '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00', '19:00', '20:00'
  ];
  
  const bookedLessons = lessons.filter(l => l.teacherId === teacherId && l.date === date && l.status !== 'cancelled');
  const bookedTimes = bookedLessons.map(l => l.time);
  
  const availableSlots = allSlots.filter(slot => !bookedTimes.includes(slot));
  
  res.json({
    success: true,
    data: {
      date,
      availableSlots,
      bookedSlots: bookedTimes
    }
  });
};

const bookLesson = (req, res) => {
  const { studentId, teacherId, coursePackageId, date, time, duration } = req.body;
  
  if (!studentId || !teacherId || !date || !time) {
    return res.status(400).json({ success: false, message: '参数不完整' });
  }
  
  const existingLesson = lessons.find(l => 
    l.teacherId === teacherId && l.date === date && l.time === time && l.status !== 'cancelled'
  );
  
  if (existingLesson) {
    return res.status(400).json({ success: false, message: '该时间段已被预约' });
  }
  
  const newLesson = {
    id: uuidv4(),
    studentId,
    teacherId,
    coursePackageId: coursePackageId || null,
    date,
    time,
    duration: duration || 45,
    status: 'scheduled',
    notes: '',
    homeworkId: null
  };
  
  lessons.push(newLesson);
  
  res.json({
    success: true,
    message: '预约成功',
    data: newLesson
  });
};

const cancelLesson = (req, res) => {
  const { id } = req.params;
  const lesson = lessons.find(l => l.id === id);
  
  if (!lesson) {
    return res.status(404).json({ success: false, message: '课时不存在' });
  }
  
  if (lesson.status === 'completed') {
    return res.status(400).json({ success: false, message: '已完成的课时不能取消' });
  }
  
  lesson.status = 'cancelled';
  
  res.json({
    success: true,
    message: '课时已取消',
    data: lesson
  });
};

const completeLesson = (req, res) => {
  const { id } = req.params;
  const { notes } = req.body;
  const lesson = lessons.find(l => l.id === id);
  
  if (!lesson) {
    return res.status(404).json({ success: false, message: '课时不存在' });
  }
  
  lesson.status = 'completed';
  if (notes) lesson.notes = notes;
  
  res.json({
    success: true,
    message: '课时已完成',
    data: lesson
  });
};

module.exports = {
  getLessons,
  getLessonById,
  getTeacherSchedule,
  getStudentSchedule,
  bookLesson,
  cancelLesson,
  completeLesson,
  getAvailableTimeSlots
};
