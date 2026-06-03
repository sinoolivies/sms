const express = require('express');
const { protect } = require('../middleware/auth');
const { getStockReport } = require('../controllers/reportController');
const router = express.Router();

router.get('/', protect, getStockReport);

module.exports = router;
