const express = require('express');
const router = express.Router();
const googleSheets = require('../config/googleSheets');

const ACCOUNTS_SHEET_ID = process.env.ACCOUNTS_SHEET_ID;
const SHEET_NAME = 'Transactions';

// Helper function to handle Google Sheets errors
function handleGoogleSheetsError(error, res) {
  console.error('Google Sheets Error:', error);
  
  // Extract error message from Google API response if available
  const errorMessage = error.response?.data?.error?.message || error.message || 'Unknown error';
  
  if (!ACCOUNTS_SHEET_ID) {
    return res.status(500).json({ 
      error: 'ACCOUNTS_SHEET_ID is not configured. Please set it in your .env file.' 
    });
  }

  if (errorMessage.includes('Requested entity was not found') || 
      errorMessage.includes('Unable to parse range') ||
      errorMessage.includes('Unable to parse')) {
    return res.status(404).json({ 
      error: 'Spreadsheet or sheet not found. Please check:',
      details: [
        `1. ACCOUNTS_SHEET_ID: ${ACCOUNTS_SHEET_ID ? 'Set' : 'Not set'}`,
        `2. Sheet name "${SHEET_NAME}" exists in the spreadsheet`,
        '3. The authenticated user has access to the spreadsheet',
        '4. The spreadsheet ID is correct (from the URL: https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit)'
      ],
      googleError: errorMessage
    });
  }

  if (errorMessage.includes('Invalid credentials') || 
      errorMessage.includes('invalid_grant') ||
      errorMessage.includes('unauthorized')) {
    return res.status(401).json({ 
      error: 'Authentication failed. Please check your GOOGLE_REFRESH_TOKEN in .env file.',
      googleError: errorMessage
    });
  }

  if (errorMessage.includes('does not have permission') || 
      errorMessage.includes('PERMISSION_DENIED') ||
      errorMessage.includes('forbidden')) {
    return res.status(403).json({ 
      error: 'Permission denied. The authenticated Google account does not have access to this spreadsheet.',
      details: [
        '1. Check which account is authenticated: GET /api/auth/user',
        '2. Share your Google Sheet with that account:',
        '   - Open your Google Sheet',
        '   - Click "Share" button (top right)',
        '   - Add the authenticated email address',
        '   - Give at least "Viewer" or "Editor" permission',
        '3. Or re-authenticate with the account that owns/has access to the spreadsheet:',
        '   - GET /api/auth/google/url to get auth URL',
        '   - Complete OAuth flow',
        '   - Update GOOGLE_REFRESH_TOKEN in .env file'
      ],
      googleError: errorMessage
    });
  }

  return res.status(500).json({ 
    error: errorMessage || 'An error occurred while accessing Google Sheets',
    details: error.response?.data || error
  });
}

// Get all transactions
router.get('/', async (req, res) => {
  try {
    if (!ACCOUNTS_SHEET_ID) {
      return res.status(500).json({ 
        error: 'ACCOUNTS_SHEET_ID is not configured. Please set it in your .env file.' 
      });
    }

    const transactions = await googleSheets.getAllRows(ACCOUNTS_SHEET_ID, SHEET_NAME);
    
    // Calculate running balance
    let balance = 0;
    const transactionsWithBalance = transactions.map(transaction => {
      const amount = parseFloat(transaction.Amount || 0);
      if (transaction.Type === 'Income') {
        balance += amount;
      } else {
        balance -= amount;
      }
      return {
        ...transaction,
        Balance: balance.toFixed(2)
      };
    });

    res.json(transactionsWithBalance);
  } catch (error) {
    handleGoogleSheetsError(error, res);
  }
});

// All specific routes must be defined before the dynamic /:id route

