# Deployment Guide

This guide covers how to deploy both the frontend (Angular) and backend (Node.js/Express) of the BookKeeping application.

## Table of Contents

1. [Backend Deployment](#backend-deployment)
   - [Railway](#railway)
   - [Render](#render)
   - [Heroku](#heroku)
   - [Vercel](#vercel-backend)
   - [DigitalOcean App Platform](#digitalocean-app-platform)

2. [Frontend Deployment](#frontend-deployment)
   - [Vercel](#vercel-frontend)
   - [Netlify](#netlify)
   - [Firebase Hosting](#firebase-hosting)
   - [GitHub Pages](#github-pages)

3. [Environment Variables](#environment-variables)

4. [Post-Deployment](#post-deployment)

---

## Backend Deployment

### Railway

**Railway** is a modern platform that makes it easy to deploy Node.js applications.

#### Steps:

1. **Sign up/Login** to [Railway](https://railway.app)

2. **Create a New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo" (recommended) or "Empty Project"

3. **Connect Your Repository**
   - If using GitHub, select your repository
   - Set the **Root Directory** to `backend`

4. **Configure Environment Variables**
   - Go to your project → Variables tab
   - Add all environment variables from `backend/env.example`:
     ```
     PORT=3000
     GOOGLE_CLIENT_ID=your_google_client_id
     GOOGLE_CLIENT_SECRET=your_google_client_secret
     GOOGLE_REDIRECT_URI=https://your-backend-url.railway.app/api/auth/google/callback
     GOOGLE_REFRESH_TOKEN=your_refresh_token
     ACCOUNTS_SHEET_ID=your_accounts_sheet_id
     INVENTORY_SHEET_ID=your_inventory_sheet_id
     INVOICES_SHEET_ID=your_invoices_sheet_id
     NODE_ENV=production
     ```

5. **Deploy**
   - Railway will automatically detect Node.js and deploy
   - Your backend will be available at `https://your-project.railway.app`

6. **Update Google OAuth Redirect URI**
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Update the authorized redirect URI to match your Railway URL

---

### Render

**Render** offers free tier hosting for Node.js applications.

#### Steps:

1. **Sign up/Login** to [Render](https://render.com)

2. **Create a New Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository

3. **Configure Service**
   - **Name**: `bookkeeping-backend`
   - **Environment**: `Node`
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm start`
   - **Root Directory**: `backend`

4. **Set Environment Variables**
   - Add all variables from `backend/env.example`
   - **Important**: Update `GOOGLE_REDIRECT_URI` to your Render URL:
     ```
     GOOGLE_REDIRECT_URI=https://your-service.onrender.com/api/auth/google/callback
     ```

5. **Deploy**
   - Click "Create Web Service"
   - Render will build and deploy automatically

---

### Heroku

**Heroku** is a popular platform for deploying Node.js apps.

#### Steps:

1. **Install Heroku CLI**
   ```bash
   # Download from https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Login to Heroku**
   ```bash
   heroku login
   ```

3. **Create Heroku App**
   ```bash
   cd backend
   heroku create your-app-name
   ```

4. **Set Environment Variables**
   ```bash
   heroku config:set GOOGLE_CLIENT_ID=your_google_client_id
   heroku config:set GOOGLE_CLIENT_SECRET=your_google_client_secret
   heroku config:set GOOGLE_REDIRECT_URI=https://your-app-name.herokuapp.com/api/auth/google/callback
   heroku config:set GOOGLE_REFRESH_TOKEN=your_refresh_token
   heroku config:set ACCOUNTS_SHEET_ID=your_accounts_sheet_id
   heroku config:set INVENTORY_SHEET_ID=your_inventory_sheet_id
   heroku config:set INVOICES_SHEET_ID=your_invoices_sheet_id
   heroku config:set NODE_ENV=production
   ```

5. **Deploy**
   ```bash
   git push heroku main
   ```

---

### Vercel (Backend)

**Vercel** supports serverless functions for Node.js.

#### Steps:

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   cd backend
   vercel
   ```

4. **Set Environment Variables**
   - Go to Vercel Dashboard → Your Project → Settings → Environment Variables
   - Add all required variables

**Note**: You may need to modify `server.js` to work with Vercel's serverless functions. Consider using Express with Vercel's serverless adapter.

---

### DigitalOcean App Platform

**DigitalOcean App Platform** provides easy deployment with automatic scaling.

#### Steps:

1. **Sign up** to [DigitalOcean](https://www.digitalocean.com)

2. **Create App**
   - Go to App Platform → Create App
   - Connect your GitHub repository

3. **Configure**
   - **Type**: Web Service
   - **Source Directory**: `backend`
   - **Build Command**: `npm install`
   - **Run Command**: `npm start`

4. **Set Environment Variables**
   - Add all variables from `backend/env.example`

5. **Deploy**
   - Click "Create Resources"

---

## Frontend Deployment

### Vercel (Frontend)

**Vercel** is excellent for Angular applications with automatic deployments.

#### Steps:

1. **Install Vercel CLI** (optional, can use web interface)
   ```bash
   npm i -g vercel
   ```

2. **Update Production Environment**
   - Edit `frontend/src/environments/environment.prod.ts`:
     ```typescript
     export const environment = {
       production: true,
       apiUrl: 'https://your-backend-url.com/api'
     };
     ```
   - Replace `your-backend-url.com` with your actual backend URL

3. **Deploy via Web Interface**
   - Go to [Vercel](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist/bookkeeping`
   - **Framework Preset**: Angular

4. **Set Environment Variables** (if needed)
   - Vercel Dashboard → Settings → Environment Variables
   - Add any build-time variables

5. **Deploy**
   - Vercel will automatically deploy on every push to main branch

---

### Netlify

**Netlify** provides excellent hosting for static sites with continuous deployment.

#### Steps:

1. **Sign up/Login** to [Netlify](https://www.netlify.com)

2. **Update Production Environment**
   - Edit `frontend/src/environments/environment.prod.ts` with your backend URL

3. **Deploy**
   - Go to "Add new site" → "Import an existing project"
   - Connect your GitHub repository
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `dist/bookkeeping`

4. **Configure Redirects**
   - The `netlify.toml` file is already configured
   - This ensures Angular routing works correctly

5. **Set Environment Variables** (if needed)
   - Site settings → Build & deploy → Environment variables

---

### Firebase Hosting

**Firebase Hosting** is Google's hosting solution with CDN.

#### Steps:

1. **Install Firebase CLI**
   ```bash
   npm install -g firebase-tools
   ```

2. **Login**
   ```bash
   firebase login
   ```

3. **Initialize Firebase**
   ```bash
   cd frontend
   firebase init hosting
   ```
   - Select your Firebase project
   - **Public directory**: `dist/bookkeeping`
   - **Single-page app**: Yes
   - **Overwrite index.html**: No

4. **Update Production Environment**
   - Edit `frontend/src/environments/environment.prod.ts` with your backend URL

5. **Build and Deploy**
   ```bash
   npm run build
   firebase deploy
   ```

---

### GitHub Pages

**GitHub Pages** provides free hosting for static sites.

#### Steps:

1. **Install Angular CLI** (if not already installed)
   ```bash
   npm install -g @angular/cli
   ```

2. **Install gh-pages**
   ```bash
   npm install --save-dev angular-cli-ghpages
   ```

3. **Update Production Environment**
   - Edit `frontend/src/environments/environment.prod.ts` with your backend URL

4. **Build and Deploy**
   ```bash
   cd frontend
   ng build --configuration production --base-href=/your-repo-name/
   npx angular-cli-ghpages --dir=dist/bookkeeping
   ```

5. **Enable GitHub Pages**
   - Go to your repository → Settings → Pages
   - Select `gh-pages` branch and `/ (root)` folder

---

## Environment Variables

### Backend Environment Variables

All backend environment variables should be set in your hosting platform:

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

### Frontend Environment Variables

Update `frontend/src/environments/environment.prod.ts`:

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://your-backend-url.com/api'
};
```

---

## Post-Deployment

### 1. Update Google OAuth Settings

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Navigate to APIs & Services → Credentials
3. Edit your OAuth 2.0 Client ID
4. Add your production URLs to:
   - **Authorized JavaScript origins**: `https://your-frontend-url.com`
   - **Authorized redirect URIs**: `https://your-backend-url.com/api/auth/google/callback`

### 2. Test Your Deployment

1. **Backend Health Check**
   ```
   GET https://your-backend-url.com/api/health
   ```

2. **Frontend**
   - Visit your frontend URL
   - Test API connectivity
   - Verify all features work

### 3. Set Up Custom Domains (Optional)

Most platforms allow you to add custom domains:
- **Backend**: Add domain in your hosting platform settings
- **Frontend**: Add domain and configure DNS records

### 4. Enable HTTPS

Most platforms provide HTTPS automatically, but ensure:
- SSL certificates are active
- All HTTP requests redirect to HTTPS

---

## Recommended Deployment Combinations

### Option 1: Free Tier (Recommended for Start)
- **Backend**: Railway or Render (free tier available)
- **Frontend**: Vercel or Netlify (free tier available)

### Option 2: Production Ready
- **Backend**: Railway or DigitalOcean App Platform
- **Frontend**: Vercel or Netlify

### Option 3: All-in-One
- **Backend**: Railway
- **Frontend**: Vercel
- Both have excellent GitHub integration

---

## Troubleshooting

### Backend Issues

1. **CORS Errors**
   - Ensure `cors()` middleware is enabled in `server.js`
   - Add your frontend URL to CORS whitelist if needed

2. **Environment Variables Not Loading**
   - Verify all variables are set in hosting platform
   - Check variable names match exactly (case-sensitive)

3. **Google OAuth Not Working**
   - Verify redirect URI matches exactly
   - Check refresh token is valid
   - Ensure OAuth consent screen is configured

### Frontend Issues

1. **API Connection Errors**
   - Verify `environment.prod.ts` has correct backend URL
   - Check CORS settings on backend
   - Ensure backend is running and accessible

2. **Routing Not Working**
   - Verify redirect rules are configured (Netlify, Vercel)
   - Check base href in `angular.json`

3. **Build Errors**
   - Check Node.js version compatibility
   - Verify all dependencies are installed
   - Review build logs for specific errors

---

## Continuous Deployment

Most platforms support automatic deployments:

1. **Connect GitHub Repository**
2. **Configure Build Settings**
3. **Enable Auto-Deploy** on push to main branch
4. **Set Up Branch Previews** (optional)

---

## Security Checklist

- [ ] All environment variables are set (never commit `.env` files)
- [ ] HTTPS is enabled on both frontend and backend
- [ ] CORS is properly configured
- [ ] Google OAuth redirect URIs are updated
- [ ] API endpoints are protected (if needed)
- [ ] Rate limiting is configured (if needed)

---

## Support

For platform-specific issues, refer to:
- [Railway Docs](https://docs.railway.app)
- [Render Docs](https://render.com/docs)
- [Vercel Docs](https://vercel.com/docs)
- [Netlify Docs](https://docs.netlify.com)
- [Heroku Docs](https://devcenter.heroku.com)

