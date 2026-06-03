const Product = require('../models/Product');
const StockTransaction = require('../models/StockTransaction');

const getStockReport = async (req, res) => {
  try {
    const { type } = req.query;
    const now = new Date();
    let startDate;

    switch (type) {
      case 'daily':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'weekly':
        const dayOfWeek = now.getDay();
        startDate = new Date(now);
        startDate.setDate(now.getDate() - dayOfWeek);
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'monthly':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      default:
        startDate = new Date(0);
    }

    const products = await Product.find().sort({ productName: 1 });

    const transactions = await StockTransaction.find({
      transactionDate: { $gte: startDate, $lte: now },
    }).sort({ transactionDate: -1 });

    const stockInTransactions = transactions.filter((t) => t.transactionType === 'Stock In');
    const stockOutTransactions = transactions.filter((t) => t.transactionType === 'Stock Out');

    res.json({
      success: true,
      data: {
        period: { type, start: startDate, end: now },
        products,
        transactions,
        summary: {
          totalProducts: products.length,
          totalStockIn: stockInTransactions.reduce((sum, t) => sum + t.quantityMoved, 0),
          totalStockOut: stockOutTransactions.reduce((sum, t) => sum + t.quantityMoved, 0),
          stockInCount: stockInTransactions.length,
          stockOutCount: stockOutTransactions.length,
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getStockReport };
