# Google Sheets Data Structure

This document describes the structure of the Google Sheets used for data storage in the BookKeeping application.

## Accounts Sheet (Transactions)

**Sheet Name:** `Transactions`

**Columns:**
| Column | Type | Description | Example |
|--------|------|-------------|---------|
| ID | Number | Unique transaction ID | 1 |
| Date | Date | Transaction date | 2024-01-15 |
| Description | Text | Transaction description | Office Supplies |
| Type | Text | Transaction type (Income/Expense) | Expense |
| Category | Text | Transaction category | Office |
| Amount | Number | Transaction amount | 500.00 |
| Notes | Text | Additional notes | Purchased from ABC Store |

**Sample Data:**
```
ID | Date       | Description      | Type    | Category | Amount | Notes
1  | 2024-01-15 | Office Supplies  | Expense | Office   | 500.00 | Purchased from ABC Store
2  | 2024-01-16 | Client Payment   | Income  | Sales    | 5000.00 | Invoice #001
```

## Inventory Sheet (Products)

**Sheet Name:** `Products`

**Columns:**
| Column | Type | Description | Example |
|--------|------|-------------|---------|
| ID | Number | Unique product ID | 1 |
| Name | Text | Product name | Laptop |
| SKU | Text | Stock Keeping Unit | LAP-001 |
| Description | Text | Product description | Dell Laptop 15" |
| Quantity | Number | Current stock quantity | 10 |
| PurchasePrice | Number | Purchase price per unit | 50000.00 |
| SalePrice | Number | Sale price per unit | 60000.00 |
| Unit | Text | Unit of measurement | pcs |
| Category | Text | Product category | Electronics |

**Sample Data:**
```
ID | Name   | SKU     | Description      | Quantity | PurchasePrice | SalePrice | Unit | Category
1  | Laptop | LAP-001 | Dell Laptop 15"  | 10       | 50000.00      | 60000.00  | pcs  | Electronics
2  | Mouse  | MOU-001 | Wireless Mouse   | 50       | 500.00        | 800.00    | pcs  | Electronics
```

## Invoices Sheet

**Sheet Name:** `Invoices`

**Columns:**
| Column | Type | Description | Example |
|--------|------|-------------|---------|
| InvoiceNumber | Text | Unique invoice number | INV-1705123456789 |
| InvoiceDate | Date | Invoice date | 2024-01-15 |
| CustomerName | Text | Customer name | ABC Company |
| CustomerAddress | Text | Customer address | 123 Main St, City |
| CustomerGSTIN | Text | Customer GSTIN (optional) | 27AAAAA0000A1Z5 |
| Items | JSON | Invoice items as JSON string | [{"HSN":"8471","Description":"Laptop","Quantity":1,"Price":60000,"GSTRate":18}] |
| GSTType | Text | GST type (CGST+SGST/IGST) | CGST+SGST |
| PlaceOfSupply | Text | Place of supply | Maharashtra |
| Subtotal | Number | Subtotal amount | 60000.00 |
| CGST | Number | CGST amount | 5400.00 |
| SGST | Number | SGST amount | 5400.00 |
| IGST | Number | IGST amount | 0.00 |
| Total | Number | Total amount | 70800.00 |
| Status | Text | Invoice status | Draft/Paid/Pending |

**Sample Data:**
```
InvoiceNumber | InvoiceDate | CustomerName | CustomerAddress | CustomerGSTIN | Items | GSTType | PlaceOfSupply | Subtotal | CGST | SGST | IGST | Total | Status
INV-1705123456789 | 2024-01-15 | ABC Company | 123 Main St | 27AAAAA0000A1Z5 | [{"HSN":"8471","Description":"Laptop","Quantity":1,"Price":60000,"GSTRate":18}] | CGST+SGST | Maharashtra | 60000.00 | 5400.00 | 5400.00 | 0.00 | 70800.00 | Draft
```

**Items JSON Structure:**
```json
[
  {
    "ProductID": "1",
    "HSN": "8471",
    "Description": "Laptop",
    "Quantity": 1,
    "Price": 60000,
    "GSTRate": 18
  }
]
```

## Setup Instructions

1. **Create Google Sheets:**
   - Create three separate Google Sheets (or use one spreadsheet with three sheets)
   - Name the sheets as specified above

2. **Set up Headers:**
   - In each sheet, add the header row with the column names as the first row
   - Format the header row (bold, background color) for better visibility

3. **Get Sheet IDs:**
   - Open each Google Sheet
   - The Sheet ID is in the URL: `https://docs.google.com/spreadsheets/d/{SHEET_ID}/edit`
   - Copy the Sheet ID and add it to your `.env` file

4. **Share Sheets (if needed):**
   - If using a service account, share the sheets with the service account email
   - If using OAuth2, ensure the authenticated user has access to the sheets

5. **Initialize with Sample Data (Optional):**
   - You can add sample data rows manually or through the API
   - Ensure data types match the specified types

## Notes

- All numeric values should be stored as numbers in Google Sheets
- Dates should be in YYYY-MM-DD format
- The Items column in Invoices sheet stores JSON as a string
- HSN codes should be 4-8 digits
- GST rates are percentages (e.g., 18 for 18%)
- The application automatically generates IDs for new records


