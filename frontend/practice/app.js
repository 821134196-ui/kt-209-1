const API_BASE = '/api';
const CURRENT_STUDENT_ID = 's1';
const DAILY_GOAL = 60;

let currentMonth = new Date('2026-06-11');
let selectedPracticeTags = [];
let practiceTimer = null;
let timerSeconds = 30 * 60;
let isPaused = false;

document.addEventListener('DOMContentLoaded', () => {
  initPracticeTags();
  initDaySelector();
  loadAllData();
});

function initPracticeTags() {
  document.querySelectorAll('.practice-tag').forEach(tag => {
    tag.addEventListener('click', () => {
      tag.classList.toggle('active');
      const tagName = tag.dataset.tag;
      if (selectedPracticeTags.includes(tagName)) {
        selectedPracticeTags = selectedPracticeTags.filter(t => t !== tagName);
      } else {
        selectedPracticeTags.push(tagName);
      }
    });
  });
}

function initDaySelector() {
  document.querySelectorAll('.day-option').forEach(day => {
    day.addEventListener('click', () => {
      day.classList.toggle('active');
    });
  });
}

async function fetchAPI(url) {
  try {
    const res = await fetch(API_BASE + url);
    const data = await res.json();
    return data.data || null;
  } catch (err) {
    console.error('API Error:', err);
    return null;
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

async function loadAllData() {
  await Promise.all([
    loadStreakInfo(),
    loadTodayRecord(),
    loadCalendarData(),
    loadWeekStats(),
    loadTrackProgress(),
    loadMilestones(),
    loadRecentRecords()
  ]);
}

async function loadStreakInfo() {
  const streak = await fetchAPI(`/practice/streak/${CURRENT_STUDENT_ID}`);
  if (streak) {
    document.getElementById('currentStreak').textContent = streak.currentStreak || 0;
    document.getElementById('longestStreak').textContent = streak.longestStreak || 0;
    document.getElementById('totalDays').textContent = streak.totalDays || 0;
    
    if (streak.todayCompleted) {
      document.getElementById('todayStatusIcon').textContent = '✅';
      document.getElementById('todayStatusText').textContent = '今日已打卡';
    }
  }

  const stats = await fetchAPI(`/practice/monthly/${CURRENT_STUDENT_ID}`);
  if (stats) {
    document.getElementById('totalDays').textContent = stats.activeDays || 0;
  }
}

async function loadTodayRecord() {
  const today = '2026-06-11';
  const record = await fetchAPI(`/practice/records/${today}?studentId=${CURRENT_STUDENT_ID}`);
  
  if (record) {
    const minutes = record.practiceMinutes || 0;
    document.getElementById('todayMinutes').textContent = minutes;
    
    const progress = Math.min(100, Math.round((minutes / DAILY_GOAL) * 100));
    document.getElementById('todayProgress').style.width = progress + '%';
    document.getElementById('goalProgress').textContent = progress + '%';
  }

  const todayDate = new Date();
  const options = { month: 'long', day: 'numeric' };
  document.getElementById('todayDate').textContent = todayDate.toLocaleDateString('zh-CN', options);
}

async function loadCalendarData() {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  
  const monthly = await fetchAPI(
    `/practice/monthly/${CURRENT_STUDENT_ID}?year=${year}&month=${month}`
  );

  document.getElementById('currentMonth').textContent = 
    `${year}年${month + 1}月`;

  renderCalendar(monthly?.records || []);
}

function renderCalendar(records) {
  const grid = document.getElementById('calendarGrid');
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date('2026-06-11');
  
  const weekdayHtml = ['日', '一', '二', '三', '四', '五', '六']
    .map(d => `<span>${d}</span>`).join('');
  
  let daysHtml = '';
  
  for (let i = 0; i < firstDay; i++) {
    daysHtml += '<div class="calendar-day empty"></div>';
  }
  
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const record = records.find(r => r.date === dateStr);
    const minutes = record?.practiceMinutes || 0;
    const isToday = dateStr === today.toISOString().split('T')[0];
    
    let level = 'level-0';
    if (minutes > 0 && minutes <= 30) level = 'level-1';
    else if (minutes > 30 && minutes <= 60) level = 'level-2';
    else if (minutes > 60) level = 'level-3';
    
    const hasPractice = minutes > 0 ? 'has-practice' : '';
    const todayClass = isToday ? 'today' : '';
    
    daysHtml += `
      <div class="calendar-day ${level} ${hasPractice} ${todayClass}" 
           onclick="selectCalendarDay('${dateStr}')" 
           title="${minutes > 0 ? minutes + '分钟' : '未练琴'}">
        <span class="day-num">${day}</span>
        <span class="day-dot"></span>
      </div>
    `;
  }
  
  grid.innerHTML = `
    <div class="calendar-weekday">${weekdayHtml}</div>
    <div class="calendar-days">${daysHtml}</div>
  `;
}

function changeMonth(delta) {
  currentMonth.setMonth(currentMonth.getMonth() + delta);
  loadCalendarData();
}

function selectCalendarDay(dateStr) {
  console.log('Selected:', dateStr);
}

async function loadWeekStats() {
  const stats = await fetchAPI(`/practice/stats/${CURRENT_STUDENT_ID}?period=week`);
  
  if (stats) {
    document.getElementById('weekTotalMinutes').textContent = stats.totalMinutes || 0;
    document.getElementById('weekActiveDays').textContent = stats.activeDays || 0;
    document.getElementById('weekAverage').textContent = stats.averageMinutes || 0;
  }

  const records = await fetchAPI(
    `/practice/records?studentId=${CURRENT_STUDENT_ID}`
  );

  if (records && records.length > 0) {
    renderWeekBars(records);
  }
}

function renderWeekBars(records) {
  const container = document.getElementById('weekBarsChart');
  const today = new Date('2026-06-11');
  const dayNames = ['日', '一', '二', '三', '四', '五', '六'];
  
  const weekData = [];
  const weekStart = new Date(today);
  weekStart.setDate(weekStart.getDate() - 6);
  
  let maxMinutes = 0;
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    const record = records.find(r => r.date === dateStr);
    const minutes = record?.practiceMinutes || 0;
    maxMinutes = Math.max(maxMinutes, minutes);
    
    weekData.push({
      day: dayNames[date.getDay()],
      date: dateStr,
      minutes
    });
  }

  container.innerHTML = weekData.map(d => {
    const height = maxMinutes > 0 ? Math.max(4, (d.minutes / maxMinutes) * 100) : 4;
    const isToday = d.date === '2026-06-11';
    const barStyle = isToday ? 'style="filter: brightness(1.2);"' : '';
    
    return `
      <div class="bar-item">
        <div class="bar-value">${d.minutes > 0 ? d.minutes + '分' : ''}</div>
        <div class="bar-fill" style="height: ${height}%" ${barStyle}></div>
        <div class="bar-label">${d.day}</div>
      </div>
    `;
  }).join('');
}

