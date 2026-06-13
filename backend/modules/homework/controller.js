const { homeworks, teachers, students } = require('../../data/mockData');
const { v4: uuidv4 } = require('uuid');

const HOMEWORK_STATUS = {
  PENDING: 'pending',
  SUBMITTED: 'submitted',
  GRADED: 'graded',
  RESUBMITTED: 'resubmitted',
  EXPIRED: 'expired'
};

const STATUS_TRANSITIONS = {
  [HOMEWORK_STATUS.PENDING]: ['submitted', 'expired'],
  [HOMEWORK_STATUS.SUBMITTED]: ['graded', 'pending'],
  [HOMEWORK_STATUS.GRADED]: ['resubmitted'],
  [HOMEWORK_STATUS.RESUBMITTED]: ['graded'],
  [HOMEWORK_STATUS.EXPIRED]: []
};

const canTransition = (currentStatus, nextStatus) => {
  const allowed = STATUS_TRANSITIONS[currentStatus] || [];
  return allowed.includes(nextStatus);
};

const getHomeworkStatusFlow = (req, res) => {
  res.json({
    success: true,
    data: {
      statuses: [
        { id: 'pending', name: '待提交', description: '作业已布置，学生尚未提交', color: '#f59e0b' },
        { id: 'submitted', name: '已提交', description: '学生已提交作业，等待老师批改', color: '#3b82f6' },
        { id: 'graded', name: '已批改', description: '老师已批改并给出反馈', color: '#10b981' },
        { id: 'resubmitted', name: '已重交', description: '学生根据反馈重新提交', color: '#8b5cf6' },
        { id: 'expired', name: '已逾期', description: '超过截止日期未提交', color: '#ef4444' }
      ],
      transitions: [
        { from: 'pending', to: 'submitted', action: '学生提交作业' },
        { from: 'pending', to: 'expired', action: '超过截止日期' },
        { from: 'submitted', to: 'graded', action: '老师批改完成' },
        { from: 'submitted', to: 'pending', action: '老师退回重做' },
        { from: 'graded', to: 'resubmitted', action: '学生重新提交' },
        { from: 'resubmitted', to: 'graded', action: '老师再次批改' }
      ]
    }
  });
};

const getHomeworks = (req, res) => {
  const { studentId, teacherId, status } = req.query;
  let filtered = [...homeworks];
  
  if (studentId) {
    filtered = filtered.filter(h => h.studentId === studentId);
  }
  if (teacherId) {
    filtered = filtered.filter(h => h.teacherId === teacherId);
  }
  if (status) {
    filtered = filtered.filter(h => h.status === status);
  }
  
  const enriched = filtered.map(enrichHomework);
  
  res.json({ success: true, data: enriched });
};

const getHomeworkById = (req, res) => {
  const { id } = req.params;
  const homework = homeworks.find(h => h.id === id);
  
  if (!homework) {
    return res.status(404).json({ success: false, message: '作业不存在' });
  }
  
  res.json({ success: true, data: enrichHomework(homework) });
};

const getStudentHomeworks = (req, res) => {
  const { studentId } = req.params;
  const { status } = req.query;
  
  let studentHomeworks = homeworks.filter(h => h.studentId === studentId);
  
  if (status) {
    studentHomeworks = studentHomeworks.filter(h => h.status === status);
  }
  
  const enriched = studentHomeworks.map(enrichHomework);
  
  res.json({ success: true, data: enriched });
};

const getTeacherHomeworks = (req, res) => {
  const { teacherId } = req.params;
  const { status } = req.query;
  
  let teacherHomeworks = homeworks.filter(h => h.teacherId === teacherId);
  
  if (status) {
    teacherHomeworks = teacherHomeworks.filter(h => h.status === status);
  }
  
  const enriched = teacherHomeworks.map(enrichHomework);
  
  res.json({ success: true, data: enriched });
};

