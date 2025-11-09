const { google } = require('googleapis');
require('dotenv').config();

class GoogleSheetsService {
  constructor() {
    this.oAuth2Client = null;
    this.sheets = null;
    this.initializeAuth();
  }

  initializeAuth() {
    const oAuth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    // Set refresh token if available
    if (process.env.GOOGLE_REFRESH_TOKEN) {
      oAuth2Client.setCredentials({
        refresh_token: process.env.GOOGLE_REFRESH_TOKEN
      });
    }

    this.oAuth2Client = oAuth2Client;
    this.sheets = google.sheets({ version: 'v4', auth: oAuth2Client });
  }

  async getAuthUrl() {
    const scopes = [
      'https://www.googleapis.com/auth/spreadsheets',
      'https://www.googleapis.com/auth/drive.file',
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile'
    ];

    return this.oAuth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent'
    });
  }

  async getTokenFromCode(code) {
    const { tokens } = await this.oAuth2Client.getToken(code);
    this.oAuth2Client.setCredentials(tokens);
    return tokens;
  }

  async refreshAccessToken() {
    try {
      const { credentials } = await this.oAuth2Client.refreshAccessToken();
      this.oAuth2Client.setCredentials(credentials);
      return credentials;
    } catch (error) {
      console.error('Error refreshing access token:', error);
      throw error;
    }
  }

  // Generic method to read data from a sheet
  async readSheet(sheetId, range) {
    try {
      if (!sheetId) {
        throw new Error('Spreadsheet ID is required');
      }
      const response = await this.sheets.spreadsheets.values.get({
        spreadsheetId: sheetId,
        range: range
      });
      return response.data.values || [];
    } catch (error) {
      console.error('Error reading sheet:', error);
      // Enhance error message with Google API error details
      if (error.response?.data?.error) {
        const apiError = error.response.data.error;
        const enhancedError = new Error(apiError.message || error.message);
        enhancedError.response = error.response;
        throw enhancedError;
      }
      throw error;
    }
  }

  // Generic method to write data to a sheet
  async writeSheet(sheetId, range, values) {
    try {
      await this.sheets.spreadsheets.values.update({
        spreadsheetId: sheetId,
        range: range,
        valueInputOption: 'USER_ENTERED',
        resource: {
          values: values
        }
      });
      return { success: true };
    } catch (error) {
      console.error('Error writing to sheet:', error);
      throw error;
    }
  }

  // Generic method to append data to a sheet
  async appendSheet(sheetId, range, values) {
    try {
      const response = await this.sheets.spreadsheets.values.append({
        spreadsheetId: sheetId,
        range: range,
        valueInputOption: 'USER_ENTERED',
        insertDataOption: 'INSERT_ROWS',
        resource: {
          values: values
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error appending to sheet:', error);
      throw error;
    }
  }

  // Generic method to clear a range in a sheet
  async clearSheet(sheetId, range) {
    try {
      await this.sheets.spreadsheets.values.clear({
        spreadsheetId: sheetId,
        range: range
      });
      return { success: true };
    } catch (error) {
      console.error('Error clearing sheet:', error);
      throw error;
    }
  }

  // Method to get all rows from a sheet
  async getAllRows(sheetId, sheetName = 'Sheet1') {
    try {
      const data = await this.readSheet(sheetId, `${sheetName}!A:Z`);
      if (data.length === 0) return [];
      
      const headers = data[0];
      const rows = data.slice(1).map(row => {
        const obj = {};
        headers.forEach((header, index) => {
          obj[header] = row[index] || '';
        });
        return obj;
      });
      return rows;
    } catch (error) {
      console.error('Error getting all rows:', error);
      throw error;
    }
  }

  // Method to find a row by ID
  async findRowById(sheetId, sheetName, idColumn, id) {
    try {
      const rows = await this.getAllRows(sheetId, sheetName);
      return rows.find(row => row[idColumn] === id.toString());
    } catch (error) {
      console.error('Error finding row:', error);
      throw error;
    }
  }

  // Method to update a row by ID
  async updateRowById(sheetId, sheetName, idColumn, id, updatedData) {
    try {
      const data = await this.readSheet(sheetId, `${sheetName}!A:Z`);
      if (data.length === 0) throw new Error('Sheet is empty');

      const headers = data[0];
      const idIndex = headers.indexOf(idColumn);
      if (idIndex === -1) throw new Error(`Column ${idColumn} not found`);

      // Find the row index
      let rowIndex = -1;
      for (let i = 1; i < data.length; i++) {
        if (data[i][idIndex] === id.toString()) {
          rowIndex = i + 1; // +1 because sheets are 1-indexed
          break;
        }
      }

      if (rowIndex === -1) throw new Error(`Row with ${idColumn} ${id} not found`);

      // Prepare updated row
      const updatedRow = headers.map(header => {
        return updatedData[header] !== undefined ? updatedData[header] : '';
      });

      // Update the row
      await this.writeSheet(sheetId, `${sheetName}!${rowIndex}:${rowIndex}`, [updatedRow]);
      return { success: true };
    } catch (error) {
      console.error('Error updating row:', error);
      throw error;
    }
  }

  // Method to delete a row by ID
  async deleteRowById(sheetId, sheetName, idColumn, id) {
    try {
      const data = await this.readSheet(sheetId, `${sheetName}!A:Z`);
      if (data.length === 0) throw new Error('Sheet is empty');

      const headers = data[0];
      const idIndex = headers.indexOf(idColumn);
      if (idIndex === -1) throw new Error(`Column ${idColumn} not found`);

      // Find the row index
      let rowIndex = -1;
      for (let i = 1; i < data.length; i++) {
        if (data[i][idIndex] === id.toString()) {
          rowIndex = i + 1; // +1 because sheets are 1-indexed
          break;
        }
      }

      if (rowIndex === -1) throw new Error(`Row with ${idColumn} ${id} not found`);

      // Get the sheet ID for the sheet name
      const sheetIdForDelete = await this.getSheetId(sheetId, sheetName);
      if (!sheetIdForDelete) {
        throw new Error(`Sheet ${sheetName} not found`);
      }

      // Delete the row using batchUpdate
      await this.sheets.spreadsheets.batchUpdate({
        spreadsheetId: sheetId,
        resource: {
          requests: [{
            deleteDimension: {
              range: {
                sheetId: sheetIdForDelete,
                dimension: 'ROWS',
                startIndex: rowIndex - 1,
                endIndex: rowIndex
              }
            }
          }]
        }
      });

      return { success: true };
    } catch (error) {
      console.error('Error deleting row:', error);
      throw error;
    }
  }

  // Helper method to get sheet ID by name
  async getSheetId(spreadsheetId, sheetName) {
    try {
      const response = await this.sheets.spreadsheets.get({
        spreadsheetId: spreadsheetId
      });
      const sheet = response.data.sheets.find(s => s.properties.title === sheetName);
      return sheet ? sheet.properties.sheetId : null;
    } catch (error) {
      console.error('Error getting sheet ID:', error);
      throw error;
    }
  }

  // Method to list all sheets in a spreadsheet
  async listSheets(spreadsheetId) {
    try {
      if (!spreadsheetId) {
        throw new Error('Spreadsheet ID is required');
      }
      const response = await this.sheets.spreadsheets.get({
        spreadsheetId: spreadsheetId
      });
      const sheets = response.data.sheets.map(sheet => ({
        title: sheet.properties.title,
        sheetId: sheet.properties.sheetId,
        index: sheet.properties.index
      }));
      return {
        spreadsheetId: spreadsheetId,
        spreadsheetTitle: response.data.properties?.title || 'Unknown',
        sheets: sheets
      };
    } catch (error) {
      console.error('Error listing sheets:', error);
      throw error;
    }
  }
}

module.exports = new GoogleSheetsService();

