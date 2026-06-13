const express = require('express');
const cors = require('cors');
const path = require('path');

const courseRoutes = require('./modules/course/routes');
const scheduleRoutes = require('./modules/schedule/routes');
const homeworkRoutes = require('./modules/homework/routes');
const practiceRoutes = require('./modules/practice/routes');
const sheetRoutes = require('./modules/sheet/routes');
const communityRoutes = require('./modules/community/routes');
const paymentRoutes = require('./modules/payment/routes');
const userRoutes = require('./modules/user/routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/homework', homeworkRoutes);
app.use('/api/practice', practiceRoutes);
app.use('/api/sheets', sheetRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/payment', paymentRoutes);

app.use('/static', express.static(path.join(__dirname, '../frontend')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '音乐教学平台服务运行正常' });
});

app.listen(PORT, () => {
  console.log(`音乐教学平台服务器运行在 http://localhost:${PORT}`);
  console.log(`学生端: http://localhost:${PORT}/static/student/index.html`);
  console.log(`教师端: http://localhost:${PORT}/static/teacher/index.html`);
  console.log(`练琴打卡: http://localhost:${PORT}/static/practice/index.html`);
});
