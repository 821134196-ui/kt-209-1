const { practiceRecords, students } = require('../../data/mockData');
const { v4: uuidv4 } = require('uuid');

const getPracticeRecords = (req, res) => {
  const { studentId, startDate, endDate } = req.query;
  let filtered = [...practiceRecords];
  
  if (studentId) {
    filtered = filtered.filter(r => r.studentId === studentId);
  }
  if (startDate) {
    filtered = filtered.filter(r => r.date >= startDate);
  }
  if (endDate) {
    filtered = filtered.filter(r => r.date <= endDate);
  }
  
  filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
  
  res.json({ success: true, data: filtered });
};

const getPracticeRecordByDate = (req, res) => {
  const { date } = req.params;
  const { studentId } = req.query;
  
  const record = practiceRecords.find(r => r.date === date && r.studentId === studentId);
  
  if (!record) {
    return res.json({ 
      success: true, 
      data: { 
        date, 
        practiceMinutes: 0, 
        completed: false,
        tracks: [],
        notes: ''
      } 
    });
  }
  
  res.json({ success: true, data: record });
};

const getStudentStats = (req, res) => {
  const { studentId } = req.params;
  const { period = 'week' } = req.query;
  
  const studentRecords = practiceRecords.filter(r => r.studentId === studentId);
  const student = students.find(s => s.id === studentId);
  
  const today = new Date('2026-06-11');
  
  let startDate;
  if (period === 'week') {
    startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 6);
  } else if (period === 'month') {
    startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 29);
  } else {
    startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 6);
  }
  
  const startDateStr = startDate.toISOString().split('T')[0];
  const periodRecords = studentRecords.filter(r => r.date >= startDateStr);
  
  const totalMinutes = periodRecords.reduce((sum, r) => sum + r.practiceMinutes, 0);
  const activeDays = periodRecords.filter(r => r.practiceMinutes > 0).length;
  const averageMinutes = activeDays > 0 ? Math.round(totalMinutes / activeDays) : 0;
  
  const streakInfo = calculateStreak(studentRecords, today);
  
  res.json({
    success: true,
    data: {
      studentId,
      studentName: student?.name,
      period,
      totalMinutes,
      totalHours: Math.round(totalMinutes / 60 * 10) / 10,
      activeDays,
      averageMinutes,
      currentStreak: streakInfo.currentStreak,
      longestStreak: streakInfo.longestStreak,
      totalPracticeHours: student?.totalPracticeHours || 0
    }
  });
};

const getStreakInfo = (req, res) => {
  const { studentId } = req.params;
  
  const studentRecords = practiceRecords.filter(r => r.studentId === studentId);
  const today = new Date('2026-06-11');
  
  const streakInfo = calculateStreak(studentRecords, today);
  
  res.json({
    success: true,
    data: {
      currentStreak: streakInfo.currentStreak,
      longestStreak: streakInfo.longestStreak,
      lastPracticeDate: streakInfo.lastPracticeDate,
      streakBroken: streakInfo.streakBroken,
      todayCompleted: streakInfo.todayCompleted,
      nextMilestone: streakInfo.nextMilestone
    }
  });
};

const calculateStreak = (records, today) => {
  const sortedRecords = [...records]
    .filter(r => r.practiceMinutes > 0)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  
  if (sortedRecords.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastPracticeDate: null,
      streakBroken: true,
      todayCompleted: false,
      nextMilestone: { days: 7, reached: false }
    };
  }
  
  const todayStr = today.toISOString().split('T')[0];
  const todayRecord = records.find(r => r.date === todayStr);
  const todayCompleted = todayRecord && todayRecord.practiceMinutes > 0;
  
  let currentStreak = 0;
  let checkDate = new Date(today);
  
  if (!todayCompleted) {
    checkDate.setDate(checkDate.getDate() - 1);
  }
  
  while (true) {
    const dateStr = checkDate.toISOString().split('T')[0];
    const record = records.find(r => r.date === dateStr);
    
    if (record && record.practiceMinutes > 0) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }
  
  let longestStreak = 0;
  let tempStreak = 0;
  const allDates = records
    .filter(r => r.practiceMinutes > 0)
    .map(r => r.date)
    .sort();
  
  if (allDates.length > 0) {
    tempStreak = 1;
    longestStreak = 1;
    
    for (let i = 1; i < allDates.length; i++) {
      const prev = new Date(allDates[i - 1]);
      const curr = new Date(allDates[i]);
      const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        tempStreak = 1;
      }
    }
  }
  
  const milestones = [7, 14, 21, 30, 60, 100];
  let nextMilestone = milestones.find(m => m > currentStreak) || 100;
  
  return {
    currentStreak,
    longestStreak,
    lastPracticeDate: sortedRecords[0]?.date || null,
    streakBroken: currentStreak === 0,
    todayCompleted,
    nextMilestone: {
      days: nextMilestone,
      reached: currentStreak >= nextMilestone,
      remaining: nextMilestone - currentStreak
    }
  };
};