const createHomework = (req, res) => {
  const { lessonId, teacherId, studentId, title, description, tracks, deadline } = req.body;
  
  if (!lessonId || !teacherId || !studentId || !title || !deadline) {
    return res.status(400).json({ success: false, message: '参数不完整' });
  }
  
  const newHomework = {
    id: uuidv4(),
    lessonId,
    teacherId,
    studentId,
    title,
    description: description || '',
    tracks: tracks || [],
    deadline,
    status: HOMEWORK_STATUS.PENDING,
    submittedAt: null,
    submission: null,
    feedback: null
  };
  
  homeworks.push(newHomework);
  
  res.json({
    success: true,
    message: '作业布置成功',
    data: newHomework
  });
};

const submitHomework = (req, res) => {
  const { id } = req.params;
  const { recordingUrl, videoUrl, practiceMinutes, notes } = req.body;
  
  const homework = homeworks.find(h => h.id === id);
  
  if (!homework) {
    return res.status(404).json({ success: false, message: '作业不存在' });
  }
  
  const nextStatus = homework.status === HOMEWORK_STATUS.GRADED 
    ? HOMEWORK_STATUS.RESUBMITTED 
    : HOMEWORK_STATUS.SUBMITTED;
  
  if (!canTransition(homework.status, nextStatus)) {
    return res.status(400).json({ 
      success: false, 
      message: `当前状态 ${homework.status} 不能提交作业` 
    });
  }
  
  homework.status = nextStatus;
  homework.submittedAt = new Date().toISOString();
  homework.submission = {
    recordingUrl: recordingUrl || null,
    videoUrl: videoUrl || null,
    practiceMinutes: practiceMinutes || 0,
    notes: notes || ''
  };
  
  res.json({
    success: true,
    message: '作业提交成功',
    data: homework
  });
};

const gradeHomework = (req, res) => {
  const { id } = req.params;
  const { rating, comment, returnToStudent } = req.body;
  
  const homework = homeworks.find(h => h.id === id);
  
  if (!homework) {
    return res.status(404).json({ success: false, message: '作业不存在' });
  }
  
  if (returnToStudent) {
    if (!canTransition(homework.status, HOMEWORK_STATUS.PENDING)) {
      return res.status(400).json({ success: false, message: '当前状态不能退回重做' });
    }
    homework.status = HOMEWORK_STATUS.PENDING;
    homework.feedback = {
      rating: rating || null,
      comment: comment || '',
      returned: true,
      createdAt: new Date().toISOString()
    };
    
    return res.json({
      success: true,
      message: '作业已退回重做',
      data: homework
    });
  }
  
  if (!canTransition(homework.status, HOMEWORK_STATUS.GRADED)) {
    return res.status(400).json({ success: false, message: '当前状态不能批改' });
  }
  
  homework.status = HOMEWORK_STATUS.GRADED;
  homework.feedback = {
    rating: rating || null,
    comment: comment || '',
    returned: false,
    createdAt: new Date().toISOString()
  };
  
  res.json({
    success: true,
    message: '作业批改完成',
    data: homework
  });
};

const enrichHomework = (homework) => {
  const teacher = teachers.find(t => t.id === homework.teacherId);
  const student = students.find(s => s.id === homework.studentId);
  
  let statusLabel = '待提交';
  let statusColor = '#f59e0b';
  switch (homework.status) {
    case 'pending': statusLabel = '待提交'; statusColor = '#f59e0b'; break;
    case 'submitted': statusLabel = '已提交'; statusColor = '#3b82f6'; break;
    case 'graded': statusLabel = '已批改'; statusColor = '#10b981'; break;
    case 'resubmitted': statusLabel = '已重交'; statusColor = '#8b5cf6'; break;
    case 'expired': statusLabel = '已逾期'; statusColor = '#ef4444'; break;
  }
  
  return {
    ...homework,
    teacherName: teacher?.name,
    teacherAvatar: teacher?.avatar,
    studentName: student?.name,
    studentAvatar: student?.avatar,
    statusLabel,
    statusColor
  };
};

module.exports = {
  getHomeworks,
  getHomeworkById,
  getStudentHomeworks,
  getTeacherHomeworks,
  createHomework,
  submitHomework,
  gradeHomework,
  getHomeworkStatusFlow
};
