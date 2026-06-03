const mongoose = require('mongoose');

const productSchema = mongoose.Schema(
  {
    productCode: {
      type: String,
      required: [true, 'Product code is required'],
      unique: true,
    },
    productName: {
      type: String,
      required: [true, 'Product name is required'],
      minlength: [3, 'Product name must be at least 3 characters'],
      match: [/^[a-zA-Z\s]+$/, 'Product name can only contain letters and spaces'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
    },
    quantityInStock: {
      type: Number,
      required: [true, 'Quantity in stock is required'],
      min: [0, 'Quantity cannot be negative'],
    },
    unitPrice: {
      type: Number,
      required: [true, 'Unit price is required'],
      min: [0, 'Unit price cannot be negative'],
    },
    supplierName: {
      type: String,
      required: [true, 'Supplier name is required'],
      minlength: [3, 'Supplier name must be at least 3 characters'],
      match: [/^[a-zA-Z\s]+$/, 'Supplier name can only contain letters and spaces'],
    },
    dateReceived: {
      type: Date,
      required: [true, 'Date received is required'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
