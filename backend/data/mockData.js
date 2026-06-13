const { v4: uuidv4 } = require('uuid');

const instruments = [
  { id: 'piano', name: '钢琴', icon: '🎹', description: '键盘乐器之王，音域宽广' },
  { id: 'guitar', name: '吉他', icon: '🎸', description: '弹拨乐器，流行音乐主流' },
  { id: 'violin', name: '小提琴', icon: '🎻', description: '弓弦乐器皇后，音色优美' },
  { id: 'drum', name: '架子鼓', icon: '🥁', description: '打击乐器，节奏核心' },
  { id: 'flute', name: '长笛', icon: '🪈', description: '木管乐器，清澈悠扬' }
];

const difficultyLevels = [
  { id: 'beginner', name: '入门级', color: '#10b981', description: '零基础或初学' },
  { id: 'elementary', name: '初级', color: '#3b82f6', description: '掌握基本演奏技巧' },
  { id: 'intermediate', name: '中级', color: '#f59e0b', description: '能够演奏中等难度曲目' },
  { id: 'advanced', name: '高级', color: '#ef4444', description: '演奏高难度曲目' }
];

const teachers = [
  {
    id: 't1',
    name: '王老师',
    avatar: '👨‍🏫',
    instrument: 'piano',
    title: '高级钢琴教师',
    yearsOfExperience: 10,
    rating: 4.9,
    reviewCount: 128,
    pricePerHour: 200,
    bio: '中央音乐学院钢琴系硕士，曾获全国钢琴比赛金奖，教学耐心细致。',
    specialties: ['古典钢琴', '流行钢琴', '考级辅导'],
    certificates: ['中央音乐学院教师资格证', 'ABRSM认证教师'],
    tracks: ['致爱丽丝', '月光奏鸣曲', '克罗地亚狂想曲']
  },
  {
    id: 't2',
    name: '李老师',
    avatar: '👩‍🏫',
    instrument: 'guitar',
    title: '吉他讲师',
    yearsOfExperience: 6,
    rating: 4.8,
    reviewCount: 86,
    pricePerHour: 150,
    bio: '音乐学院吉他专业，擅长民谣吉他和指弹风格，教学风格活泼。',
    specialties: ['民谣吉他', '指弹吉他', '弹唱'],
    certificates: ['音乐学院吉他专业学位'],
    tracks: ['成都', '晴天', '风之诗']
  },
  {
    id: 't3',
    name: '张老师',
    avatar: '👨‍🎨',
    instrument: 'violin',
    title: '小提琴演奏家',
    yearsOfExperience: 15,
    rating: 5.0,
    reviewCount: 203,
    pricePerHour: 280,
    bio: '国家一级演奏员，交响乐团首席小提琴，教学经验丰富。',
    specialties: ['古典小提琴', '小提琴考级', '乐团排练'],
    certificates: ['国家一级演奏员证书'],
    tracks: ['查尔达什舞曲', '天空之城', '沉思']
  }
];

const students = [
  {
    id: 's1',
    name: '小明',
    avatar: '👦',
    instrument: 'piano',
    level: 'elementary',
    totalPracticeHours: 120,
    currentStreak: 7,
    longestStreak: 15
  },
  {
    id: 's2',
    name: '小红',
    avatar: '👧',
    instrument: 'guitar',
    level: 'beginner',
    totalPracticeHours: 45,
    currentStreak: 3,
    longestStreak: 5
  }
];

