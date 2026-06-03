const { validationResult } = require('express-validator');
const StockTransaction = require('../models/StockTransaction');
const Product = require('../models/Product');

const getTransactions = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    let query = {};

    if (search) {
      query = {
        $or: [
          { productCode: { $regex: search, $options: 'i' } },
          { warehouseCode: { $regex: search, $options: 'i' } },
          { transactionType: { $regex: search, $options: 'i' } },
        ],
      };
    }

    const total = await StockTransaction.countDocuments(query);
    const transactions = await StockTransaction.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const enriched = await Promise.all(
      transactions.map(async (t) => {
        const product = await Product.findOne({ productCode: t.productCode }).select('productName');
        const tObj = t.toObject();
        tObj.productName = product ? product.productName : 'Unknown';
        return tObj;
      })
    );

    res.json({
      success: true,
      data: enriched,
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

const getTransaction = async (req, res) => {
  try {
    const transaction = await StockTransaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }
    res.json({ success: true, data: transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createTransaction = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const product = await Product.findOne({ productCode: req.body.productCode });
    if (!product) {
      return res.status(400).json({ success: false, message: 'Product not found' });
    }

    if (req.body.transactionType === 'Stock Out' && product.quantityInStock < req.body.quantityMoved) {
      return res.status(400).json({ success: false, message: 'Insufficient stock quantity' });
    }

    const transaction = await StockTransaction.create(req.body);

    if (req.body.transactionType === 'Stock In') {
      product.quantityInStock += Number(req.body.quantityMoved);
    } else {
      product.quantityInStock -= Number(req.body.quantityMoved);
    }
    await product.save();

    res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateTransaction = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const existing = await StockTransaction.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    const product = await Product.findOne({ productCode: req.body.productCode || existing.productCode });
    if (!product) {
      return res.status(400).json({ success: false, message: 'Product not found' });
    }

    let qtyDiff = 0;
    if (req.body.transactionType === existing.transactionType) {
      qtyDiff = req.body.quantityMoved - existing.quantityMoved;
    } else {
      qtyDiff = existing.transactionType === 'Stock In'
        ? -existing.quantityMoved - req.body.quantityMoved
        : existing.quantityMoved + req.body.quantityMoved;
    }

    if (qtyDiff > 0 && product.quantityInStock < qtyDiff) {
      return res.status(400).json({ success: false, message: 'Insufficient stock for this update' });
    }

    const transaction = await StockTransaction.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    const oldQty = existing.transactionType === 'Stock In' ? existing.quantityMoved : -existing.quantityMoved;
    const newQty = req.body.transactionType === 'Stock In' ? req.body.quantityMoved : -req.body.quantityMoved;
    product.quantityInStock = product.quantityInStock - oldQty + newQty;
    await product.save();

    res.json({ success: true, data: transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteTransaction = async (req, res) => {
  try {
    const transaction = await StockTransaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    const product = await Product.findOne({ productCode: transaction.productCode });
    if (product) {
      if (transaction.transactionType === 'Stock In') {
        product.quantityInStock -= transaction.quantityMoved;
      } else {
        product.quantityInStock += transaction.quantityMoved;
      }
      await product.save();
    }

    await StockTransaction.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Transaction deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getTransactions, getTransaction, createTransaction, updateTransaction, deleteTransaction };