async function loadTrackProgress() {
  const tracks = await fetchAPI(`/practice/tracks/${CURRENT_STUDENT_ID}`);
  const container = document.getElementById('trackList');
  
  if (!tracks || tracks.length === 0) {
    container.innerHTML = `
      <div style="text-align:center;padding:20px;opacity:0.6;font-size:13px;">
        暂无曲目记录
      </div>
    `;
    return;
  }

  container.innerHTML = tracks.slice(0, 5).map(track => `
    <div class="track-item">
      <div class="track-icon">🎼</div>
      <div class="track-info">
        <div class="track-name">${track.name}</div>
        <div class="track-progress">练习 ${track.days} 天</div>
      </div>
      <div class="track-minutes">${track.totalMinutes}分</div>
    </div>
  `).join('');
}

async function loadMilestones() {
  const streak = await fetchAPI(`/practice/streak/${CURRENT_STUDENT_ID}`);
  const currentStreak = streak?.currentStreak || 0;
  
  const milestones = [
    { days: 3, icon: '🌱', label: '初出茅庐' },
    { days: 7, icon: '🔥', label: '一周达人' },
    { days: 14, icon: '💪', label: '两周坚持' },
    { days: 21, icon: '🏆', label: '21天习惯' },
    { days: 30, icon: '👑', label: '月度之星' },
    { days: 60, icon: '🌟', label: '双月传奇' },
    { days: 100, icon: '💎', label: '百日大师' }
  ];

  const container = document.getElementById('milestoneList');
  container.innerHTML = milestones.map(m => {
    const achieved = currentStreak >= m.days;
    return `
      <div class="milestone-item ${achieved ? 'achieved' : ''}">
        <div class="milestone-badge">✓</div>
        <div class="milestone-icon">${m.icon}</div>
        <div class="milestone-days">${m.days}</div>
        <div class="milestone-label">${m.label}</div>
      </div>
    `;
  }).join('');
}

async function loadRecentRecords() {
  const records = await fetchAPI(`/practice/records?studentId=${CURRENT_STUDENT_ID}`);
  const container = document.getElementById('recentList');
  
  if (!records || records.length === 0) {
    container.innerHTML = `
      <div style="text-align:center;padding:20px;opacity:0.6;font-size:13px;">
        暂无练琴记录
      </div>
    `;
    return;
  }

  const sorted = [...records]
    .filter(r => r.practiceMinutes > 0)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 7);

  container.innerHTML = sorted.map(record => {
    const date = new Date(record.date);
    const options = { month: 'long', day: 'numeric', weekday: 'short' };
    
    return `
      <div class="recent-item">
        <span class="recent-date">${date.toLocaleDateString('zh-CN', options)}</span>
        <span class="recent-duration">${record.practiceMinutes} 分钟</span>
      </div>
    `;
  }).join('');
}