const coursePackages = [
  {
    id: 'cp1',
    instrument: 'piano',
    name: '钢琴入门10课时',
    level: 'beginner',
    lessonsCount: 10,
    durationPerLesson: 45,
    price: 1800,
    originalPrice: 2000,
    description: '适合零基础学员，掌握基本手型和简单曲目',
    includes: ['10节一对一课程', '课后作业辅导', '学习进度报告']
  },
  {
    id: 'cp2',
    instrument: 'piano',
    name: '钢琴进阶20课时',
    level: 'elementary',
    lessonsCount: 20,
    durationPerLesson: 60,
    price: 3800,
    originalPrice: 4000,
    description: '提升演奏技巧，学习更多曲目',
    includes: ['20节一对一课程', '课后作业辅导', '月度学习报告', '乐谱资源']
  },
  {
    id: 'cp3',
    instrument: 'guitar',
    name: '吉他弹唱入门',
    level: 'beginner',
    lessonsCount: 12,
    durationPerLesson: 45,
    price: 1500,
    originalPrice: 1800,
    description: '从零开始学会弹唱流行歌曲',
    includes: ['12节课程', '常用和弦教学', '5首热门弹唱曲目']
  }
];

const lessons = [
  {
    id: 'l1',
    studentId: 's1',
    teacherId: 't1',
    coursePackageId: 'cp1',
    date: '2026-06-10',
    time: '14:00',
    duration: 45,
    status: 'completed',
    notes: '今天学习了C大调音阶和简单的练习曲，学生表现很好。',
    homeworkId: 'h1'
  },
  {
    id: 'l2',
    studentId: 's1',
    teacherId: 't1',
    coursePackageId: 'cp1',
    date: '2026-06-13',
    time: '14:00',
    duration: 45,
    status: 'scheduled',
    notes: ''
  },
  {
    id: 'l3',
    studentId: 's2',
    teacherId: 't2',
    coursePackageId: 'cp3',
    date: '2026-06-12',
    time: '16:00',
    duration: 45,
    status: 'scheduled',
    notes: ''
  }
];

const homeworks = [
  {
    id: 'h1',
    lessonId: 'l1',
    teacherId: 't1',
    studentId: 's1',
    title: '第一周课后练习',
    description: '复习C大调音阶，练习哈农第一条',
    tracks: [
      { name: 'C大调音阶', tempo: 60, practiceMinutes: 15 },
      { name: '哈农第一条', tempo: 80, practiceMinutes: 20 }
    ],
    deadline: '2026-06-13',
    status: 'submitted',
    submittedAt: '2026-06-11T09:00:00',
    submission: {
      recordingUrl: null,
      videoUrl: null,
      practiceMinutes: 180,
      notes: '已经练习了3天，感觉手指更灵活了'
    },
    feedback: {
      rating: 5,
      comment: '练习非常认真，继续保持！注意第3小节的节奏。',
      createdAt: '2026-06-11T10:00:00'
    }
  },
  {
    id: 'h2',
    lessonId: 'l2',
    teacherId: 't1',
    studentId: 's1',
    title: '第二周课后练习',
    description: '继续巩固音阶，学习简单的练习曲',
    tracks: [
      { name: 'C大调音阶', tempo: 70, practiceMinutes: 10 },
      { name: '小步舞曲', tempo: 60, practiceMinutes: 25 }
    ],
    deadline: '2026-06-15',
    status: 'pending',
    submittedAt: null,
    submission: null,
    feedback: null
  }
];

const generatePracticeRecords = () => {
  const records = [];
  const today = new Date('2026-06-11');
  
  for (let i = 30; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const hasPractice = i > 3 ? (Math.random() > 0.2) : (i <= 7);
    const minutes = hasPractice ? (isWeekend ? Math.floor(Math.random() * 60) + 60 : Math.floor(Math.random() * 40) + 20) : 0;
    
    records.push({
      id: `pr-${dateStr}`,
      studentId: 's1',
      date: dateStr,
      practiceMinutes: minutes,
      tracks: [
        { name: '哈农', minutes: Math.floor(minutes * 0.3) },
        { name: '音阶练习', minutes: Math.floor(minutes * 0.3) },
        { name: '练习曲', minutes: Math.floor(minutes * 0.4) }
      ],
      notes: minutes > 0 ? '今天练琴状态不错' : '',
      completed: minutes > 0
    });
  }
  
  return records;
};

