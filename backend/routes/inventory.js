const express = require('express');
const router = express.Router();
const googleSheets = require('../config/googleSheets');

const INVENTORY_SHEET_ID = process.env.INVENTORY_SHEET_ID;
const SHEET_NAME = 'Products';

// Get all products
router.get('/', async (req, res) => {
  try {
    const products = await googleSheets.getAllRows(INVENTORY_SHEET_ID, SHEET_NAME);
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get product by ID
router.get('/:id', async (req, res) => {
  try {
    const product = await googleSheets.findRowById(
      INVENTORY_SHEET_ID,
      SHEET_NAME,
      'ID',
      req.params.id
    );

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new product
router.post('/', async (req, res) => {
  try {
    const { Name, SKU, Description, Quantity, PurchasePrice, SalePrice, Unit, Category } = req.body;

    // Get existing products to generate new ID
    const existingProducts = await googleSheets.getAllRows(INVENTORY_SHEET_ID, SHEET_NAME);
    const newId = existingProducts.length > 0 
      ? Math.max(...existingProducts.map(p => parseInt(p.ID || 0))) + 1 
      : 1;

    const newProduct = [
      newId.toString(),
      Name || '',
      SKU || '',
      Description || '',
      Quantity || '0',
      PurchasePrice || '0',
      SalePrice || '0',
      Unit || 'pcs',
      Category || ''
    ];

    await googleSheets.appendSheet(INVENTORY_SHEET_ID, `${SHEET_NAME}!A:I`, [newProduct]);

    res.status(201).json({ 
      message: 'Product created successfully',
      id: newId,
      product: {
        ID: newId.toString(),
        Name,
        SKU,
        Description,
        Quantity,
        PurchasePrice,
        SalePrice,
        Unit,
        Category
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update product
router.put('/:id', async (req, res) => {
  try {
    const { Name, SKU, Description, Quantity, PurchasePrice, SalePrice, Unit, Category } = req.body;
    
    const updatedData = {
      ID: req.params.id,
      Name: Name || '',
      SKU: SKU || '',
      Description: Description || '',
      Quantity: Quantity || '0',
      PurchasePrice: PurchasePrice || '0',
      SalePrice: SalePrice || '0',
      Unit: Unit || 'pcs',
      Category: Category || ''
    };

    await googleSheets.updateRowById(
      INVENTORY_SHEET_ID,
      SHEET_NAME,
      'ID',
      req.params.id,
      updatedData
    );

    res.json({ 
      message: 'Product updated successfully',
      product: updatedData
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete product
router.delete('/:id', async (req, res) => {
  try {
    await googleSheets.deleteRowById(
      INVENTORY_SHEET_ID,
      SHEET_NAME,
      'ID',
      req.params.id
    );

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update stock quantity
router.patch('/:id/stock', async (req, res) => {
  try {
    const { quantity, operation } = req.body; // operation: 'add', 'subtract', 'set'
    
    const product = await googleSheets.findRowById(
      INVENTORY_SHEET_ID,
      SHEET_NAME,
      'ID',
      req.params.id
    );

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    let newQuantity = parseFloat(product.Quantity || 0);
    const changeAmount = parseFloat(quantity || 0);

    switch (operation) {
      case 'add':
        newQuantity += changeAmount;
        break;
      case 'subtract':
        newQuantity -= changeAmount;
        break;
      case 'set':
        newQuantity = changeAmount;
        break;
      default:
        return res.status(400).json({ error: 'Invalid operation. Use "add", "subtract", or "set"' });
    }

    if (newQuantity < 0) {
      return res.status(400).json({ error: 'Quantity cannot be negative' });
    }

    const updatedData = {
      ...product,
      Quantity: newQuantity.toString()
    };

    await googleSheets.updateRowById(
      INVENTORY_SHEET_ID,
      SHEET_NAME,
      'ID',
      req.params.id,
      updatedData
    );

    res.json({ 
      message: 'Stock updated successfully',
      product: updatedData
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get low stock products
router.get('/alerts/low-stock', async (req, res) => {
  try {
    const threshold = parseFloat(req.query.threshold || 10);
    const products = await googleSheets.getAllRows(INVENTORY_SHEET_ID, SHEET_NAME);
    const lowStock = products.filter(p => parseFloat(p.Quantity || 0) <= threshold);
    res.json(lowStock);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;


