# BookKeeping Frontend

Angular frontend application for the BookKeeping system.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   - Update `src/environments/environment.ts` with your API URL
   - For production, update `src/environments/environment.prod.ts`

3. **Run Development Server**
   ```bash
   npm start
   ```
   The application will be available at `http://localhost:4200`

4. **Build for Production**
   ```bash
   npm run build
   ```

## Features

- **Accounts Module**: Manage transactions, view balance summary, categorize income/expenses
- **Inventory Module**: Track products, manage stock levels, low stock alerts
- **Billing Module**: Create invoices with GST calculation, HSN validation, PDF export

## Project Structure

```
src/
├── app/
│   ├── modules/
│   │   ├── accounts/      # Accounts module
│   │   ├── inventory/     # Inventory module
│   │   └── billing/       # Billing module
│   ├── services/          # API services
│   └── shared/            # Shared components
├── environments/          # Environment configuration
└── styles.scss            # Global styles
```


