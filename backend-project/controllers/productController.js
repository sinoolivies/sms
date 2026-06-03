const { validationResult } = require('express-validator');
const Product = require('../models/Product');

const getProducts = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    let query = {};

    if (search) {
      query = {
        $or: [
          { productCode: { $regex: search, $options: 'i' } },
          { productName: { $regex: search, $options: 'i' } },
          { category: { $regex: search, $options: 'i' } },
          { supplierName: { $regex: search, $options: 'i' } },
        ],
      };
    }

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      data: products,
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

const getProductByCode = async (req, res) => {
  try {
    const product = await Product.findOne({ productCode: req.params.code });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const existingName = await Product.findOne({ productName: { $regex: new RegExp(`^${req.body.productName}$`, 'i') } });
    if (existingName) {
      return res.status(400).json({ success: false, message: 'A product with this name already exists' });
    }

    const lastProduct = await Product.findOne().sort({ createdAt: -1 });
    let nextCode = 'SMS-PROD-001';
    if (lastProduct) {
      const lastNum = parseInt(lastProduct.productCode.split('-')[2]);
      nextCode = `SMS-PROD-${String(lastNum + 1).padStart(3, '0')}`;
    }

    const productData = { ...req.body, productCode: nextCode };
    const product = await Product.create(productData);

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ productName: 1 });
    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getProducts, getProductByCode, createProduct, getAllProducts };
