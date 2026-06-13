const API_BASE = '/api';
const CURRENT_TEACHER_ID = 't1';

let currentHomeworkFilter = 'all';
let selectedDate = new Date('2026-06-11');
let currentGradingHomeworkId = null;
let currentGradeRating = 0;

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initHomeworkFilters();
  loadHomeData();
  loadScheduleData();
  loadStudentData();
  loadHomeworkData();
});

function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const page = item.dataset.page;
      switchPage(page);
    });
  });
}

function switchPage(pageName) {
  const pages = document.querySelectorAll('.page');
  pages.forEach(page => page.classList.remove('active'));
  
  const targetPage = document.getElementById(`page-${pageName}`);
  if (targetPage) {
    targetPage.classList.add('active');
  }

  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.classList.toggle('active', item.dataset.page === pageName);
  });
}

function initHomeworkFilters() {
  const tabs = document.querySelectorAll('#homeworkTabs .filter-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentHomeworkFilter = tab.dataset.status;
      loadHomeworkData();
    });
  });
}

async function fetchAPI(url) {
  try {
    const res = await fetch(API_BASE + url);
    const data = await res.json();
    return data.data || [];
  } catch (err) {
    console.error('API Error:', err);
    return [];
  }
}

async function postAPI(url, body) {
  try {
    const res = await fetch(API_BASE + url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    return await res.json();
  } catch (err) {
    console.error('API Error:', err);
    return { success: false, message: '网络错误' };
  }
}

async function loadHomeData() {
  const today = new Date('2026-06-11').toISOString().split('T')[0];
  
  const lessons = await fetchAPI(`/schedule/teacher/${CURRENT_TEACHER_ID}?startDate=${today}&endDate=${today}`);
  document.getElementById('todayLessons').textContent = lessons.length || 0;
  renderTodayLessons(lessons);

  const submittedHomework = await fetchAPI(`/homework/teacher/${CURRENT_TEACHER_ID}?status=submitted`);
  document.getElementById('pendingHomework').textContent = submittedHomework.length || 0;
  renderPendingHomework(submittedHomework);

  const students = await fetchAPI('/users/students');
  document.getElementById('totalStudents').textContent = students.length || 0;
}

function renderTodayLessons(lessons) {
  const container = document.getElementById('todayLessonsList');
  
  if (!lessons || lessons.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📅</div>
        <p>今天没有课程</p>
      </div>
    `;
    return;
  }

  container.innerHTML = lessons.map(lesson => `
    <div class="lesson-card">
      <div class="lesson-avatar">${lesson.studentAvatar || '👦'}</div>
      <div class="lesson-info">
        <h4>${lesson.studentName || '学生'}</h4>
        <p>${lesson.time} · ${lesson.duration}分钟</p>
      </div>
      <span class="lesson-status ${lesson.status}">${getStatusText(lesson.status)}</span>
    </div>
  `).join('');
}

function renderPendingHomework(homeworks) {
  const container = document.getElementById('pendingHomeworkList');
  
  if (!homeworks || homeworks.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🎉</div>
        <p>暂无待批改作业</p>
      </div>
    `;
    return;
  }

  container.innerHTML = homeworks.slice(0, 3).map(hw => `
    <div class="homework-card" onclick="showGradeModal('${hw.id}')">
      <div class="homework-header">
        <h4>${hw.title}</h4>
        <span class="homework-status submitted">待批改</span>
      </div>
      <p class="homework-desc">${hw.description}</p>
      <div class="homework-meta">
        <span>学生: ${hw.studentName || '-'}</span>
        <span>提交于: ${formatDate(hw.submittedAt)}</span>
      </div>
    </div>
  `).join('');
}

function getStatusText(status) {
  const statusMap = {
    scheduled: '待上课',
    completed: '已完成',
    cancelled: '已取消'
  };
  return statusMap[status] || status;
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

function loadScheduleData() {
  renderWeekCalendar();
  loadDayLessons();
  loadWeekLessons();
}

function renderWeekCalendar() {
  const container = document.getElementById('weekDates');
  const weekStart = new Date(selectedDate);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  
  const dayNames = ['日', '一', '二', '三', '四', '五', '六'];
  let html = '';
  
  for (let i = 0; i < 7; i++) {
    const day = new Date(weekStart);
    day.setDate(day.getDate() + i);
    const dateStr = day.toISOString().split('T')[0];
    const isSelected = dateStr === selectedDate.toISOString().split('T')[0];
    const isToday = dateStr === '2026-06-11';
    
    html += `
      <div class="week-day ${isSelected ? 'active' : ''} has-lesson" 
           onclick="selectDate('${dateStr}')">
        <span class="day-name">${dayNames[i]}${isToday ? '(今)' : ''}</span>
        <span class="day-number">${day.getDate()}</span>
        <div class="day-dot"></div>
      </div>
    `;
  }
  
  container.innerHTML = html;
}

function changeWeek(delta) {
  selectedDate.setDate(selectedDate.getDate() + delta * 7);
  renderWeekCalendar();
  loadDayLessons();
  loadWeekLessons();
}

function selectDate(dateStr) {
  selectedDate = new Date(dateStr);
  renderWeekCalendar();
  loadDayLessons();
  
  const options = { month: 'long', day: 'numeric', weekday: 'long' };
  document.getElementById('selectedDateTitle').textContent = 
    selectedDate.toLocaleDateString('zh-CN', options);
}

async function loadDayLessons() {
  const dateStr = selectedDate.toISOString().split('T')[0];
  const lessons = await fetchAPI(
    `/schedule/teacher/${CURRENT_TEACHER_ID}?startDate=${dateStr}&endDate=${dateStr}`
  );
  
  const container = document.getElementById('dayLessons');
  
  if (!lessons || lessons.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📅</div>
        <p>当日无课程</p>
      </div>
    `;
    return;
  }

  container.innerHTML = lessons.map(lesson => `
    <div class="lesson-card">
      <div class="lesson-avatar">${lesson.studentAvatar || '👦'}</div>
      <div class="lesson-info">
        <h4>${lesson.studentName || '学生'}</h4>
        <p>${lesson.time} · ${lesson.duration}分钟 · ${lesson.courseName || ''}</p>
      </div>
      <span class="lesson-status ${lesson.status}">${getStatusText(lesson.status)}</span>
    </div>
  `).join('');
}

async function loadWeekLessons() {
  const weekStart = new Date(selectedDate);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  
  const startStr = weekStart.toISOString().split('T')[0];
  const endStr = weekEnd.toISOString().split('T')[0];
  
  const lessons = await fetchAPI(
    `/schedule/teacher/${CURRENT_TEACHER_ID}?startDate=${startStr}&endDate=${endStr}`
  );
  
  const container = document.getElementById('weekLessons');
  
  if (!lessons || lessons.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📅</div>
        <p>本周无课程</p>
      </div>
    `;
    return;
  }

  const sorted = [...lessons].sort((a, b) => {
    if (a.date === b.date) return a.time.localeCompare(b.time);
    return a.date.localeCompare(b.date);
  });

  container.innerHTML = sorted.map(lesson => `
    <div class="week-lesson-item">
      <span class="week-lesson-date">${lesson.date.slice(5)}</span>
      <span class="week-lesson-info">${lesson.studentName || '学生'}</span>
      <span class="week-lesson-time">${lesson.time}</span>
    </div>
  `).join('');
}

function showAddLessonModal() {
  document.getElementById('addLessonDate').value = selectedDate.toISOString().split('T')[0];
  document.getElementById('addLessonModal').classList.add('active');
}

function closeAddLessonModal() {
  document.getElementById('addLessonModal').classList.remove('active');
}

async function submitAddLesson() {
  const studentId = document.getElementById('addLessonStudent').value;
  const date = document.getElementById('addLessonDate').value;
  const time = document.getElementById('addLessonTime').value;
  const duration = document.getElementById('addLessonDuration').value;

  const result = await postAPI('/schedule/book', {
    studentId,
    teacherId: CURRENT_TEACHER_ID,
    date,
    time,
    duration: parseInt(duration)
  });

  if (result.success) {
    alert('课程添加成功！');
    closeAddLessonModal();
    loadScheduleData();
    loadHomeData();
  } else {
    alert(result.message || '添加失败');
  }
}

async function loadStudentData() {
  const students = await fetchAPI('/users/students');
  renderStudentList(students);
}

function renderStudentList(students) {
  const container = document.getElementById('studentList');
  
  if (!students || students.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">👥</div>
        <p>暂无学生</p>
      </div>
    `;
    return;
  }

  container.innerHTML = students.map(student => `
    <div class="student-card">
      <div class="student-avatar">${student.avatar || '👤'}</div>
      <div class="student-info">
        <h4>${student.name}</h4>
        <p>${getLevelName(student.level)} · ${getInstrumentName(student.instrument)}</p>
        <div class="student-stats">
          <span>🔥 ${student.currentStreak || 0}天</span>
          <span>⏱️ ${student.totalPracticeHours || 0}小时</span>
        </div>
      </div>
    </div>
  `).join('');
}

function getLevelName(level) {
  const levels = {
    beginner: '入门级',
    elementary: '初级',
    intermediate: '中级',
    advanced: '高级'
  };
  return levels[level] || level;
}

function getInstrumentName(instrument) {
  const instruments = {
    piano: '钢琴',
    guitar: '吉他',
    violin: '小提琴',
    drum: '架子鼓',
    flute: '长笛'
  };
  return instruments[instrument] || instrument;
}

async function loadHomeworkData() {
  let url = `/homework/teacher/${CURRENT_TEACHER_ID}`;
  if (currentHomeworkFilter !== 'all') {
    url += `?status=${currentHomeworkFilter}`;
  }
  
  const homeworks = await fetchAPI(url);
  renderTeacherHomeworkList(homeworks);
}

function renderTeacherHomeworkList(homeworks) {
  const container = document.getElementById('teacherHomeworkList');
  
  if (!homeworks || homeworks.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📝</div>
        <p>暂无作业</p>
      </div>
    `;
    return;
  }

  container.innerHTML = homeworks.map(hw => `
    <div class="homework-card" onclick="${hw.status === 'submitted' ? `showGradeModal('${hw.id}')` : `showHomeworkDetail('${hw.id}')`}">
      <div class="homework-header">
        <h4>${hw.title}</h4>
        <span class="homework-status ${hw.status}">${hw.statusLabel || getStatusLabel(hw.status)}</span>
      </div>
      <p class="homework-desc">${hw.description}</p>
      <div class="homework-meta">
        <span>学生: ${hw.studentName || '-'}</span>
        <span>截止: ${hw.deadline}</span>
      </div>
    </div>
  `).join('');
}

function getStatusLabel(status) {
  const labels = {
    pending: '待提交',
    submitted: '待批改',
    graded: '已批改',
    resubmitted: '已重交',
    expired: '已逾期'
  };
  return labels[status] || status;
}

async function showGradeModal(hwId) {
  currentGradingHomeworkId = hwId;
  currentGradeRating = 0;
  
  const hw = await fetchAPI(`/homework/${hwId}`);
  if (!hw) return;

  document.getElementById('gradeModalTitle').textContent = `批改: ${hw.title}`;
  
  const body = document.getElementById('gradeModalBody');
  body.innerHTML = `
    <p style="margin-bottom:8px;"><strong>学生：</strong>${hw.studentName || '-'}</p>
    <p style="margin-bottom:12px;"><strong>作业要求：</strong>${hw.description}</p>
    
    <div class="submission-box">
      <h5>学生提交</h5>
      <p style="font-size:13px;margin-bottom:6px;">提交时间: ${hw.submittedAt || '-'}</p>
      <p style="font-size:13px;margin-bottom:6px;">练习时长: ${hw.submission?.practiceMinutes || 0} 分钟</p>
      <p style="font-size:13px;color:#666;">备注: ${hw.submission?.notes || '-'}</p>
    </div>

    <div style="margin-top:16px;">
      <label style="font-size:13px;color:#666;margin-bottom:8px;display:block;">评分</label>
      <div class="grade-stars" id="gradeStars">
        ${[1,2,3,4,5].map(i => `
          <span class="grade-star" data-rating="${i}" onclick="setGradeRating(${i})">★</span>
        `).join('')}
      </div>
    </div>

    <div class="form-group">
      <label>批改评语</label>
      <textarea id="gradeComment" placeholder="请输入评语..."></textarea>
    </div>
  `;

  const footer = document.querySelector('#gradeModal .modal-footer');
  footer.innerHTML = `
    <button class="btn-secondary" onclick="returnHomework()">退回重做</button>
    <button class="primary-btn" onclick="submitGrade()">确认批改</button>
  `;

  document.getElementById('gradeModal').classList.add('active');
}

function setGradeRating(rating) {
  currentGradeRating = rating;
  const stars = document.querySelectorAll('.grade-star');
  stars.forEach((star, index) => {
    star.classList.toggle('active', index < rating);
  });
}

function closeGradeModal() {
  document.getElementById('gradeModal').classList.remove('active');
  currentGradingHomeworkId = null;
  currentGradeRating = 0;
}

async function submitGrade() {
  if (!currentGradingHomeworkId) return;

  const comment = document.getElementById('gradeComment').value;
  
  if (currentGradeRating === 0) {
    alert('请选择评分');
    return;
  }

  const result = await postAPI(`/homework/grade/${currentGradingHomeworkId}`, {
    rating: currentGradeRating,
    comment,
    returnToStudent: false
  });

  if (result.success) {
    alert('批改完成！');
    closeGradeModal();
    loadHomeworkData();
    loadHomeData();
  } else {
    alert(result.message || '批改失败');
  }
}

async function returnHomework() {
  if (!currentGradingHomeworkId) return;

  const comment = document.getElementById('gradeComment').value;
  
  const result = await postAPI(`/homework/grade/${currentGradingHomeworkId}`, {
    rating: currentGradeRating || null,
    comment: comment || '请重新提交',
    returnToStudent: true
  });

  if (result.success) {
    alert('已退回重做');
    closeGradeModal();
    loadHomeworkData();
    loadHomeData();
  } else {
    alert(result.message || '操作失败');
  }
}

async function showHomeworkDetail(hwId) {
  const hw = await fetchAPI(`/homework/${hwId}`);
  if (!hw) return;

  document.getElementById('gradeModalTitle').textContent = hw.title;
  
  const body = document.getElementById('gradeModalBody');
  let bodyHtml = `
    <p style="margin-bottom:8px;"><strong>学生：</strong>${hw.studentName || '-'}</p>
    <p style="margin-bottom:12px;"><strong>截止日期：</strong>${hw.deadline}</p>
    <p style="margin-bottom:12px;"><strong>作业要求：</strong></p>
    <p style="margin-bottom:12px;color:#666;">${hw.description}</p>
    <p style="margin-bottom:8px;"><strong>练习曲目：</strong></p>
    <div class="homework-tracks">
      ${(hw.tracks || []).map(track => `
        <div class="track-item">
          <span class="track-name">${track.name}</span>
          <span class="track-info">${track.tempo || '-'} BPM · ${track.practiceMinutes}分钟</span>
        </div>
      `).join('')}
    </div>
  `;

  if (hw.feedback) {
    bodyHtml += `
      <div class="feedback-box">
        <div class="feedback-rating">评分: ${'⭐'.repeat(hw.feedback.rating || 0)}</div>
        <p class="feedback-comment">${hw.feedback.comment || ''}</p>
        <p style="font-size:11px;color:#666;margin-top:8px;">${hw.feedback.createdAt || ''}</p>
      </div>
    `;
  }

  body.innerHTML = bodyHtml;

  const footer = document.querySelector('#gradeModal .modal-footer');
  footer.innerHTML = `
    <button class="primary-btn" onclick="closeGradeModal()" style="flex:1;">关闭</button>
  `;

  document.getElementById('gradeModal').classList.add('active');
}

function showAssignHomeworkModal() {
  document.getElementById('assignHomeworkModal').classList.add('active');
}

function closeAssignModal() {
  document.getElementById('assignHomeworkModal').classList.remove('active');
}

async function submitAssignHomework() {
  const studentId = document.getElementById('assignStudent').value;
  const title = document.getElementById('assignTitle').value;
  const description = document.getElementById('assignDesc').value;
  const tracksText = document.getElementById('assignTracks').value;
  const deadline = document.getElementById('assignDeadline').value;

  if (!title || !deadline) {
    alert('请填写作业标题和截止日期');
    return;
  }

  const tracks = tracksText.split('\n')
    .filter(line => line.trim())
    .map(line => {
      const parts = line.split(/[-–]/).map(s => s.trim());
      return {
        name: parts[0] || '',
        tempo: parseInt(parts[1]) || 60,
        practiceMinutes: parseInt(parts[2]) || 20
      };
    });

  const result = await postAPI('/homework/create', {
    lessonId: 'l1',
    teacherId: CURRENT_TEACHER_ID,
    studentId,
    title,
    description,
    tracks,
    deadline
  });

  if (result.success) {
    alert('作业布置成功！');
    closeAssignModal();
    loadHomeworkData();
  } else {
    alert(result.message || '布置失败');
  }
}

function goToStudentApp() {
  window.location.href = '../student/index.html';
}
