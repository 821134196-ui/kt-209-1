const { students, teachers } = require('../../data/mockData');

const getStudents = (req, res) => {
  res.json({ success: true, data: students });
};

const getTeachers = (req, res) => {
  res.json({ success: true, data: teachers });
};

const getUserById = (req, res) => {
  const { id } = req.params;
  
  const student = students.find(s => s.id === id);
  const teacher = teachers.find(t => t.id === id);
  
  const user = student || teacher;
  
  if (!user) {
    return res.status(404).json({ success: false, message: '用户不存在' });
  }
  
  res.json({
    success: true,
    data: {
      ...user,
      role: student ? 'student' : 'teacher'
    }
  });
};

const getStudentProfile = (req, res) => {
  const { id } = req.params;
  const student = students.find(s => s.id === id);
  
  if (!student) {
    return res.status(404).json({ success: false, message: '学生不存在' });
  }
  
  res.json({
    success: true,
    data: {
      ...student,
      role: 'student'
    }
  });
};

const getTeacherProfile = (req, res) => {
  const { id } = req.params;
  const teacher = teachers.find(t => t.id === id);
  
  if (!teacher) {
    return res.status(404).json({ success: false, message: '老师不存在' });
  }
  
  res.json({
    success: true,
    data: {
      ...teacher,
      role: 'teacher'
    }
  });
};

const login = (req, res) => {
  const { id, role } = req.body;
  
  if (!id) {
    return res.status(400).json({ success: false, message: '请输入用户ID' });
  }
  
  let user;
  if (role === 'teacher') {
    user = teachers.find(t => t.id === id);
  } else {
    user = students.find(s => s.id === id);
  }
  
  if (!user) {
    return res.status(404).json({ success: false, message: '用户不存在' });
  }
  
  res.json({
    success: true,
    message: '登录成功',
    data: {
      user: {
        ...user,
        role: role || 'student'
      },
      token: 'mock-token-' + id + '-' + Date.now()
    }
  });
};

module.exports = {
  getStudents,
  getTeachers,
  getUserById,
  getStudentProfile,
  getTeacherProfile,
  login
};
