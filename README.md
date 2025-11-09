# BookKeeping Web Application

A full-stack bookkeeping web application built with Angular (frontend) and Node.js/Express (backend), using Google Sheets as the primary data storage.

## Features

### Accounts Module
- Add, view, edit, and delete transactions
- Categorize income and expenses
- Calculate running balances
- View balance summary (total income, total expense, balance)
- Filter transactions by category

### Inventory Module
- Track products with details (name, SKU, description, prices)
- Manage stock quantities
- Low stock alerts
- Auto-update stock levels when invoices are created
- Support for multiple units (pcs, kg, l, etc.)

### Billing Module
- Generate invoices with customer details
- GST calculation (SGST, CGST, IGST)
- HSN code validation (4-8 digits)
- PDF export functionality
- Automatic stock deduction on invoice creation
- Support for multiple invoice items

## Tech Stack

### Frontend
- Angular 17
- Angular Material
- TypeScript
- RxJS

### Backend
- Node.js
- Express.js
- Google Sheets API (googleapis)
- PDFKit (for PDF generation)

### Data Storage
- Google Sheets (via Google Sheets API)

## Project Structure

```
BookKeeping/
├── backend/
│   ├── config/
│   │   └── googleSheets.js    # Google Sheets API configuration
│   ├── routes/
│   │   ├── auth.js            # Authentication routes
│   │   ├── accounts.js         # Accounts API routes
│   │   ├── inventory.js       # Inventory API routes
│   │   └── billing.js         # Billing API routes
│   ├── server.js              # Express server
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── modules/
│   │   │   │   ├── accounts/      # Accounts module
│   │   │   │   ├── inventory/     # Inventory module
│   │   │   │   └── billing/       # Billing module
│   │   │   ├── services/          # API services
│   │   │   └── shared/            # Shared components
│   │   └── environments/          # Environment config
│   ├── package.json
│   └── angular.json
├── SHEET_STRUCTURE.md           # Google Sheets data structure
└── README.md                    # This file
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Google Cloud account
- Google Sheets API enabled

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Google Sheets API:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select an existing one
   - Enable Google Sheets API and Google Drive API
   - Create OAuth 2.0 credentials (Web application)
   - Download credentials and note your Client ID and Client Secret

4. **Set up environment variables:**
   - Copy `.env.example` to `.env`
   - Fill in your Google API credentials:
     ```
     PORT=3000
     GOOGLE_CLIENT_ID=your_client_id
     GOOGLE_CLIENT_SECRET=your_client_secret
     GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
     ```

5. **Get Refresh Token:**
   - Start the server: `npm start`
   - Visit: `http://localhost:3000/api/auth/google/url`
   - Copy the auth URL and open it in a browser
   - Authorize the application
   - Copy the refresh token from the callback response
   - Add it to `.env` as `GOOGLE_REFRESH_TOKEN`

6. **Create Google Sheets:**
   - Create three separate Google Sheets for:
     - Accounts (Transactions)
     - Inventory (Products)
     - Invoices
   - Set up the sheet structure as documented in `SHEET_STRUCTURE.md`
   - Copy the Sheet IDs and add them to `.env`:
     ```
     ACCOUNTS_SHEET_ID=your_accounts_sheet_id
     INVENTORY_SHEET_ID=your_inventory_sheet_id
     INVOICES_SHEET_ID=your_invoices_sheet_id
     ```

7. **Run the server:**
   ```bash
   npm start
   # or for development with auto-reload
   npm run dev
   ```

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment:**
   - Update `src/environments/environment.ts` with your API URL:
     ```typescript
     export const environment = {
       production: false,
       apiUrl: 'http://localhost:3000/api'
     };
     ```

4. **Run the development server:**
   ```bash
   npm start
   ```
   The application will be available at `http://localhost:4200`

## API Endpoints

### Authentication
- `GET /api/auth/google/url` - Get Google OAuth URL
- `GET /api/auth/google/callback` - OAuth callback handler
- `POST /api/auth/refresh` - Refresh access token

### Accounts
- `GET /api/accounts` - Get all transactions
- `GET /api/accounts/:id` - Get transaction by ID
- `POST /api/accounts` - Create new transaction
- `PUT /api/accounts/:id` - Update transaction
- `DELETE /api/accounts/:id` - Delete transaction
- `GET /api/accounts/summary/balance` - Get balance summary
- `GET /api/accounts/category/:category` - Get transactions by category

### Inventory
- `GET /api/inventory` - Get all products
- `GET /api/inventory/:id` - Get product by ID
- `POST /api/inventory` - Create new product
- `PUT /api/inventory/:id` - Update product
- `DELETE /api/inventory/:id` - Delete product
- `PATCH /api/inventory/:id/stock` - Update stock quantity
- `GET /api/inventory/alerts/low-stock` - Get low stock products

### Billing
- `GET /api/billing` - Get all invoices
- `GET /api/billing/:id` - Get invoice by ID
- `POST /api/billing` - Create new invoice
- `PUT /api/billing/:id` - Update invoice
- `DELETE /api/billing/:id` - Delete invoice
- `GET /api/billing/:id/pdf` - Generate PDF invoice

## Usage

1. **Start the backend server:**
   ```bash
   cd backend
   npm start
   ```

2. **Start the frontend development server:**
   ```bash
   cd frontend
   npm start
   ```

3. **Access the application:**
   - Open `http://localhost:4200` in your browser
   - Navigate through the modules using the sidebar

## Features in Detail

### Accounts Module
- View all transactions in a sortable, filterable table
- Add new income or expense transactions
- Edit existing transactions
- Delete transactions
- View balance summary (total income, total expense, net balance)
- Filter transactions by category

### Inventory Module
- View all products with stock levels
- Add new products with purchase and sale prices
- Edit product details
- Delete products
- Low stock alerts (products with quantity ≤ 10)
- Automatic stock updates when invoices are created

### Billing Module
- Create invoices with customer details
- Add multiple items to invoices
- Automatic GST calculation (CGST+SGST or IGST)
- HSN code validation
- Download invoices as PDF
- Automatic stock deduction when invoice is created
- View invoice summary with totals

## Development

### Building for Production

**Backend:**
```bash
cd backend
npm install --production
```

**Frontend:**
```bash
cd frontend
npm run build
```
The production build will be in `frontend/dist/bookkeeping/`

## Troubleshooting

### Google Sheets API Issues
- Ensure OAuth 2.0 credentials are correctly configured
- Verify refresh token is valid
- Check that sheets are shared with the authenticated account
- Ensure Sheet IDs are correct in `.env`

### CORS Issues
- Ensure backend CORS is configured to allow frontend origin
- Check that API URL in frontend environment matches backend URL

### PDF Generation Issues
- Ensure PDFKit is properly installed
- Check that invoice data is valid before generating PDF

## License

This project is open source and available under the MIT License.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.


