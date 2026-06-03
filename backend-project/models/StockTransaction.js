const mongoose = require('mongoose');

const stockTransactionSchema = mongoose.Schema(
  {
    productCode: {
      type: String,
      required: [true, 'Product code is required'],
    },
    warehouseCode: {
      type: String,
      required: [true, 'Warehouse code is required'],
    },
    transactionDate: {
      type: Date,
      required: [true, 'Transaction date is required'],
    },
    quantityMoved: {
      type: Number,
      required: [true, 'Quantity moved is required'],
      min: [1, 'Quantity moved must be at least 1'],
    },
    transactionType: {
      type: String,
      required: [true, 'Transaction type is required'],
      enum: {
        values: ['Stock In', 'Stock Out'],
        message: 'Transaction type must be either Stock In or Stock Out',
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StockTransaction', stockTransactionSchema);
