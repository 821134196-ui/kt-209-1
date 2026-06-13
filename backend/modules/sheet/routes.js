const express = require('express');
const router = express.Router();
const { getSheets, getSheetById, uploadSheet, deleteSheet, likeSheet, playDemo } = require('./controller');

router.get('/', getSheets);
router.get('/:id', getSheetById);
router.post('/upload', uploadSheet);
router.delete('/:id', deleteSheet);
router.post('/like/:id', likeSheet);
router.get('/:id/demo', playDemo);

module.exports = router;
