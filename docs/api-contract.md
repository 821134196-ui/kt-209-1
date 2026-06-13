# 乐器教学与练琴打卡 - API 契约文档

## 目录

1. [通用约定](#通用约定)
2. [练琴打卡连续计算说明](#练琴打卡连续计算说明)
3. [作业提交状态机说明](#作业提交状态机说明)
4. [课程模块 API](#课程模块-api)
5. [排课模块 API](#排课模块-api)
6. [作业模块 API](#作业模块-api)
7. [练琴记录模块 API](#练琴记录模块-api)
8. [乐谱模块 API](#乐谱模块-api)
9. [社群模块 API](#社群模块-api)
10. [支付模块 API](#支付模块-api)
11. [用户模块 API](#用户模块-api)

---

## 通用约定

### 基础信息
- **Base URL**: `http://localhost:3000/api`
- **数据格式**: JSON
- **字符编码**: UTF-8

### 统一响应格式

```json
{
  "success": true,
  "message": "操作成功",
  "data": {}
}
```

### 错误响应格式

```json
{
  "success": false,
  "message": "错误描述信息"
}
```

### 状态码
- `200` - 请求成功
- `400` - 请求参数错误
- `404` - 资源不存在
- `500` - 服务器内部错误

---

## 练琴打卡连续计算说明

### 核心算法

#### 1. 当日状态判定
- **已打卡**: 当日 `practiceMinutes > 0`
- **未打卡**: 当日 `practiceMinutes = 0` 或无记录

#### 2. 当前连续天数 (currentStreak)
- 从今日向前遍历
- 若今日已打卡: 今日计入，继续向前
- 若今日未打卡: 从昨日开始计算
- 遇到无打卡记录的日期则中断

```
示例：
日期:   周一  周二  周三  周四  周五  周六  周日(今天)
打卡:    ✅    ✅    ❌    ✅    ✅    ✅     ✅

计算:
- 今天(周日)已打卡 → 计数1
- 周六已打卡 → 计数2
- 周五已打卡 → 计数3
- 周四已打卡 → 计数4
- 周三未打卡 → 中断

结果: currentStreak = 4
```

#### 3. 历史最长连续天数 (longestStreak)
- 遍历所有打卡记录
- 统计所有连续区间的长度
- 取最大值

#### 4. 下一个里程碑 (nextMilestone)
- 里程碑序列: 7天, 14天, 21天, 30天, 60天, 100天
- 返回距离当前连续天数最近的下一个里程碑

### 示例数据

```json
{
  "currentStreak": 7,
  "longestStreak": 15,
  "lastPracticeDate": "2026-06-11",
  "streakBroken": false,
  "todayCompleted": true,
  "nextMilestone": {
    "days": 14,
    "reached": false,
    "remaining": 7
  }
}
```

---

## 作业提交状态机说明

### 状态定义

| 状态 | 标识 | 说明 | 颜色 |
|------|------|------|------|
| 待提交 | `pending` | 作业已布置，学生尚未提交 | 橙色 |
| 已提交 | `submitted` | 学生已提交作业，等待老师批改 | 蓝色 |
| 已批改 | `graded` | 老师已批改并给出反馈 | 绿色 |
| 已重交 | `resubmitted` | 学生根据反馈重新提交 | 紫色 |
| 已逾期 | `expired` | 超过截止日期未提交 | 红色 |

### 状态转移图

```
        学生提交          老师批改
  ┌───────────────► ┌───────────────►
  │                 │                 │
待提交           已提交           已批改
  │                 │                 │
  │  超过截止日期    │  老师退回重做    │  学生重新提交
  └───────────────► └───────────────► └───────────────►
        已逾期          待提交           已重交
                                            │
                                            │  老师批改
                                            └───────────────►
                                                  已批改
```

### 状态转移规则

| 当前状态 | 目标状态 | 触发动作 | 执行者 |
|----------|----------|----------|--------|
| pending | submitted | 提交作业 | 学生 |
| pending | expired | 超过截止日期 | 系统 |
| submitted | graded | 批改完成 | 老师 |
| submitted | pending | 退回重做 | 老师 |
| graded | resubmitted | 重新提交 | 学生 |
| resubmitted | graded | 再次批改 | 老师 |
| expired | - | 终态，不可转移 | - |

---

## 课程模块 API

### 1. 获取乐器列表

**GET** `/courses/instruments`

**响应**:
```json
{
  "success": true,
  "data": [
    { "id": "piano", "name": "钢琴", "icon": "🎹", "description": "键盘乐器之王" }
  ]
}
```

### 2. 获取难度等级

**GET** `/courses/difficulty-levels`

**响应**:
```json
{
  "success": true,
  "data": [
    { "id": "beginner", "name": "入门级", "color": "#10b981", "description": "零基础或初学" }
  ]
}
```

### 3. 获取课程包列表

**GET** `/courses/packages`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| instrument | string | 否 | 乐器ID筛选 |
| level | string | 否 | 难度等级筛选 |

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "id": "cp1",
      "instrument": "piano",
      "name": "钢琴入门10课时",
      "level": "beginner",
      "lessonsCount": 10,
      "durationPerLesson": 45,
      "price": 1800,
      "originalPrice": 2000,
      "description": "适合零基础学员",
      "includes": ["10节一对一课程", "课后作业辅导"]
    }
  ]
}
```

### 4. 获取课程包详情

**GET** `/courses/packages/:id`

**响应**: 同上（单条数据）

### 5. 获取老师列表

**GET** `/courses/teachers`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| instrument | string | 否 | 乐器筛选 |

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "id": "t1",
      "name": "王老师",
      "avatar": "👨‍🏫",
      "instrument": "piano",
      "title": "高级钢琴教师",
      "yearsOfExperience": 10,
      "rating": 4.9,
      "reviewCount": 128,
      "pricePerHour": 200,
      "bio": "中央音乐学院钢琴系硕士...",
      "specialties": ["古典钢琴", "流行钢琴"],
      "certificates": ["教师资格证"],
      "tracks": ["致爱丽丝", "月光奏鸣曲"]
    }
  ]
}
```

### 6. 搜索老师

**GET** `/courses/teachers/search`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| keyword | string | 否 | 关键词搜索 |
| instrument | string | 否 | 乐器筛选 |
| minRating | number | 否 | 最低评分 |
| maxPrice | number | 否 | 最高时薪 |

### 7. 预约试听

**POST** `/courses/trial`

**请求体**:
```json
{
  "studentId": "s1",
  "teacherId": "t1",
  "date": "2026-06-15",
  "time": "14:00",
  "instrument": "piano"
}
```

---

## 排课模块 API

### 1. 获取课时列表

**GET** `/schedule/lessons`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| studentId | string | 否 | 学生ID |
| teacherId | string | 否 | 老师ID |
| status | string | 否 | 状态 (scheduled/completed/cancelled) |
| date | string | 否 | 日期 |

### 2. 获取课时详情

**GET** `/schedule/lessons/:id`

### 3. 获取老师日程

**GET** `/schedule/teacher/:teacherId`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| startDate | string | 否 | 开始日期 |
| endDate | string | 否 | 结束日期 |

### 4. 获取学生日程

**GET** `/schedule/student/:studentId`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| startDate | string | 否 | 开始日期 |
| endDate | string | 否 | 结束日期 |
| status | string | 否 | 状态筛选 |

### 5. 获取老师可选时间段

**GET** `/schedule/available/:teacherId`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| date | string | 是 | 查询日期 |

**响应**:
```json
{
  "success": true,
  "data": {
    "date": "2026-06-15",
    "availableSlots": ["09:00", "10:00", "14:00"],
    "bookedSlots": ["11:00", "15:00"]
  }
}
```

### 6. 预约课时

**POST** `/schedule/book`

**请求体**:
```json
{
  "studentId": "s1",
  "teacherId": "t1",
  "coursePackageId": "cp1",
  "date": "2026-06-15",
  "time": "14:00",
  "duration": 45
}
```

### 7. 取消课时

**POST** `/schedule/cancel/:id`

### 8. 完成课时

**POST** `/schedule/complete/:id`

**请求体**:
```json
{
  "notes": "本节课学习内容..."
}
```

---

## 作业模块 API

### 1. 获取作业状态流程图

**GET** `/homework/status-flow`

**响应**: 见[作业提交状态机说明](#作业提交状态机说明)

### 2. 获取作业列表

**GET** `/homework`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| studentId | string | 否 | 学生ID |
| teacherId | string | 否 | 老师ID |
| status | string | 否 | 状态筛选 |

### 3. 获取作业详情

**GET** `/homework/:id`

### 4. 获取学生作业列表

**GET** `/homework/student/:studentId`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 否 | 状态筛选 |

### 5. 获取老师作业列表

**GET** `/homework/teacher/:teacherId`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 否 | 状态筛选 |

### 6. 布置作业

**POST** `/homework/create`

**请求体**:
```json
{
  "lessonId": "l1",
  "teacherId": "t1",
  "studentId": "s1",
  "title": "第一周课后练习",
  "description": "复习C大调音阶，练习哈农第一条",
  "tracks": [
    { "name": "C大调音阶", "tempo": 60, "practiceMinutes": 15 }
  ],
  "deadline": "2026-06-15"
}
```

### 7. 提交作业

**POST** `/homework/submit/:id`

**请求体**:
```json
{
  "recordingUrl": null,
  "videoUrl": null,
  "practiceMinutes": 180,
  "notes": "已经练习了3天"
}
```

### 8. 批改作业

**POST** `/homework/grade/:id`

**请求体**:
```json
{
  "rating": 5,
  "comment": "练习非常认真，继续保持！",
  "returnToStudent": false
}
```

- `returnToStudent: true` - 退回重做，状态变回 pending
- `returnToStudent: false` - 完成批改，状态变为 graded

---

## 练琴记录模块 API

### 1. 获取练琴记录列表

**GET** `/practice/records`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| studentId | string | 是 | 学生ID |
| startDate | string | 否 | 开始日期 |
| endDate | string | 否 | 结束日期 |

### 2. 获取单日练琴记录

**GET** `/practice/records/:date`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| studentId | string | 是 | 学生ID |

### 3. 获取学生练琴统计

**GET** `/practice/stats/:studentId`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| period | string | 否 | 统计周期 (week/month)，默认week |

**响应**:
```json
{
  "success": true,
  "data": {
    "studentId": "s1",
    "period": "week",
    "totalMinutes": 320,
    "totalHours": 5.3,
    "activeDays": 6,
    "averageMinutes": 53,
    "currentStreak": 7,
    "longestStreak": 15,
    "totalPracticeHours": 120
  }
}
```

### 4. 获取连续打卡信息

**GET** `/practice/streak/:studentId`

**响应**: 见[练琴打卡连续计算说明](#练琴打卡连续计算说明)

### 5. 获取月度数据

**GET** `/practice/monthly/:studentId`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| year | number | 否 | 年份 |
| month | number | 否 | 月份 (0-11) |

### 6. 获取曲目练习进度

**GET** `/practice/tracks/:studentId`

**响应**:
```json
{
  "success": true,
  "data": [
    { "name": "哈农", "totalMinutes": 120, "days": 10 },
    { "name": "练习曲", "totalMinutes": 80, "days": 7 }
  ]
}
```

### 7. 打卡 / 添加练琴记录

**POST** `/practice/checkin`

**请求体**:
```json
{
  "studentId": "s1",
  "date": "2026-06-11",
  "practiceMinutes": 60,
  "tracks": [
    { "name": "哈农", "minutes": 20 },
    { "name": "音阶练习", "minutes": 40 }
  ],
  "notes": "今天练琴状态不错"
}
```

### 8. 设置练琴提醒

**POST** `/practice/reminder`

**请求体**:
```json
{
  "studentId": "s1",
  "time": "19:00",
  "enabled": true,
  "days": [1, 2, 3, 4, 5, 6, 0]
}
```

---

## 乐谱模块 API

### 1. 获取乐谱列表

**GET** `/sheets`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| instrument | string | 否 | 乐器筛选 |
| level | string | 否 | 难度筛选 |
| search | string | 否 | 搜索关键词 |
| uploaderId | string | 否 | 上传者ID |

### 2. 获取乐谱详情

**GET** `/sheets/:id`

### 3. 上传乐谱

**POST** `/sheets/upload`

**请求体**:
```json
{
  "title": "小步舞曲",
  "composer": "巴赫",
  "instrument": "piano",
  "level": "elementary",
  "difficulty": 2,
  "pages": 2,
  "uploaderId": "t1",
  "uploaderName": "王老师",
  "shared": true
}
```

### 4. 删除乐谱

**DELETE** `/sheets/:id`

### 5. 点赞乐谱

**POST** `/sheets/like/:id`

**请求体**:
```json
{
  "liked": true
}
```

### 6. 播放示范音频

**GET** `/sheets/:id/demo`

---

## 社群模块 API

### 1. 获取动态列表

**GET** `/community/posts`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| userId | string | 否 | 用户ID |
| type | string | 否 | 类型 (practice) |
| page | number | 否 | 页码，默认1 |
| limit | number | 否 | 每页数量，默认20 |

### 2. 发布动态

**POST** `/community/posts`

**请求体**:
```json
{
  "authorId": "s1",
  "authorName": "小明",
  "authorAvatar": "👦",
  "content": "今天练琴很开心！",
  "practiceMinutes": 45
}
```

### 3. 点赞动态

**POST** `/community/posts/like/:id`

**请求体**:
```json
{
  "userId": "s2"
}
```

### 4. 评论动态

**POST** `/community/posts/comment/:id`

**请求体**:
```json
{
  "authorId": "t1",
  "authorName": "王老师",
  "content": "继续加油！"
}
```

### 5. 获取挑战列表

**GET** `/community/challenges`

### 6. 获取挑战详情

**GET** `/community/challenges/:id`

### 7. 加入挑战

**POST** `/community/challenges/join/:id`

**请求体**:
```json
{
  "studentId": "s1"
}
```

---

## 支付模块 API

### 1. 获取订单列表

**GET** `/payment/orders`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| studentId | string | 否 | 学生ID |
| status | string | 否 | 状态 (pending/paid) |

### 2. 获取订单详情

**GET** `/payment/orders/:id`

### 3. 创建订单

**POST** `/payment/orders`

**请求体**:
```json
{
  "studentId": "s1",
  "coursePackageId": "cp1"
}
```

### 4. 支付订单（沙箱）

**POST** `/payment/pay/:id`

**请求体**:
```json
{
  "paymentMethod": "sandbox"
}
```

### 5. 获取续课提醒

**GET** `/payment/renewal-reminders/:studentId`

**响应**:
```json
{
  "success": true,
  "data": {
    "remainingLessons": 3,
    "totalLessons": 10,
    "reminders": [
      {
        "id": "renew-1",
        "type": "low_lessons",
        "title": "课时不足提醒",
        "message": "您的课时还剩 3 节，建议及时续费",
        "priority": "medium",
        "recommendedPackages": []
      }
    ]
  }
}
```

---

## 用户模块 API

### 1. 获取学生列表

**GET** `/users/students`

### 2. 获取老师列表

**GET** `/users/teachers`

### 3. 获取用户信息

**GET** `/users/:id`

### 4. 获取学生档案

**GET** `/users/student/:id/profile`

### 5. 获取教师档案

**GET** `/users/teacher/:id/profile`

### 6. 登录

**POST** `/users/login`

**请求体**:
```json
{
  "id": "s1",
  "role": "student"
}
```

---

## 多模块目录组织

```
music-practice-app/
├── package.json
├── backend/
│   ├── server.js              # 主服务器入口
│   ├── data/
│   │   └── mockData.js        # 模拟数据
│   └── modules/
│       ├── user/              # 用户模块
│       │   ├── routes.js
│       │   └── controller.js
│       ├── course/            # 课程模块
│       │   ├── routes.js
│       │   └── controller.js
│       ├── schedule/          # 排课模块
│       │   ├── routes.js
│       │   └── controller.js
│       ├── homework/          # 作业模块
│       │   ├── routes.js
│       │   └── controller.js
│       ├── practice/          # 练琴记录模块
│       │   ├── routes.js
│       │   └── controller.js
│       ├── sheet/             # 乐谱模块
│       │   ├── routes.js
│       │   └── controller.js
│       ├── community/         # 社群模块
│       │   ├── routes.js
│       │   └── controller.js
│       └── payment/           # 支付模块
│           ├── routes.js
│           └── controller.js
├── frontend/
│   ├── student/               # 学生端
│   │   ├── index.html
│   │   ├── style.css
│   │   └── app.js
│   ├── teacher/               # 教师端
│   │   ├── index.html
│   │   ├── style.css
│   │   └── app.js
│   └── practice/              # 练琴打卡端
│       ├── index.html
│       ├── style.css
│       └── app.js
└── docs/
    └── api-contract.md        # API 契约文档（本文件）
```

### 模块职责说明

| 模块 | 职责 | 核心数据 |
|------|------|----------|
| user | 用户管理、登录、档案 | students, teachers |
| course | 乐器分类、课程包、老师档案、试听预约 | instruments, coursePackages, teachers |
| schedule | 课时管理、排课日历、师生匹配 | lessons |
| homework | 作业布置、提交、批改、状态机 | homeworks |
| practice | 练琴打卡、连续计算、统计、曲目进度 | practiceRecords |
| sheet | 乐谱上传、分享、播放示范 | sheets |
| community | 动态、点赞评论、挑战 | communityPosts, challenges |
| payment | 订单、支付（沙箱）、续课提醒 | orders |
