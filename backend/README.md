# BookKeeping Backend API

Backend API for the BookKeeping application using Node.js, Express, and Google Sheets API.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Google Sheets API**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select an existing one
   - Enable Google Sheets API and Google Drive API
   - Create OAuth 2.0 credentials
   - Download the credentials and note your Client ID and Client Secret

3. **Set up Environment Variables**
   - Copy `env.example` to `.env` (or create a new `.env` file)
   - Fill in your Google API credentials:
     ```
     PORT=3000
     GOOGLE_CLIENT_ID=your_client_id
     GOOGLE_CLIENT_SECRET=your_client_secret
     GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
     GOOGLE_REFRESH_TOKEN=your_refresh_token_here
     ACCOUNTS_SHEET_ID=your_accounts_sheet_id_here
     INVENTORY_SHEET_ID=your_inventory_sheet_id_here
     INVOICES_SHEET_ID=your_invoices_sheet_id_here
     NODE_ENV=development
     ```

4. **Get Refresh Token**
   - Start the server: `npm start`
   - Visit: `http://localhost:3000/api/auth/google/url`
   - Copy the auth URL and open it in a browser
   - Authorize the application
   - Copy the refresh token from the callback response
   - Add it to `.env` as `GOOGLE_REFRESH_TOKEN`

5. **Create Google Sheets**
   - Create three separate Google Sheets for:
     - Accounts (Transactions)
     - Inventory (Products)
     - Invoices
   - Set up the sheet structure as documented in `SHEET_STRUCTURE.md`
   - Copy the Sheet IDs and add them to `.env`

6. **Run the Server**
   ```bash
   npm start
   # or for development with auto-reload
   npm run dev
   ```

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

