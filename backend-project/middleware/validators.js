const { body } = require('express-validator');

const registerValidator = [
  body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters')
    .matches(/^[a-zA-Z0-9_]+$/).withMessage('Username can only contain letters, numbers, and underscores'),
  body('email').isEmail().withMessage('Please provide a valid email address').normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('confirmPassword').notEmpty().withMessage('Confirm password is required'),
];

const loginValidator = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

const forgotPasswordValidator = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('newPassword').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('confirmPassword').notEmpty().withMessage('Confirm password is required'),
];

const createProductValidator = [
  body('productName').trim().isLength({ min: 3 }).withMessage('Product name must be at least 3 characters')
    .matches(/^[a-zA-Z\s]+$/).withMessage('Product name can only contain letters and spaces'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('quantityInStock').isInt({ min: 0 }).withMessage('Quantity must be a positive number'),
  body('unitPrice').isFloat({ min: 0 }).withMessage('Unit price must be a positive number'),
  body('supplierName').trim().isLength({ min: 3 }).withMessage('Supplier name must be at least 3 characters')
    .matches(/^[a-zA-Z\s]+$/).withMessage('Supplier name can only contain letters and spaces'),
  body('dateReceived').isISO8601().withMessage('Please provide a valid date'),
];

const createWarehouseValidator = [
  body('warehouseName').trim().isLength({ min: 3 }).withMessage('Warehouse name must be at least 3 characters')
    .matches(/^[a-zA-Z\s]+$/).withMessage('Warehouse name can only contain letters and spaces'),
  body('warehouseLocation').trim().isLength({ min: 3 }).withMessage('Warehouse location must be at least 3 characters'),
];

const createTransactionValidator = [
  body('productCode').trim().notEmpty().withMessage('Product code is required'),
  body('warehouseCode').trim().notEmpty().withMessage('Warehouse code is required'),
  body('transactionDate').isISO8601().withMessage('Please provide a valid date'),
  body('quantityMoved').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('transactionType').isIn(['Stock In', 'Stock Out']).withMessage('Type must be Stock In or Stock Out'),
];

const updateTransactionValidator = [
  body('productCode').optional().trim().notEmpty().withMessage('Product code is required'),
  body('warehouseCode').optional().trim().notEmpty().withMessage('Warehouse code is required'),
  body('transactionDate').optional().isISO8601().withMessage('Please provide a valid date'),
  body('quantityMoved').optional().isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('transactionType').optional().isIn(['Stock In', 'Stock Out']).withMessage('Type must be Stock In or Stock Out'),
];

module.exports = {
  registerValidator,
  loginValidator,
  forgotPasswordValidator,
  createProductValidator,
  createWarehouseValidator,
  createTransactionValidator,
  updateTransactionValidator,
};
