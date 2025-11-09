const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const googleSheets = require('../config/googleSheets');

const INVOICES_SHEET_ID = process.env.INVOICES_SHEET_ID;
const INVENTORY_SHEET_ID = process.env.INVENTORY_SHEET_ID;
const SHEET_NAME = 'Invoices';

// HSN Code validation (basic validation - can be extended)
const validateHSN = (hsn) => {
  // HSN codes are typically 4, 6, or 8 digits
  const hsnPattern = /^\d{4,8}$/;
  return hsnPattern.test(hsn);
};

// Calculate GST amounts
const calculateGST = (amount, gstRate, gstType) => {
  const gstAmount = (amount * gstRate) / 100;
  
  if (gstType === 'IGST') {
    return {
      igst: gstAmount,
      cgst: 0,
      sgst: 0
    };
  } else {
    return {
      igst: 0,
      cgst: gstAmount / 2,
      sgst: gstAmount / 2
    };
  }
};

// Get all invoices
router.get('/', async (req, res) => {
  try {
    const invoices = await googleSheets.getAllRows(INVOICES_SHEET_ID, SHEET_NAME);
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get invoice by ID
router.get('/:id', async (req, res) => {
  try {
    const invoice = await googleSheets.findRowById(
      INVOICES_SHEET_ID,
      SHEET_NAME,
      'InvoiceNumber',
      req.params.id
    );

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new invoice
router.post('/', async (req, res) => {
  try {
    const {
      CustomerName,
      CustomerAddress,
      CustomerGSTIN,
      InvoiceDate,
      Items,
      GSTType,
      PlaceOfSupply
    } = req.body;

    // Validate HSN codes
    for (const item of Items) {
      if (item.HSN && !validateHSN(item.HSN)) {
        return res.status(400).json({ 
          error: `Invalid HSN code: ${item.HSN}` 
        });
      }
    }

    // Calculate totals
    let subtotal = 0;
    let totalCGST = 0;
    let totalSGST = 0;
    let totalIGST = 0;

    for (const item of Items) {
      const itemTotal = parseFloat(item.Quantity || 0) * parseFloat(item.Price || 0);
      subtotal += itemTotal;

      const gstRate = parseFloat(item.GSTRate || 0);
      const gst = calculateGST(itemTotal, gstRate, GSTType || 'CGST+SGST');

      totalCGST += gst.cgst;
      totalSGST += gst.sgst;
      totalIGST += gst.igst;
    }

    const total = subtotal + totalCGST + totalSGST + totalIGST;

    // Generate invoice number
    const existingInvoices = await googleSheets.getAllRows(INVOICES_SHEET_ID, SHEET_NAME);
    const invoiceNumber = `INV-${Date.now()}`;

    // Update inventory stock
    for (const item of Items) {
      if (item.ProductID) {
        try {
          const product = await googleSheets.findRowById(
            INVENTORY_SHEET_ID,
            'Products',
            'ID',
            item.ProductID
          );

          if (product) {
            const currentQty = parseFloat(product.Quantity || 0);
            const soldQty = parseFloat(item.Quantity || 0);
            const newQty = Math.max(0, currentQty - soldQty);

            await googleSheets.updateRowById(
              INVENTORY_SHEET_ID,
              'Products',
              'ID',
              item.ProductID,
              { ...product, Quantity: newQty.toString() }
            );
          }
        } catch (error) {
          console.error(`Error updating stock for product ${item.ProductID}:`, error);
        }
      }
    }

    // Prepare invoice data
    const invoiceData = [
      invoiceNumber,
      InvoiceDate || new Date().toISOString().split('T')[0],
      CustomerName || '',
      CustomerAddress || '',
      CustomerGSTIN || '',
      JSON.stringify(Items),
      GSTType || 'CGST+SGST',
      PlaceOfSupply || '',
      subtotal.toFixed(2),
      totalCGST.toFixed(2),
      totalSGST.toFixed(2),
      totalIGST.toFixed(2),
      total.toFixed(2),
      'Draft'
    ];

    await googleSheets.appendSheet(INVOICES_SHEET_ID, `${SHEET_NAME}!A:N`, [invoiceData]);

    const invoice = {
      InvoiceNumber: invoiceNumber,
      InvoiceDate,
      CustomerName,
      CustomerAddress,
      CustomerGSTIN,
      Items,
      GSTType,
      PlaceOfSupply,
      Subtotal: subtotal.toFixed(2),
      CGST: totalCGST.toFixed(2),
      SGST: totalSGST.toFixed(2),
      IGST: totalIGST.toFixed(2),
      Total: total.toFixed(2),
      Status: 'Draft'
    };

    res.status(201).json({ 
      message: 'Invoice created successfully',
      invoice
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update invoice
router.put('/:id', async (req, res) => {
  try {
    const invoice = await googleSheets.findRowById(
      INVOICES_SHEET_ID,
      SHEET_NAME,
      'InvoiceNumber',
      req.params.id
    );

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const {
      CustomerName,
      CustomerAddress,
      CustomerGSTIN,
      InvoiceDate,
      Items,
      GSTType,
      PlaceOfSupply,
      Status
    } = req.body;

    // Recalculate if items changed
    let subtotal = 0;
    let totalCGST = 0;
    let totalSGST = 0;
    let totalIGST = 0;

    if (Items) {
      for (const item of Items) {
        if (item.HSN && !validateHSN(item.HSN)) {
          return res.status(400).json({ 
            error: `Invalid HSN code: ${item.HSN}` 
          });
        }

        const itemTotal = parseFloat(item.Quantity || 0) * parseFloat(item.Price || 0);
        subtotal += itemTotal;

        const gstRate = parseFloat(item.GSTRate || 0);
        const gst = calculateGST(itemTotal, gstRate, GSTType || invoice.GSTType || 'CGST+SGST');

        totalCGST += gst.cgst;
        totalSGST += gst.sgst;
        totalIGST += gst.igst;
      }
    } else {
      // Use existing values
      subtotal = parseFloat(invoice.Subtotal || 0);
      totalCGST = parseFloat(invoice.CGST || 0);
      totalSGST = parseFloat(invoice.SGST || 0);
      totalIGST = parseFloat(invoice.IGST || 0);
    }

    const total = subtotal + totalCGST + totalSGST + totalIGST;

    const updatedData = {
      InvoiceNumber: req.params.id,
      InvoiceDate: InvoiceDate || invoice.InvoiceDate,
      CustomerName: CustomerName || invoice.CustomerName,
      CustomerAddress: CustomerAddress || invoice.CustomerAddress,
      CustomerGSTIN: CustomerGSTIN || invoice.CustomerGSTIN,
      Items: Items ? JSON.stringify(Items) : invoice.Items,
      GSTType: GSTType || invoice.GSTType,
      PlaceOfSupply: PlaceOfSupply || invoice.PlaceOfSupply,
      Subtotal: subtotal.toFixed(2),
      CGST: totalCGST.toFixed(2),
      SGST: totalSGST.toFixed(2),
      IGST: totalIGST.toFixed(2),
      Total: total.toFixed(2),
      Status: Status || invoice.Status
    };

    await googleSheets.updateRowById(
      INVOICES_SHEET_ID,
      SHEET_NAME,
      'InvoiceNumber',
      req.params.id,
      updatedData
    );

    res.json({ 
      message: 'Invoice updated successfully',
      invoice: updatedData
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete invoice
router.delete('/:id', async (req, res) => {
  try {
    await googleSheets.deleteRowById(
      INVOICES_SHEET_ID,
      SHEET_NAME,
      'InvoiceNumber',
      req.params.id
    );

    res.json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate PDF
router.get('/:id/pdf', async (req, res) => {
  try {
    const invoice = await googleSheets.findRowById(
      INVOICES_SHEET_ID,
      SHEET_NAME,
      'InvoiceNumber',
      req.params.id
    );

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const items = typeof invoice.Items === 'string' 
      ? JSON.parse(invoice.Items) 
      : invoice.Items;

    // Create PDF
    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${req.params.id}.pdf`);

    doc.pipe(res);

    // Header
    doc.fontSize(20).text('INVOICE', { align: 'center' });
    doc.moveDown();

    // Invoice details
    doc.fontSize(12);
    doc.text(`Invoice Number: ${invoice.InvoiceNumber}`);
    doc.text(`Date: ${invoice.InvoiceDate}`);
    doc.moveDown();

    // Customer details
    doc.text('Bill To:', { underline: true });
    doc.text(invoice.CustomerName || '');
    doc.text(invoice.CustomerAddress || '');
    if (invoice.CustomerGSTIN) {
      doc.text(`GSTIN: ${invoice.CustomerGSTIN}`);
    }
    doc.moveDown();

    // Items table
    doc.text('Items:', { underline: true });
    doc.moveDown(0.5);

    // Table header
    const tableTop = doc.y;
    doc.fontSize(10);
    doc.text('HSN', 50, tableTop);
    doc.text('Description', 120, tableTop);
    doc.text('Qty', 300, tableTop);
    doc.text('Price', 340, tableTop);
    doc.text('Total', 400, tableTop);

    let yPos = tableTop + 20;
    items.forEach(item => {
      doc.text(item.HSN || '-', 50, yPos);
      doc.text(item.Description || '', 120, yPos, { width: 170 });
      doc.text(item.Quantity || '0', 300, yPos);
      doc.text(`₹${item.Price || '0'}`, 340, yPos);
      const itemTotal = parseFloat(item.Quantity || 0) * parseFloat(item.Price || 0);
      doc.text(`₹${itemTotal.toFixed(2)}`, 400, yPos);
      yPos += 20;
    });

    // Totals
    yPos += 10;
    doc.moveTo(50, yPos).lineTo(450, yPos).stroke();
    yPos += 10;

    doc.fontSize(12);
    doc.text('Subtotal:', 300, yPos);
    doc.text(`₹${parseFloat(invoice.Subtotal || 0).toFixed(2)}`, 400, yPos);

    if (parseFloat(invoice.CGST || 0) > 0) {
      yPos += 20;
      doc.text('CGST:', 300, yPos);
      doc.text(`₹${parseFloat(invoice.CGST || 0).toFixed(2)}`, 400, yPos);
    }

    if (parseFloat(invoice.SGST || 0) > 0) {
      yPos += 20;
      doc.text('SGST:', 300, yPos);
      doc.text(`₹${parseFloat(invoice.SGST || 0).toFixed(2)}`, 400, yPos);
    }

    if (parseFloat(invoice.IGST || 0) > 0) {
      yPos += 20;
      doc.text('IGST:', 300, yPos);
      doc.text(`₹${parseFloat(invoice.IGST || 0).toFixed(2)}`, 400, yPos);
    }

    yPos += 20;
    doc.moveTo(50, yPos).lineTo(450, yPos).stroke();
    yPos += 10;

    doc.fontSize(14).font('Helvetica-Bold');
    doc.text('Total:', 300, yPos);
    doc.text(`₹${parseFloat(invoice.Total || 0).toFixed(2)}`, 400, yPos);

    doc.end();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;


