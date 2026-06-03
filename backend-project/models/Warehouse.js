const mongoose = require('mongoose');

const warehouseSchema = mongoose.Schema(
  {
    warehouseCode: {
      type: String,
      required: [true, 'Warehouse code is required'],
      unique: true,
    },
    warehouseName: {
      type: String,
      required: [true, 'Warehouse name is required'],
      minlength: [3, 'Warehouse name must be at least 3 characters'],
      match: [/^[a-zA-Z\s]+$/, 'Warehouse name can only contain letters and spaces'],
    },
    warehouseLocation: {
      type: String,
      required: [true, 'Warehouse location is required'],
      minlength: [3, 'Warehouse location must be at least 3 characters'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Warehouse', warehouseSchema);