function showAddPracticeModal() {
  document.getElementById('practiceMinutes').value = 30;
  document.getElementById('practiceNotes').value = '';
  selectedPracticeTags = [];
  document.querySelectorAll('.practice-tag').forEach(tag => {
    tag.classList.remove('active');
  });
  document.getElementById('addPracticeModal').classList.add('active');
}

function closeAddPracticeModal() {
  document.getElementById('addPracticeModal').classList.remove('active');
}

function adjustMinutes(delta) {
  const input = document.getElementById('practiceMinutes');
  let val = parseInt(input.value) + delta;
  val = Math.max(0, Math.min(480, val));
  input.value = val;
}

function setMinutes(minutes) {
  document.getElementById('practiceMinutes').value = minutes;
}

async function submitPractice() {
  const minutes = parseInt(document.getElementById('practiceMinutes').value);
  const notes = document.getElementById('practiceNotes').value;
  const today = '2026-06-11';

  if (minutes <= 0) {
    alert('请输入练习时长');
    return;
  }

  const tracks = selectedPracticeTags.map(tag => ({
    name: tag,
    minutes: Math.floor(minutes / selectedPracticeTags.length)
  }));

  const result = await postAPI('/practice/checkin', {
    studentId: CURRENT_STUDENT_ID,
    date: today,
    practiceMinutes: minutes,
    tracks,
    notes
  });

  if (result.success) {
    alert('打卡成功！🔥');
    closeAddPracticeModal();
    loadAllData();
  } else {
    alert(result.message || '打卡失败');
  }
}

function startPracticeTimer() {
  timerSeconds = 30 * 60;
  isPaused = false;
  updateTimerDisplay();
  
  document.getElementById('timerModal').classList.add('active');
  
  if (practiceTimer) clearInterval(practiceTimer);
  practiceTimer = setInterval(() => {
    if (!isPaused) {
      timerSeconds--;
      if (timerSeconds <= 0) {
        timerSeconds = 0;
        clearInterval(practiceTimer);
      }
      updateTimerDisplay();
      updateTimerProgress();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const hours = Math.floor(timerSeconds / 3600);
  const minutes = Math.floor((timerSeconds % 3600) / 60);
  const seconds = timerSeconds % 60;
  
  const display = [
    String(hours).padStart(2, '0'),
    String(minutes).padStart(2, '0'),
    String(seconds).padStart(2, '0')
  ].join(':');
  
  document.getElementById('timerDisplay').textContent = display;
}

function updateTimerProgress() {
  const total = 30 * 60;
  const progress = (total - timerSeconds) / total;
  const circumference = 2 * Math.PI * 110;
  const offset = circumference * (1 - progress);
  
  document.getElementById('timerCircle').style.strokeDashoffset = offset;
}

function togglePause() {
  isPaused = !isPaused;
  document.getElementById('pauseIcon').textContent = isPaused ? '▶️' : '⏸️';
  document.getElementById('timerTrackName').textContent = isPaused ? '已暂停' : '自由练习';
}

async function finishPractice() {
  if (practiceTimer) {
    clearInterval(practiceTimer);
    practiceTimer = null;
  }
  
  const practicedMinutes = Math.round((30 * 60 - timerSeconds) / 60);
  
  if (practicedMinutes > 0) {
    const today = '2026-06-11';
    const result = await postAPI('/practice/checkin', {
      studentId: CURRENT_STUDENT_ID,
      date: today,
      practiceMinutes: practicedMinutes,
      tracks: [{ name: '自由练习', minutes: practicedMinutes }],
      notes: '计时练习完成'
    });
    
    if (result.success) {
      alert(`太棒了！练习了 ${practicedMinutes} 分钟 🔥`);
    }
  }
  
  document.getElementById('timerModal').classList.remove('active');
  loadAllData();
}

function stopPracticeTimer() {
  if (practiceTimer) {
    clearInterval(practiceTimer);
    practiceTimer = null;
  }
  document.getElementById('timerModal').classList.remove('active');
}

function showReminderSettings() {
  document.getElementById('reminderModal').classList.add('active');
}

function closeReminderModal() {
  document.getElementById('reminderModal').classList.remove('active');
}

async function saveReminder() {
  const enabled = document.getElementById('reminderEnabled').checked;
  const time = document.getElementById('reminderTime').value;
  
  const result = await postAPI('/practice/reminder', {
    studentId: CURRENT_STUDENT_ID,
    time,
    enabled
  });
  
  if (result.success) {
    alert('提醒设置已保存');
    closeReminderModal();
  }
}

function addTrack() {
  alert('功能开发中...');
}

function goBack() {
  window.location.href = '../student/index.html';
}
