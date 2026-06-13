const API_BASE = '/api';
const CURRENT_STUDENT_ID = 's1';

let currentHomeworkFilter = 'all';
let currentInstrumentFilter = 'all';

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initFilters();
  loadHomeData();
  loadCourseData();
  loadHomeworkData();
  loadSheetData();
  loadProfileData();
});

function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const page = item.dataset.page;
      switchPage(page);
      navItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');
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

function initFilters() {
  const hwTabs = document.querySelectorAll('#homeworkTabs .filter-tab');
  hwTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      hwTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentHomeworkFilter = tab.dataset.status;
      loadHomeworkData();
    });
  });

  const instTabs = document.querySelectorAll('#instrumentTabs .filter-tab');
  instTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      instTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentInstrumentFilter = tab.dataset.instrument;
      loadCourseData();
    });
  });

  const sheetSearch = document.getElementById('sheetSearch');
  if (sheetSearch) {
    sheetSearch.addEventListener('input', debounce(() => {
      loadSheetData(sheetSearch.value);
    }, 300));
  }
}

function debounce(fn, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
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
  const streak = await fetchAPI(`/practice/streak/${CURRENT_STUDENT_ID}`);
  if (streak) {
    document.getElementById('currentStreak').textContent = streak.currentStreak || 0;
  }

  const today = new Date('2026-06-11').toISOString().split('T')[0];
  const todayRecord = await fetchAPI(`/practice/records/${today}?studentId=${CURRENT_STUDENT_ID}`);
  if (todayRecord) {
    document.getElementById('todayMinutes').textContent = todayRecord.practiceMinutes || 0;
  }

  const lessons = await fetchAPI(`/schedule/student/${CURRENT_STUDENT_ID}?status=scheduled`);
  renderUpcomingLessons(lessons);

  const homeworks = await fetchAPI(`/homework/student/${CURRENT_STUDENT_ID}?status=pending`);
  renderPendingHomework(homeworks);
}

function renderUpcomingLessons(lessons) {
  const container = document.getElementById('upcomingLessons');
  if (!lessons || lessons.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📅</div>
        <p>暂无待上课程</p>
      </div>
    `;
    return;
  }

  container.innerHTML = lessons.slice(0, 3).map(lesson => `
    <div class="lesson-card">
      <div class="lesson-avatar">${lesson.teacherAvatar || '👨‍🏫'}</div>
      <div class="lesson-info">
        <h4>${lesson.teacherName || '老师'} · ${lesson.courseName || '课程'}</h4>
        <p>${lesson.date} ${lesson.time} · ${lesson.duration}分钟</p>
      </div>
      <span class="lesson-status scheduled">待上课</span>
    </div>
  `).join('');
}

function renderPendingHomework(homeworks) {
  const container = document.getElementById('pendingHomework');
  if (!homeworks || homeworks.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🎉</div>
        <p>暂无待完成作业</p>
      </div>
    `;
    return;
  }

  container.innerHTML = homeworks.slice(0, 3).map(hw => `
    <div class="homework-card" onclick="showHomeworkDetail('${hw.id}')">
      <div class="homework-header">
        <h4>${hw.title}</h4>
        <span class="homework-status pending">待提交</span>
      </div>
      <p class="homework-desc">${hw.description}</p>
      <div class="homework-meta">
        <span>截止: ${hw.deadline}</span>
        <span>${hw.teacherName}</span>
      </div>
    </div>
  `).join('');
}

async function loadCourseData() {
  const instruments = await fetchAPI('/courses/instruments');
  renderInstrumentTabs(instruments);

  const teachers = await fetchAPI('/courses/teachers');
  renderTeacherList(teachers);

  const packages = await fetchAPI('/courses/packages');
  renderCoursePackages(packages);
}

