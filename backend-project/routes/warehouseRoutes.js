const express = require('express');
const { protect } = require('../middleware/auth');
const { createWarehouseValidator } = require('../middleware/validators');
const { getWarehouses, getWarehouseByCode, createWarehouse, getAllWarehouses } = require('../controllers/warehouseController');
const router = express.Router();

router.route('/')
  .get(protect, getWarehouses)
  .post(protect, createWarehouseValidator, createWarehouse);

router.get('/all', protect, getAllWarehouses);
router.get('/:code', protect, getWarehouseByCode);

module.exports = router;