const practiceRecords = generatePracticeRecords();

const sheets = [
  {
    id: 'sh1',
    title: '小步舞曲',
    composer: '巴赫',
    instrument: 'piano',
    level: 'elementary',
    difficulty: 2,
    pages: 2,
    uploaderId: 't1',
    uploaderName: '王老师',
    uploadedAt: '2026-05-01',
    audioDemo: true,
    likes: 45,
    shared: true
  },
  {
    id: 'sh2',
    title: '致爱丽丝',
    composer: '贝多芬',
    instrument: 'piano',
    level: 'intermediate',
    difficulty: 3,
    pages: 3,
    uploaderId: 't1',
    uploaderName: '王老师',
    uploadedAt: '2026-04-15',
    audioDemo: true,
    likes: 128,
    shared: true
  },
  {
    id: 'sh3',
    title: '成都',
    composer: '赵雷',
    instrument: 'guitar',
    level: 'elementary',
    difficulty: 2,
    pages: 2,
    uploaderId: 't2',
    uploaderName: '李老师',
    uploadedAt: '2026-05-10',
    audioDemo: false,
    likes: 67,
    shared: true
  }
];

const communityPosts = [
  {
    id: 'post1',
    authorId: 's1',
    authorName: '小明',
    authorAvatar: '👦',
    content: '今天终于把哈农第一条弹熟练了！连续打卡第7天，继续加油！💪',
    likes: 12,
    likedBy: ['s2', 't1'],
    comments: [
      { id: 'c1', authorId: 't1', authorName: '王老师', content: '很棒！继续保持！', createdAt: '2026-06-11T08:00:00' }
    ],
    createdAt: '2026-06-11T07:30:00',
    practiceMinutes: 45
  },
  {
    id: 'post2',
    authorId: 's2',
    authorName: '小红',
    authorAvatar: '👧',
    content: '刚开始学吉他，手指好痛啊...但学会第一个和弦的时候好开心！🎸',
    likes: 8,
    likedBy: ['s1'],
    comments: [],
    createdAt: '2026-06-10T20:00:00',
    practiceMinutes: 30
  },
  {
    id: 'post3',
    authorId: 't1',
    authorName: '王老师',
    authorAvatar: '👨‍🏫',
    content: '分享一个练琴小技巧：慢练是王道！只有慢下来才能注意到每个音的细节。',
    likes: 56,
    likedBy: ['s1', 's2'],
    comments: [
      { id: 'c2', authorId: 's1', authorName: '小明', content: '学到了！', createdAt: '2026-06-09T15:00:00' }
    ],
    createdAt: '2026-06-09T10:00:00',
    practiceMinutes: 0
  }
];

const challenges = [
  {
    id: 'ch1',
    title: '暑期21天练琴挑战',
    description: '连续练琴21天，养成好习惯！完成挑战可获得专属勋章。',
    startDate: '2026-07-01',
    endDate: '2026-07-21',
    targetDays: 21,
    participants: 128,
    joined: true,
    currentDays: 0
  },
  {
    id: 'ch2',
    title: '每日30分钟打卡',
    description: '每天至少练琴30分钟，坚持一个月',
    startDate: '2026-06-01',
    endDate: '2026-06-30',
    targetDays: 30,
    participants: 256,
    joined: true,
    currentDays: 22
  }
];

const orders = [
  {
    id: 'ord1',
    studentId: 's1',
    coursePackageId: 'cp1',
    courseName: '钢琴入门10课时',
    amount: 1800,
    status: 'paid',
    createdAt: '2026-05-01T10:00:00',
    paidAt: '2026-05-01T10:05:00'
  }
];

module.exports = {
  instruments,
  difficultyLevels,
  teachers,
  students,
  coursePackages,
  lessons,
  homeworks,
  practiceRecords,
  sheets,
  communityPosts,
  challenges,
  orders
};