// Diagnostic endpoint to check spreadsheet connection and list available sheets
router.get('/debug/sheets', async (req, res) => {
  try {
    if (!ACCOUNTS_SHEET_ID) {
      return res.status(500).json({ 
        error: 'ACCOUNTS_SHEET_ID is not configured. Please set it in your .env file.' 
      });
    }

    const spreadsheetInfo = await googleSheets.listSheets(ACCOUNTS_SHEET_ID);
    const sheetNames = spreadsheetInfo.sheets.map(s => s.title);
    const hasTransactionsSheet = sheetNames.includes(SHEET_NAME);

    res.json({
      success: true,
      spreadsheetId: ACCOUNTS_SHEET_ID,
      spreadsheetTitle: spreadsheetInfo.spreadsheetTitle,
      expectedSheetName: SHEET_NAME,
      availableSheets: sheetNames,
      hasTransactionsSheet: hasTransactionsSheet,
      message: hasTransactionsSheet 
        ? `Sheet "${SHEET_NAME}" found!` 
        : `Sheet "${SHEET_NAME}" not found. Available sheets: ${sheetNames.join(', ')}`
    });
  } catch (error) {
    handleGoogleSheetsError(error, res);
  }
});

// Get balance summary
router.get('/summary/balance', async (req, res) => {
  try {
    const transactions = await googleSheets.getAllRows(ACCOUNTS_SHEET_ID, SHEET_NAME);
    
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(transaction => {
      const amount = parseFloat(transaction.Amount || 0);
      if (transaction.Type === 'Income') {
        totalIncome += amount;
      } else {
        totalExpense += amount;
      }
    });

    const balance = totalIncome - totalExpense;

    res.json({
      totalIncome: totalIncome.toFixed(2),
      totalExpense: totalExpense.toFixed(2),
      balance: balance.toFixed(2)
    });
  } catch (error) {
    handleGoogleSheetsError(error, res);
  }
});

// Get transactions by category
router.get('/category/:category', async (req, res) => {
  try {
    const transactions = await googleSheets.getAllRows(ACCOUNTS_SHEET_ID, SHEET_NAME);
    const filtered = transactions.filter(t => t.Category === req.params.category);
    res.json(filtered);
  } catch (error) {
    handleGoogleSheetsError(error, res);
  }
});

// Get transaction by ID (must be last to avoid route conflicts)
router.get('/:id', async (req, res) => {
  try {
    const transaction = await googleSheets.findRowById(
      ACCOUNTS_SHEET_ID,
      SHEET_NAME,
      'ID',
      req.params.id
    );

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    res.json(transaction);
  } catch (error) {
    handleGoogleSheetsError(error, res);
  }
});

// Create new transaction
router.post('/', async (req, res) => {
  try {
    const { Date, Description, Type, Category, Amount, Notes } = req.body;

    // Get existing transactions to generate new ID
    const existingTransactions = await googleSheets.getAllRows(ACCOUNTS_SHEET_ID, SHEET_NAME);
    const newId = existingTransactions.length > 0 
      ? Math.max(...existingTransactions.map(t => parseInt(t.ID || 0))) + 1 
      : 1;

    const newTransaction = [
      newId.toString(),
      Date || new Date().toISOString().split('T')[0],
      Description || '',
      Type || 'Expense',
      Category || '',
      Amount || '0',
      Notes || ''
    ];

    await googleSheets.appendSheet(ACCOUNTS_SHEET_ID, `${SHEET_NAME}!A:G`, [newTransaction]);

    res.status(201).json({ 
      message: 'Transaction created successfully',
      id: newId,
      transaction: {
        ID: newId.toString(),
        Date,
        Description,
        Type,
        Category,
        Amount,
        Notes
      }
    });
  } catch (error) {
    handleGoogleSheetsError(error, res);
  }
});

// Update transaction
router.put('/:id', async (req, res) => {
  try {
    const { Date, Description, Type, Category, Amount, Notes } = req.body;
    
    const updatedData = {
      ID: req.params.id,
      Date: Date || '',
      Description: Description || '',
      Type: Type || 'Expense',
      Category: Category || '',
      Amount: Amount || '0',
      Notes: Notes || ''
    };

    await googleSheets.updateRowById(
      ACCOUNTS_SHEET_ID,
      SHEET_NAME,
      'ID',
      req.params.id,
      updatedData
    );

    res.json({ 
      message: 'Transaction updated successfully',
      transaction: updatedData
    });
  } catch (error) {
    handleGoogleSheetsError(error, res);
  }
});

// Delete transaction
router.delete('/:id', async (req, res) => {
  try {
    await googleSheets.deleteRowById(
      ACCOUNTS_SHEET_ID,
      SHEET_NAME,
      'ID',
      req.params.id
    );

    res.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    handleGoogleSheetsError(error, res);
  }
});

module.exports = router;


