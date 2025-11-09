# Quick Deployment Guide

## 🚀 Fastest Way to Deploy (Recommended)

### Backend: Railway (5 minutes)

1. Go to [railway.app](https://railway.app) and sign up
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Set **Root Directory** to `backend`
5. Add environment variables (see below)
6. Done! Your backend is live

### Frontend: Vercel (3 minutes)

1. Go to [vercel.com](https://vercel.com) and sign up
2. Click "New Project" → Import your GitHub repo
3. Set **Root Directory** to `frontend`
4. Update `frontend/src/environments/environment.prod.ts` with your backend URL
5. Deploy!

---

## 📋 Environment Variables Checklist

### Backend (Set in Railway/Render/Heroku)

```env
PORT=3000
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=https://your-backend-url.com/api/auth/google/callback
GOOGLE_REFRESH_TOKEN=your_refresh_token
ACCOUNTS_SHEET_ID=your_accounts_sheet_id
INVENTORY_SHEET_ID=your_inventory_sheet_id
INVOICES_SHEET_ID=your_invoices_sheet_id
NODE_ENV=production
```

### Frontend (Update in code)

Edit `frontend/src/environments/environment.prod.ts`:
```typescript
apiUrl: 'https://your-backend-url.com/api'
```

---

## ✅ Post-Deployment Checklist

1. [ ] Backend deployed and accessible
2. [ ] Frontend deployed and accessible
3. [ ] Updated `environment.prod.ts` with backend URL
4. [ ] Updated Google OAuth redirect URI in Google Cloud Console
5. [ ] Tested API connection from frontend
6. [ ] Tested OAuth flow (if using)

---

## 🔗 Update Google OAuth Settings

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. APIs & Services → Credentials
3. Edit your OAuth 2.0 Client ID
4. Add to **Authorized redirect URIs**:
   ```
   https://your-backend-url.com/api/auth/google/callback
   ```

---

## 📚 Full Documentation

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions for all platforms.

