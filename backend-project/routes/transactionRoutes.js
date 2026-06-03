const express = require('express');
const { protect } = require('../middleware/auth');
const { createTransactionValidator, updateTransactionValidator } = require('../middleware/validators');
const {
  getTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} = require('../controllers/transactionController');
const router = express.Router();

router.route('/')
  .get(protect, getTransactions)
  .post(protect, createTransactionValidator, createTransaction);

router.route('/:id')
  .get(protect, getTransaction)
  .put(protect, updateTransactionValidator, updateTransaction)
  .delete(protect, deleteTransaction);

module.exports = router;
