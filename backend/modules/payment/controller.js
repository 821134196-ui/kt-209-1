const { orders, coursePackages, lessons } = require('../../data/mockData');
const { v4: uuidv4 } = require('uuid');

const getOrders = (req, res) => {
  const { studentId, status } = req.query;
  let filtered = [...orders];
  
  if (studentId) {
    filtered = filtered.filter(o => o.studentId === studentId);
  }
  if (status) {
    filtered = filtered.filter(o => o.status === status);
  }
  
  filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  res.json({ success: true, data: filtered });
};

const getOrderById = (req, res) => {
  const { id } = req.params;
  const order = orders.find(o => o.id === id);
  
  if (!order) {
    return res.status(404).json({ success: false, message: '订单不存在' });
  }
  
  res.json({ success: true, data: order });
};

const createOrder = (req, res) => {
  const { studentId, coursePackageId } = req.body;
  
  if (!studentId || !coursePackageId) {
    return res.status(400).json({ success: false, message: '参数不完整' });
  }
  
  const coursePkg = coursePackages.find(p => p.id === coursePackageId);
  
  if (!coursePkg) {
    return res.status(404).json({ success: false, message: '课程包不存在' });
  }
  
  const newOrder = {
    id: uuidv4(),
    studentId,
    coursePackageId,
    courseName: coursePkg.name,
    amount: coursePkg.price,
    status: 'pending',
    createdAt: new Date().toISOString(),
    paidAt: null
  };
  
  orders.unshift(newOrder);
  
  res.json({
    success: true,
    message: '订单创建成功',
    data: {
      order: newOrder,
      paymentMethods: [
        { id: 'wechat', name: '微信支付', icon: '💚' },
        { id: 'alipay', name: '支付宝', icon: '💙' },
        { id: 'sandbox', name: '沙箱支付(测试)', icon: '🧪' }
      ]
    }
  });
};

const payOrder = (req, res) => {
  const { id } = req.params;
  const { paymentMethod } = req.body;
  
  const order = orders.find(o => o.id === id);
  
  if (!order) {
    return res.status(404).json({ success: false, message: '订单不存在' });
  }
  
  if (order.status === 'paid') {
    return res.status(400).json({ success: false, message: '订单已支付' });
  }
  
  order.status = 'paid';
  order.paidAt = new Date().toISOString();
  order.paymentMethod = paymentMethod || 'sandbox';
  
  res.json({
    success: true,
    message: '支付成功！',
    data: {
      order,
      transactionId: uuidv4()
    }
  });
};

const getRenewalReminders = (req, res) => {
  const { studentId } = req.params;
  
  const studentLessons = lessons.filter(l => l.studentId === studentId);
  const completedLessons = studentLessons.filter(l => l.status === 'completed').length;
  const totalLessons = studentLessons.length;
  const remainingLessons = totalLessons - completedLessons;
  
  const reminders = [];
  
  if (remainingLessons <= 3) {
    const studentInstrument = studentLessons[0]?.coursePackageId ? 
      coursePackages.find(p => p.id === studentLessons[0].coursePackageId)?.instrument : 'piano';
    
    const recommendedPackages = coursePackages.filter(p => p.instrument === studentInstrument);
    
    reminders.push({
      id: 'renew-1',
      type: 'low_lessons',
      title: '课时不足提醒',
      message: `您的课时还剩 ${remainingLessons} 节，建议及时续费`,
      priority: remainingLessons <= 1 ? 'high' : 'medium',
      recommendedPackages
    });
  }
  
  res.json({
    success: true,
    data: {
      remainingLessons,
      totalLessons,
      reminders
    }
  });
};

module.exports = {
  createOrder,
  getOrderById,
  getOrders,
  payOrder,
  getRenewalReminders
};