function renderInstrumentTabs(instruments) {
  const container = document.getElementById('instrumentTabs');
  if (!instruments || instruments.length === 0) return;

  const tabsHtml = `
    <span class="filter-tab ${currentInstrumentFilter === 'all' ? 'active' : ''}" data-instrument="all">全部</span>
    ${instruments.map(inst => `
      <span class="filter-tab ${currentInstrumentFilter === inst.id ? 'active' : ''}" data-instrument="${inst.id}">
        ${inst.icon} ${inst.name}
      </span>
    `).join('')}
  `;
  container.innerHTML = tabsHtml;

  container.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      container.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentInstrumentFilter = tab.dataset.instrument;
      filterCourses();
    });
  });
}

function filterCourses() {
  loadCourseData();
}

function renderTeacherList(teachers) {
  const container = document.getElementById('teacherList');
  let filtered = teachers;
  
  if (currentInstrumentFilter !== 'all') {
    filtered = teachers.filter(t => t.instrument === currentInstrumentFilter);
  }

  if (!filtered || filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">👨‍🏫</div>
        <p>暂无老师</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.slice(0, 6).map(teacher => `
    <div class="teacher-card">
      <div class="teacher-avatar">${teacher.avatar}</div>
      <h4>${teacher.name}</h4>
      <p class="teacher-title">${teacher.title}</p>
      <div class="teacher-rating">⭐ ${teacher.rating} (${teacher.reviewCount})</div>
      <div class="teacher-price">¥${teacher.pricePerHour}/小时</div>
    </div>
  `).join('');
}

function renderCoursePackages(packages) {
  const container = document.getElementById('coursePackageList');
  let filtered = packages;
  
  if (currentInstrumentFilter !== 'all') {
    filtered = packages.filter(p => p.instrument === currentInstrumentFilter);
  }

  if (!filtered || filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📚</div>
        <p>暂无课程包</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(pkg => `
    <div class="course-card">
      <h4>${pkg.name}</h4>
      <span class="course-level">${getLevelName(pkg.level)}</span>
      <p class="course-desc" style="font-size:13px;color:#666;">${pkg.description}</p>
      <div class="course-info">
        <span class="course-lessons">${pkg.lessonsCount}节课 · 每节${pkg.durationPerLesson}分钟</span>
        <span class="course-price">¥${pkg.price}<small>/${pkg.lessonsCount}节</small></span>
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

async function loadHomeworkData() {
  let url = `/homework/student/${CURRENT_STUDENT_ID}`;
  if (currentHomeworkFilter !== 'all') {
    url += `?status=${currentHomeworkFilter}`;
  }
  
  const homeworks = await fetchAPI(url);
  renderHomeworkList(homeworks);
}

function renderHomeworkList(homeworks) {
  const container = document.getElementById('homeworkList');
  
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
    <div class="homework-card" onclick="showHomeworkDetail('${hw.id}')">
      <div class="homework-header">
        <h4>${hw.title}</h4>
        <span class="homework-status ${hw.status}">${hw.statusLabel || hw.status}</span>
      </div>
      <p class="homework-desc">${hw.description}</p>
      <div class="homework-meta">
        <span>截止: ${hw.deadline}</span>
        <span>${hw.teacherName || ''}</span>
      </div>
    </div>
  `).join('');
}

async function showHomeworkDetail(hwId) {
  const hw = await fetchAPI(`/homework/${hwId}`);
  if (!hw) return;

  document.getElementById('hwDetailTitle').textContent = hw.title;
  
  const body = document.getElementById('hwDetailBody');
  let bodyHtml = `
    <p style="margin-bottom:12px;"><strong>布置老师：</strong>${hw.teacherName || '-'}</p>
    <p style="margin-bottom:12px;"><strong>截止日期：</strong>${hw.deadline}</p>
    <p style="margin-bottom:12px;"><strong>作业要求：</strong></p>
    <p style="margin-bottom:12px;color:#666;">${hw.description}</p>
    <p style="margin-bottom:8px;"><strong>练习曲目：</strong></p>
    <div class="homework-tracks">
      ${hw.tracks.map(track => `
        <div class="track-item">
          <span class="track-name">${track.name}</span>
          <span class="track-info">${track.tempo || '-'} BPM · 建议${track.practiceMinutes}分钟</span>
        </div>
      `).join('')}
    </div>
  `;

  if (hw.submission) {
    bodyHtml += `
      <div style="margin-top:16px; padding-top:16px; border-top:1px solid #eee;">
        <h4 style="margin-bottom:12px;">提交内容</h4>
        <p style="font-size:13px;color:#666;margin-bottom:8px;">提交时间: ${hw.submittedAt || '-'}</p>
        <p style="font-size:13px;margin-bottom:8px;">练习时长: ${hw.submission.practiceMinutes} 分钟</p>
        <p style="font-size:13px;color:#666;">备注: ${hw.submission.notes || '-'}</p>
      </div>
    `;
  }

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

  const footer = document.getElementById('hwDetailFooter');
  if (hw.status === 'pending') {
    footer.innerHTML = `
      <button class="btn-secondary" onclick="closeModal()">取消</button>
      <button class="primary-btn" onclick="submitHomework('${hw.id}')">提交作业</button>
    `;
  } else if (hw.status === 'graded') {
    footer.innerHTML = `
      <button class="btn-secondary" onclick="closeModal()">关闭</button>
      <button class="primary-btn" onclick="resubmitHomework('${hw.id}')">重新提交</button>
    `;
  } else {
    footer.innerHTML = `
      <button class="primary-btn" onclick="closeModal()" style="flex:1;">关闭</button>
    `;
  }

  document.getElementById('homeworkDetailModal').classList.add('active');
}

function closeModal() {
  document.getElementById('homeworkDetailModal').classList.remove('active');
}

async function submitHomework(hwId) {
  const body = document.getElementById('hwDetailBody');
  body.innerHTML = `
    <div class="form-group">
      <label>练习时长（分钟）</label>
      <input type="number" id="submitMinutes" placeholder="请输入练习时长" value="60">
    </div>
    <div class="form-group">
      <label>练习笔记</label>
      <textarea id="submitNotes" placeholder="记录一下练习心得..."></textarea>
    </div>
  `;

  const footer = document.getElementById('hwDetailFooter');
  footer.innerHTML = `
    <button class="btn-secondary" onclick="showHomeworkDetail('${hwId}')">返回</button>
    <button class="primary-btn" onclick="confirmSubmit('${hwId}')">确认提交</button>
  `;
}

async function confirmSubmit(hwId) {
  const minutes = document.getElementById('submitMinutes').value;
  const notes = document.getElementById('submitNotes').value;

  const result = await postAPI(`/homework/submit/${hwId}`, {
    practiceMinutes: parseInt(minutes),
    notes
  });

  if (result.success) {
    alert('提交成功！');
    closeModal();
    loadHomeworkData();
    loadHomeData();
  } else {
    alert(result.message || '提交失败');
  }
}

async function resubmitHomework(hwId) {
  submitHomework(hwId);
}

async function loadSheetData(search = '') {
  let url = '/sheets';
  if (search) {
    url += `?search=${encodeURIComponent(search)}`;
  }
  
  const sheets = await fetchAPI(url);
  renderSheetList(sheets);
}

function renderSheetList(sheets) {
  const container = document.getElementById('sheetList');
  
  if (!sheets || sheets.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🎼</div>
        <p>暂无乐谱</p>
      </div>
    `;
    return;
  }

  container.innerHTML = sheets.map(sheet => `
    <div class="sheet-card">
      <div class="sheet-icon">🎼</div>
      <h4>${sheet.title}</h4>
      <p class="sheet-composer">${sheet.composer}</p>
      <div class="sheet-footer">
        <span>${getLevelName(sheet.level)}</span>
        <span class="sheet-likes">❤️ ${sheet.likes}</span>
      </div>
    </div>
  `).join('');
}

async function loadProfileData() {
  const stats = await fetchAPI(`/practice/stats/${CURRENT_STUDENT_ID}?period=month`);
  if (stats) {
    document.getElementById('totalHours').textContent = stats.totalPracticeHours || 0;
    document.getElementById('statStreak').textContent = stats.currentStreak || 0;
    document.getElementById('statLongest').textContent = stats.longestStreak || 0;
  }
}

function goToPractice() {
  window.location.href = '../practice/index.html';
}

function goToTeacherApp() {
  window.location.href = '../teacher/index.html';
}
