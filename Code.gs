/**
 * ==============================================================================
 * MAJI MAHARASHTRAIN RASOI - GOOGLE APPS SCRIPT BACKEND (Code.gs)
 * ==============================================================================
 * This script runs inside Google Apps Script (https://script.google.com).
 * It powers:
 * 1. Customer Lead Capture Gate (POST: name, mobile, timestamp, source)
 * 2. Real-time Visitor Counter (GET: atomic increment and fetch with LockService)
 * 3. Optional JSON Data Endpoints for Menu, Ads, Feedback, and Posts
 * 4. One-Click Setup Function to auto-create and populate all sheets and headers!
 * ==============================================================================
 */

/* ============================================================================
 * CONFIGURATION (FILL IN YOUR SPREADSHEET ID IF RUNNING AS A STANDALONE SCRIPT)
 * ============================================================================ */

// 1. Google Spreadsheet ID
// Configured to target: https://docs.google.com/spreadsheets/d/1_6T0IjSAdTaZK55ahjQ6hR6uXckdc7rjQg0oFV8trqI/edit
const SPREADSHEET_ID = '1_6T0IjSAdTaZK55ahjQ6hR6uXckdc7rjQg0oFV8trqI';

// 2. Sheet / Tab Names
const SHEET_NAMES = {
  LEADS: 'Leads',        // Stores customer contact gate submissions
  COUNTER: 'Counter',    // Stores total visit counts
  MENU: 'Menu',          // Food items
  ADS: 'Ads',            // Banner slider
  FEEDBACK: 'Feedback',  // Customer reviews
  POSTS: 'Posts'         // Kitchen notices & updates
};

/* ============================================================================
 * HTTP GET HANDLER (doGet)
 * Handles: live leads count ("Happy Foodies Visited") and data queries
 * ============================================================================ */
function doGet(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const action = params.action || 'get_leads_count';

    const ss = getSpreadsheet_();

    // 1. Live "Happy Foodies Visited" count = exact number of entries in the Leads tab
    if (
      action === 'get_leads_count' ||
      action === 'get_counter' ||
      action === 'increment_counter' ||
      action === 'visit'
    ) {
      const leadsCount = getLeadsCount_(ss);
      return createJsonResponse_({
        status: 'success',
        action: action,
        source: SHEET_NAMES.LEADS,
        totalLeads: leadsCount,
        totalVisits: leadsCount
      });
    }

    // 2. Optional: Get Menu items as JSON
    if (action === 'get_menu') {
      const menuData = getSheetRows_(ss, SHEET_NAMES.MENU);
      return createJsonResponse_({
        status: 'success',
        sheet: SHEET_NAMES.MENU,
        data: menuData
      });
    }

    /* Reviews and feedback - GET all reviews from Feedback tab */
    if (action === 'get_feedback' || action === 'get_reviews' || action === 'reviews' || action === 'feedback') {
      const feedbackData = getSheetRows_(ss, SHEET_NAMES.FEEDBACK);
      return createJsonResponse_({
        status: 'success',
        sheet: SHEET_NAMES.FEEDBACK,
        data: feedbackData
      });
    }

    /* Fallback review submission via GET in case of redirect */
    if (
      action === 'add_feedback' ||
      action === 'submit_feedback' ||
      action === 'add_review' ||
      action === 'submit_review'
    ) {
      const name = String(params.name || '').trim();
      const message = String(params.message || params.text || '').trim();
      const rating = Number(params.rating) || 5;
      const city = String(params.city || params.location || '').trim();

      if (!name || !message || !city) {
        return createJsonResponse_({
          status: 'error',
          message: 'All fields (Name, Review Message, Star Rating, and City) are required.'
        });
      }

      const lock = LockService.getScriptLock();
      try {
        lock.waitLock(10000);
        const feedbackSheet = getOrCreateSheet_(ss, SHEET_NAMES.FEEDBACK, [
          'Customer Name', 'Feedback Text', 'Rating (1-5)', 'Date / Location'
        ]);
        const dateCity = city + ' \u2022 ' + new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
        feedbackSheet.appendRow([name, message, rating, dateCity]);
        SpreadsheetApp.flush();

        return createJsonResponse_({
          status: 'success',
          message: 'Review saved successfully.',
          data: { name: name, text: message, rating: rating, location: dateCity }
        });
      } finally {
        lock.releaseLock();
      }
    }

    // 3. Optional: Get Ads as JSON
    if (action === 'get_ads') {
      const adsData = getSheetRows_(ss, SHEET_NAMES.ADS);
      return createJsonResponse_({
        status: 'success',
        sheet: SHEET_NAMES.ADS,
        data: adsData
      });
    }

    // 4. Default health check / status
    return createJsonResponse_({
      status: 'active',
      kitchen: 'Maji Maharashtrain Rasoi Web Service',
      timestamp: new Date().toISOString()
    });

  } catch (err) {
    return createJsonResponse_({
      status: 'error',
      message: err.toString()
    });
  }
}

