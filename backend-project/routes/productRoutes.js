const express = require('express');
const { protect } = require('../middleware/auth');
const { createProductValidator } = require('../middleware/validators');
const { getProducts, getProductByCode, createProduct, getAllProducts } = require('../controllers/productController');
const router = express.Router();

router.route('/')
  .get(protect, getProducts)
  .post(protect, createProductValidator, createProduct);

router.get('/all', protect, getAllProducts);
router.get('/:code', protect, getProductByCode);

module.exports = router;
