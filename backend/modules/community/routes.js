const express = require('express');
const router = express.Router();
const { getPosts, createPost, likePost, addComment, getChallenges, joinChallenge, getChallengeDetail } = require('./controller');

router.get('/posts', getPosts);
router.post('/posts', createPost);
router.post('/posts/like/:id', likePost);
router.post('/posts/comment/:id', addComment);
router.get('/challenges', getChallenges);
router.get('/challenges/:id', getChallengeDetail);
router.post('/challenges/join/:id', joinChallenge);

module.exports = router;
