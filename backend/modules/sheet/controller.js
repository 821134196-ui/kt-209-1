const { sheets } = require('../../data/mockData');
const { v4: uuidv4 } = require('uuid');

const getSheets = (req, res) => {
  const { instrument, level, search, uploaderId } = req.query;
  let filtered = [...sheets];
  
  if (instrument) {
    filtered = filtered.filter(s => s.instrument === instrument);
  }
  if (level) {
    filtered = filtered.filter(s => s.level === level);
  }
  if (search) {
    const kw = search.toLowerCase();
    filtered = filtered.filter(s => 
      s.title.toLowerCase().includes(kw) || 
      s.composer.toLowerCase().includes(kw)
    );
  }
  if (uploaderId) {
    filtered = filtered.filter(s => s.uploaderId === uploaderId);
  }
  
  res.json({ success: true, data: filtered });
};

const getSheetById = (req, res) => {
  const { id } = req.params;
  const sheet = sheets.find(s => s.id === id);
  
  if (!sheet) {
    return res.status(404).json({ success: false, message: '乐谱不存在' });
  }
  
  res.json({ success: true, data: sheet });
};

const uploadSheet = (req, res) => {
  const { title, composer, instrument, level, difficulty, pages, uploaderId, uploaderName, shared } = req.body;
  
  if (!title || !instrument || !uploaderId) {
    return res.status(400).json({ success: false, message: '参数不完整' });
  }
  
  const newSheet = {
    id: uuidv4(),
    title,
    composer: composer || '未知',
    instrument,
    level: level || 'beginner',
    difficulty: difficulty || 1,
    pages: pages || 1,
    uploaderId,
    uploaderName: uploaderName || '匿名',
    uploadedAt: new Date().toISOString().split('T')[0],
    audioDemo: false,
    likes: 0,
    shared: shared !== undefined ? shared : true
  };
  
  sheets.unshift(newSheet);
  
  res.json({
    success: true,
    message: '乐谱上传成功',
    data: newSheet
  });
};

const deleteSheet = (req, res) => {
  const { id } = req.params;
  const index = sheets.findIndex(s => s.id === id);
  
  if (index === -1) {
    return res.status(404).json({ success: false, message: '乐谱不存在' });
  }
  
  sheets.splice(index, 1);
  
  res.json({ success: true, message: '乐谱已删除' });
};

const likeSheet = (req, res) => {
  const { id } = req.params;
  const { liked } = req.body;
  
  const sheet = sheets.find(s => s.id === id);
  
  if (!sheet) {
    return res.status(404).json({ success: false, message: '乐谱不存在' });
  }
  
  if (liked) {
    sheet.likes++;
  } else {
    sheet.likes = Math.max(0, sheet.likes - 1);
  }
  
  res.json({
    success: true,
    data: { id, likes: sheet.likes }
  });
};

const playDemo = (req, res) => {
  const { id } = req.params;
  const sheet = sheets.find(s => s.id === id);
  
  if (!sheet) {
    return res.status(404).json({ success: false, message: '乐谱不存在' });
  }
  
  if (!sheet.audioDemo) {
    return res.status(404).json({ success: false, message: '暂无示范音频' });
  }
  
  res.json({
    success: true,
    data: {
      sheetId: id,
      title: sheet.title,
      hasDemo: true,
      duration: '2:30',
      format: 'mp3'
    }
  });
};

module.exports = {
  getSheets,
  getSheetById,
  uploadSheet,
  deleteSheet,
  likeSheet,
  playDemo
};
