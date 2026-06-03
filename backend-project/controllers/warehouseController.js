const { validationResult } = require('express-validator');
const Warehouse = require('../models/Warehouse');

const getWarehouses = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    let query = {};

    if (search) {
      query = {
        $or: [
          { warehouseCode: { $regex: search, $options: 'i' } },
          { warehouseName: { $regex: search, $options: 'i' } },
          { warehouseLocation: { $regex: search, $options: 'i' } },
        ],
      };
    }

    const total = await Warehouse.countDocuments(query);
    const warehouses = await Warehouse.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      data: warehouses,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getWarehouseByCode = async (req, res) => {
  try {
    const warehouse = await Warehouse.findOne({ warehouseCode: req.params.code });
    if (!warehouse) {
      return res.status(404).json({ success: false, message: 'Warehouse not found' });
    }
    res.json({ success: true, data: warehouse });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createWarehouse = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const existingName = await Warehouse.findOne({ warehouseName: { $regex: new RegExp(`^${req.body.warehouseName}$`, 'i') } });
    if (existingName) {
      return res.status(400).json({ success: false, message: 'A warehouse with this name already exists' });
    }

    const lastWarehouse = await Warehouse.findOne().sort({ createdAt: -1 });
    let nextCode = 'SMS-WH-001';
    if (lastWarehouse) {
      const lastNum = parseInt(lastWarehouse.warehouseCode.split('-')[2]);
      nextCode = `SMS-WH-${String(lastNum + 1).padStart(3, '0')}`;
    }

    const warehouseData = { ...req.body, warehouseCode: nextCode };
    const warehouse = await Warehouse.create(warehouseData);

    res.status(201).json({ success: true, data: warehouse });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllWarehouses = async (req, res) => {
  try {
    const warehouses = await Warehouse.find().sort({ warehouseName: 1 });
    res.json({ success: true, data: warehouses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getWarehouses, getWarehouseByCode, createWarehouse, getAllWarehouses };