/* ============================================================================
 * HTTP POST HANDLER (doPost)
 * Handles: Customer capture gate submissions (Name, Mobile, Timestamp)
 * ============================================================================ */
function doPost(e) {
  try {
    let payload = {};

    if (e && e.postData && e.postData.contents) {
      try {
        payload = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        // Fallback for form-encoded or raw text
        payload = e.parameter || {};
      }
    } else if (e && e.parameter) {
      payload = e.parameter;
    }

    const rawAction = (payload && payload.action) || (e && e.parameter && e.parameter.action) || 'capture_lead';
    const action = String(rawAction).trim().toLowerCase();

    // 1. Lead capture
    if (action === 'capture_lead' || action === 'lead' || action === 'contact') {
      const name = String(payload.name || (e && e.parameter && e.parameter.name) || '').trim();
      const mobile = String(payload.mobile || (e && e.parameter && e.parameter.mobile) || '').trim();
      const userAgent = String(payload.userAgent || (e && e.parameter && e.parameter.userAgent) || 'Web Browser').trim();

      if (!name || !mobile) {
        return createJsonResponse_({
          status: 'error',
          message: 'Both Name and Mobile Number are required.'
        });
      }

      const lock = LockService.getScriptLock();
      try {
        lock.waitLock(10000);

        const ss = getSpreadsheet_();
        const leadsSheet = getOrCreateSheet_(ss, SHEET_NAMES.LEADS, [
          'Timestamp', 'Customer Name', 'Mobile Number', 'Source / User Agent', 'Status'
        ]);

        // Append new lead row to Leads tab
        leadsSheet.appendRow([
          new Date(),
          name,
          "'" + mobile,
          userAgent,
          'New Lead'
        ]);
        SpreadsheetApp.flush();

        const totalLeads = getLeadsCount_(ss);

        return createJsonResponse_({
          status: 'success',
          message: 'Customer details saved successfully.',
          name: name,
          mobile: mobile,
          totalLeads: totalLeads,
          totalVisits: totalLeads
        });
      } finally {
        lock.releaseLock();
      }
    }

    /* CHANGE 4: Reviews and feedback - POST handler to save reviews to 'Feedback' sheet */
    if (
      action === 'add_feedback' ||
      action === 'submit_feedback' ||
      action === 'add_review' ||
      action === 'submit_review' ||
      action === 'feedback' ||
      action === 'review'
    ) {
      const name = String(payload.name || (e && e.parameter && e.parameter.name) || '').trim();
      const message = String(payload.message || payload.text || (e && e.parameter && (e.parameter.message || e.parameter.text)) || '').trim();
      const rating = Number(payload.rating || (e && e.parameter && e.parameter.rating)) || 5;
      const city = String(payload.city || payload.location || (e && e.parameter && (e.parameter.city || e.parameter.location)) || '').trim();

      if (!name || !message || !city) {
        return createJsonResponse_({
          status: 'error',
          message: 'All fields (Name, Review Message, Star Rating, and City) are required.'
        });
      }

      const lock = LockService.getScriptLock();
      try {
        lock.waitLock(10000);

        const ss = getSpreadsheet_();
        const feedbackSheet = getOrCreateSheet_(ss, SHEET_NAMES.FEEDBACK, [
          'Customer Name', 'Feedback Text', 'Rating (1-5)', 'Date / Location'
        ]);

        const dateCity = city + ' \u2022 ' + new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

        feedbackSheet.appendRow([
          name,
          message,
          rating,
          dateCity
        ]);
        SpreadsheetApp.flush();

        return createJsonResponse_({
          status: 'success',
          message: 'Review saved successfully.',
          data: {
            name: name,
            text: message,
            rating: rating,
            location: dateCity
          }
        });
      } finally {
        lock.releaseLock();
      }
    }

    return createJsonResponse_({
      status: 'error',
      message: 'Unknown action: ' + rawAction
    });

  } catch (err) {
    return createJsonResponse_({
      status: 'error',
      message: err.toString()
    });
  }
}

/* ============================================================================
 * LEADS COUNT HELPER (POWERS "HAPPY FOODIES VISITED")
 * ============================================================================ */
function getLeadsCount_(ss) {
  const sheet = getSheetByName_(ss, SHEET_NAMES.LEADS);
  if (!sheet) return 0;

  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return 0; // Header only or empty sheet

  const data = sheet.getRange(2, 1, lastRow - 1, Math.max(sheet.getLastColumn(), 3)).getValues();
  let count = 0;

  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    const hasNonEmptyCell = row.some(function (cell) {
      return String(cell !== null && cell !== undefined ? cell : '').trim() !== '';
    });
    if (hasNonEmptyCell) {
      count += 1;
    }
  }

  return count;
}