const getMonthlyData = (req, res) => {
  const { studentId } = req.params;
  const { year, month } = req.query;
  
  const today = new Date('2026-06-11');
  const targetYear = year ? parseInt(year) : today.getFullYear();
  const targetMonth = month ? parseInt(month) : today.getMonth();
  
  const daysInMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
  const monthRecords = [];
  
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(targetYear, targetMonth, day);
    const dateStr = date.toISOString().split('T')[0];
    const record = practiceRecords.find(r => r.date === dateStr && r.studentId === studentId);
    
    monthRecords.push({
      date: dateStr,
      day,
      weekday: date.getDay(),
      practiceMinutes: record?.practiceMinutes || 0,
      completed: record?.practiceMinutes > 0 || false
    });
  }
  
  const totalMinutes = monthRecords.reduce((sum, d) => sum + d.practiceMinutes, 0);
  const activeDays = monthRecords.filter(d => d.completed).length;
  
  res.json({
    success: true,
    data: {
      year: targetYear,
      month: targetMonth,
      daysInMonth,
      totalMinutes,
      activeDays,
      records: monthRecords
    }
  });
};

const getTrackProgress = (req, res) => {
  const { studentId } = req.params;
  
  const studentRecords = practiceRecords.filter(r => r.studentId === studentId);
  
  const trackStats = {};
  
  studentRecords.forEach(record => {
    if (record.tracks) {
      record.tracks.forEach(track => {
        if (!trackStats[track.name]) {
          trackStats[track.name] = { name: track.name, totalMinutes: 0, days: 0 };
        }
        trackStats[track.name].totalMinutes += track.minutes;
        if (track.minutes > 0) {
          trackStats[track.name].days++;
        }
      });
    }
  });
  
  const tracks = Object.values(trackStats).sort((a, b) => b.totalMinutes - a.totalMinutes);
  
  res.json({
    success: true,
    data: tracks
  });
};

const addPracticeRecord = (req, res) => {
  const { studentId, date, practiceMinutes, tracks, notes } = req.body;
  
  if (!studentId || !date || practiceMinutes === undefined) {
    return res.status(400).json({ success: false, message: '参数不完整' });
  }
  
  const existingIndex = practiceRecords.findIndex(r => r.date === date && r.studentId === studentId);
  
  const recordData = {
    id: `pr-${date}-${studentId}`,
    studentId,
    date,
    practiceMinutes: parseInt(practiceMinutes),
    tracks: tracks || [],
    notes: notes || '',
    completed: parseInt(practiceMinutes) > 0
  };
  
  if (existingIndex >= 0) {
    practiceRecords[existingIndex] = recordData;
  } else {
    practiceRecords.push(recordData);
  }
  
  const updatedRecords = practiceRecords.filter(r => r.studentId === studentId);
  const streakInfo = calculateStreak(updatedRecords, new Date(date));
  
  res.json({
    success: true,
    message: practiceMinutes > 0 ? '打卡成功！' : '记录已更新',
    data: {
      record: recordData,
      streakInfo
    }
  });
};

const setReminder = (req, res) => {
  const { studentId, time, enabled, days } = req.body;
  
  res.json({
    success: true,
    message: enabled ? '提醒已开启' : '提醒已关闭',
    data: {
      studentId,
      time: time || '19:00',
      enabled: enabled !== undefined ? enabled : true,
      days: days || [1, 2, 3, 4, 5, 6, 0]
    }
  });
};

module.exports = {
  getPracticeRecords,
  getPracticeRecordByDate,
  getStudentStats,
  getStreakInfo,
  getMonthlyData,
  getTrackProgress,
  addPracticeRecord,
  setReminder
};
