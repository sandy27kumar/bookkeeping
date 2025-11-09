const express = require('express');
const router = express.Router();
const { google } = require('googleapis');
const googleSheets = require('../config/googleSheets');

// Get Google OAuth URL
router.get('/google/url', async (req, res) => {
  try {
    const authUrl = await googleSheets.getAuthUrl();
    res.json({ authUrl });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Handle Google OAuth callback
router.get('/google/callback', async (req, res) => {
  try {
    const { code } = req.query;
    if (!code) {
      return res.status(400).json({ error: 'Authorization code not provided' });
    }

    const tokens = await googleSheets.getTokenFromCode(code);
    res.json({ 
      message: 'Authentication successful',
      tokens: {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Refresh access token
router.post('/refresh', async (req, res) => {
  try {
    const credentials = await googleSheets.refreshAccessToken();
    res.json({ 
      message: 'Token refreshed successfully',
      access_token: credentials.access_token
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get authenticated user info
router.get('/user', async (req, res) => {
  try {
    const oauth2 = googleSheets.oAuth2Client;
    if (!oauth2) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    // Get user info using OAuth2
    const oauth2Client = googleSheets.oAuth2Client;
    const oauth2Info = new google.auth.OAuth2Client();
    
    // Try to get token info
    try {
      const tokenInfo = await oauth2.getAccessToken();
      if (tokenInfo.token) {
        oauth2Info.setCredentials({ access_token: tokenInfo.token });
      }
    } catch (err) {
      // If access token is expired, try to refresh
      try {
        await googleSheets.refreshAccessToken();
        const tokenInfo = await oauth2.getAccessToken();
        if (tokenInfo.token) {
          oauth2Info.setCredentials({ access_token: tokenInfo.token });
        }
      } catch (refreshErr) {
        return res.status(401).json({ 
          error: 'Authentication failed',
          message: 'Please re-authenticate using /api/auth/google/url'
        });
      }
    }

    // Use Google People API to get user info
    const people = google.people({ version: 'v1', auth: oauth2Info });
    const userInfo = await people.people.get({
      resourceName: 'people/me',
      personFields: 'emailAddresses,names'
    });

    res.json({
      authenticated: true,
      email: userInfo.data.emailAddresses?.[0]?.value || 'Unknown',
      name: userInfo.data.names?.[0]?.displayName || 'Unknown',
      message: 'Make sure this account has access to your Google Sheets'
    });
  } catch (error) {
    // If People API fails, at least return that we're authenticated
    res.json({
      authenticated: true,
      email: 'Unable to retrieve (check permissions)',
      message: 'You are authenticated, but we cannot retrieve your email. Make sure the authenticated account has access to your spreadsheet.'
    });
  }
});

module.exports = router;