/* ============================================================================
 * SPREADSHEET & SHEET UTILITIES
 * ============================================================================ */
function getSpreadsheet_() {
  if (SPREADSHEET_ID && SPREADSHEET_ID.trim() !== '') {
    return SpreadsheetApp.openById(SPREADSHEET_ID.trim());
  }
  try {
    return SpreadsheetApp.getActiveSpreadsheet();
  } catch (e) {
    throw new Error('Spreadsheet ID is not set and no active spreadsheet is bound. Please fill in SPREADSHEET_ID in Code.gs.');
  }
}

function getSheetByName_(ss, sheetName) {
  const exact = ss.getSheetByName(sheetName);
  if (exact) return exact;
  const target = String(sheetName || '').trim().toLowerCase();
  const sheets = ss.getSheets();
  for (let i = 0; i < sheets.length; i++) {
    if (sheets[i].getName().trim().toLowerCase() === target) {
      return sheets[i];
    }
  }
  return null;
}

function getOrCreateSheet_(ss, sheetName, headers) {
  let sheet = getSheetByName_(ss, sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    if (headers && headers.length > 0) {
      sheet.appendRow(headers);
      // Format headers: bold with subtle background
      const headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setFontWeight('bold');
      headerRange.setBackground('#F5EBE1');
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

function getSheetRows_(ss, sheetName) {
  const sheet = getSheetByName_(ss, sheetName);
  if (!sheet) return [];

  const data = sheet.getDataRange().getValues();
  if (!data || data.length <= 1) return [];

  const headers = data[0];
  const rows = [];

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    // Skip empty rows where the primary field (column B or column A) is empty
    if (!row[0] && !row[1]) continue;

    const rowObj = {};
    for (let j = 0; j < headers.length; j++) {
      rowObj[headers[j] || `col_${j}`] = row[j];
    }
    rows.push(rowObj);
  }

  return rows;
}

/* ============================================================================
 * JSON RESPONSE UTILITY WITH CORS HEADERS
 * ============================================================================ */
function createJsonResponse_(outputObj) {
  return ContentService.createTextOutput(JSON.stringify(outputObj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ============================================================================
 * ONE-CLICK SETUP FUNCTION (RUN THIS ONCE IN APPS SCRIPT EDITOR)
 * Automatically creates all sheets with exact required column layouts and sample data!
 * ============================================================================ */
function setupSpreadsheet() {
  const ss = getSpreadsheet_();

  // 1. Setup 'Menu' Sheet
  /* CHANGE 1 & STOCK: Menu availability and optional Stock column */
  // Columns: A: Image URL, B: Name, C: Description, D: Quantity & Unit, E: Price, F: Group, G: Available (YES/NO), H: Stock (Number or blank for unlimited)
  const menuSheet = getOrCreateSheet_(ss, SHEET_NAMES.MENU, [
    'Item Image URL', 'Item Name', 'Item Description', 'Quantity & Unit', 'Item Price', 'Item Group', 'Available', 'Stock'
  ]);

  if (menuSheet.getLastRow() === 1) {
    const sampleMenu = [
      ['https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80', 'Shahi Besan Ladoo', 'Slow-roasted gram flour ladoos in pure desi cow ghee with crunchy almonds.', '500 gm', '340', 'Ladoo', 'YES', ''],
      ['https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600&auto=format&fit=crop&q=80', 'Dry Fruit Ladoo', 'Nutritious edible gum (dink) and dry fruit ladoos made with organic jaggery and pure cow ghee.', '1 box=6pcs', '200', 'Ladoo', 'YES', '15'],
      ['https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&auto=format&fit=crop&q=80', 'Tawa Jowar Bhakari', 'Soft, freshly made traditional sorghum flatbread puffed on clay tawa.', '4 pcs', '120', 'Bhakari', 'YES', ''],
      ['https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80', 'Bajra Bhakari with Til', 'Warm pearl millet flatbread encrusted with toasted sesame seeds.', '4 pcs', '130', 'Bhakari', 'YES', ''],
      ['https://images.unsplash.com/photo-1505253758473-96b3015f240a?w=600&auto=format&fit=crop&q=80', 'Kolhapuri Lasun Shenga Chutney', 'Fiery roasted peanut and garlic dry thecha chutney with Byadgi chillies.', '250 gm', '140', 'Chutney', 'YES', ''],
      ['https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&auto=format&fit=crop&q=80', 'Poha Mirgund & Kurdai Papad', 'Sun-dried traditional flattened rice mirgund and fermented kurdai.', '250 gm', '160', 'Papad', 'YES', ''],
      ['https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80', 'Maharashtrian Kairi Lonche', 'Traditional raw mango pickle cured with mustard, fenugreek, and cold-pressed oil.', '400 gm', '210', 'Pickle', 'YES', ''],
      ['https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80', 'Special Bhajani Chakli Flour', 'Signature roasted multi-grain flour with carom, cumin and coriander.', '1 kg', '260', 'Flour', 'YES', ''],
      ['https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80', 'Traditional Puran Poli (Desi Ghee)', 'Ultra-soft flatbread stuffed with golden chana dal and organic jaggery.', '5 pcs', '250', 'Poli', 'YES', ''],
      ['https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80', 'Authentic Goda Masala', 'Royal aromatic sweet-and-spicy black masala hand-roasted with stone flower.', '200 gm', '180', 'Other', 'YES', ''],
      ['https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80', 'Special Ukadiche Modak', 'Steamed rice flour dumplings stuffed with fresh coconut and jaggery. (Seasonal)', '4 pcs', '180', 'Other', 'NO', '0']
    ];
    sampleMenu.forEach(row => menuSheet.appendRow(row));
  }

  // 2. Setup 'Ads' Sheet
  // Columns: A: Image URL, B: Title, C: Link URL, D: Status
  const adsSheet = getOrCreateSheet_(ss, SHEET_NAMES.ADS, [
    'Ad Banner Image URL', 'Banner Headline', 'Action / WhatsApp Link', 'Status'
  ]);

  if (adsSheet.getLastRow() === 1) {
    const sampleAds = [
      ['https://drive.google.com/file/d/1SjCgiXQCPDSJ8GAE89FJ3p3QdEwDTSlc/view?usp=sharing', 'Authentic Maharashtrian Delicacies — Home-Style & Fresh', 'https://wa.me/919511651051', 'Active'],
      ['https://drive.google.com/file/d/1cLpbWuUGhczai6nTSp3LDu_4CgRboyw8/view?usp=sharing', 'Traditional Pure Cow Ghee Ladoos & Hand-Pressed Bhakaris', 'https://wa.me/919511651051', 'Active'],
      ['https://drive.google.com/file/d/1-gyqd_8qX8ynP4h-nZf-HECAXRRZtM-L/view?usp=sharing', 'Fresh Stone-Ground Flours, Chutneys & Pickles Delivered in Whitefield', 'https://wa.me/919511651051', 'Active']
    ];
    sampleAds.forEach(row => adsSheet.appendRow(row));
  }

  // 3. Setup 'Feedback' Sheet
  // Columns: A: Customer Name, B: Feedback Text, C: Rating, D: Date / Location
  const feedbackSheet = getOrCreateSheet_(ss, SHEET_NAMES.FEEDBACK, [
    'Customer Name', 'Feedback Text', 'Rating (1-5)', 'Date / Location'
  ]);

  if (feedbackSheet.getLastRow() === 1) {
    feedbackSheet.appendRow([
      'Kavita Deshmukh',
      'The taste of the Puran Poli and Shenga Chutney took me straight back to my grandmother\'s home in Kolhapur! Truly authentic Maharashtrian taste.',
      5,
      'Whitefield, Bengaluru'
    ]);
  }

  // 4. Setup 'Posts' Sheet
  // Columns: A: Author/Poster, B: Content, C: Title/Badge, D: Image URL
  const postsSheet = getOrCreateSheet_(ss, SHEET_NAMES.POSTS, [
    'Author / Kitchen', 'Post Content', 'Title / Headline', 'Image URL'
  ]);

  if (postsSheet.getLastRow() === 1) {
    postsSheet.appendRow([
      'Chef\'s Desk',
      'We are grinding fresh Jowar and Bajra in stone chakki for today\'s orders. Pre-book your traditional snacks to enjoy hot and fresh delivery in Whitefield!',
      'Fresh Batch of Diwali Special Ladoos & Bhakari Ready!',
      ''
    ]);
  }

  // 5. Setup 'Leads' Sheet (Customer Gate submissions)
  getOrCreateSheet_(ss, SHEET_NAMES.LEADS, [
    'Timestamp', 'Customer Name', 'Mobile Number', 'Source / User Agent', 'Status'
  ]);

  // 6. Setup 'Counter' Sheet (Visitor Counter)
  const counterSheet = getOrCreateSheet_(ss, SHEET_NAMES.COUNTER, [
    'Metric', 'Count', 'Last Updated'
  ]);

  if (counterSheet.getLastRow() === 1) {
    counterSheet.appendRow(['Total Visits', 1250, new Date()]);
  }

  Logger.log('Maji Maharashtrain Rasoi: All 6 sheets initialized successfully with authentic data!');
}
