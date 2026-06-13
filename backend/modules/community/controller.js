const { communityPosts, challenges } = require('../../data/mockData');
const { v4: uuidv4 } = require('uuid');

const getPosts = (req, res) => {
  const { userId, type, page = 1, limit = 20 } = req.query;
  
  let filtered = [...communityPosts];
  
  if (userId) {
    filtered = filtered.filter(p => p.authorId === userId);
  }
  if (type === 'practice') {
    filtered = filtered.filter(p => p.practiceMinutes > 0);
  }
  
  filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + parseInt(limit));
  
  res.json({
    success: true,
    data: {
      list: paginated,
      total: filtered.length,
      page: parseInt(page),
      limit: parseInt(limit),
      hasMore: start + parseInt(limit) < filtered.length
    }
  });
};

const createPost = (req, res) => {
  const { authorId, authorName, authorAvatar, content, practiceMinutes } = req.body;
  
  if (!authorId || !content) {
    return res.status(400).json({ success: false, message: '参数不完整' });
  }
  
  const newPost = {
    id: uuidv4(),
    authorId,
    authorName: authorName || '匿名用户',
    authorAvatar: authorAvatar || '👤',
    content,
    likes: 0,
    likedBy: [],
    comments: [],
    createdAt: new Date().toISOString(),
    practiceMinutes: practiceMinutes || 0
  };
  
  communityPosts.unshift(newPost);
  
  res.json({
    success: true,
    message: '发布成功',
    data: newPost
  });
};

const likePost = (req, res) => {
  const { id } = req.params;
  const { userId } = req.body;
  
  const post = communityPosts.find(p => p.id === id);
  
  if (!post) {
    return res.status(404).json({ success: false, message: '动态不存在' });
  }
  
  const likedIndex = post.likedBy.indexOf(userId);
  
  if (likedIndex === -1) {
    post.likedBy.push(userId);
    post.likes++;
  } else {
    post.likedBy.splice(likedIndex, 1);
    post.likes = Math.max(0, post.likes - 1);
  }
  
  res.json({
    success: true,
    data: {
      id: post.id,
      likes: post.likes,
      liked: likedIndex === -1
    }
  });
};

const addComment = (req, res) => {
  const { id } = req.params;
  const { authorId, authorName, content } = req.body;
  
  const post = communityPosts.find(p => p.id === id);
  
  if (!post) {
    return res.status(404).json({ success: false, message: '动态不存在' });
  }
  
  if (!content) {
    return res.status(400).json({ success: false, message: '评论内容不能为空' });
  }
  
  const newComment = {
    id: uuidv4(),
    authorId,
    authorName: authorName || '匿名用户',
    content,
    createdAt: new Date().toISOString()
  };
  
  post.comments.push(newComment);
  
  res.json({
    success: true,
    message: '评论成功',
    data: newComment
  });
};

const getChallenges = (req, res) => {
  res.json({
    success: true,
    data: challenges
  });
};

const getChallengeDetail = (req, res) => {
  const { id } = req.params;
  const challenge = challenges.find(c => c.id === id);
  
  if (!challenge) {
    return res.status(404).json({ success: false, message: '挑战不存在' });
  }
  
  res.json({ success: true, data: challenge });
};

const joinChallenge = (req, res) => {
  const { id } = req.params;
  const { studentId } = req.body;
  
  const challenge = challenges.find(c => c.id === id);
  
  if (!challenge) {
    return res.status(404).json({ success: false, message: '挑战不存在' });
  }
  
  challenge.participants++;
  challenge.joined = true;
  
  res.json({
    success: true,
    message: '已加入挑战',
    data: challenge
  });
};

module.exports = {
  getPosts,
  createPost,
  likePost,
  addComment,
  getChallenges,
  joinChallenge,
  getChallengeDetail
};
