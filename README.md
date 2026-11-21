# Maji Maharashtrain Rasoi (माझी महाराष्ट्रीयन रसोई)
### Production-Ready Single-Page Website for Home-Style Cloud Kitchen

A complete, mobile-responsive, high-performance single-page website for the cloud kitchen **"Maji Maharashtrain Rasoi"** (Whitefield, Bengaluru). Built with semantic HTML5, modern CSS3, vanilla JavaScript, and Google Apps Script integration.

---

## 🌟 Key Features

1. **Customer Capture Gate (First Visit Only)**
   - Modal overlay prompts new visitors for their **Full Name** and **Mobile Number** before revealing the menu.
   - Saves lead data directly to your Google Spreadsheet via Google Apps Script (`doPost`).
   - Persists state in `localStorage` so returning visitors skip the gate automatically.
   - Includes real-time validation and a one-click test reset button in the footer.

2. **Promotional Ads Slider**
   - Auto-advancing banner slider (advances every 5 seconds).
   - Manual next/prev arrow controls and interactive dot indicators.
   - Touch-swipe support for mobile phones.
   - Dynamically loaded from the spreadsheet `Ads` tab and auto-refreshed every 30 minutes without page reloads.

3. **Live Visitor Counter**
   - Counts real visitor sessions using atomic script locks in Google Apps Script.
   - Displays formatted count (e.g. `👥 Happy Foodies Visited: 1,251`).

4. **Home-Style Menu & Touch Filters**
   - Loaded directly from the spreadsheet `Menu` tab.
   - Touch-friendly horizontal category filter bar:
     - **All Items**
     - **Ladoo**
     - **Bhakari**
     - **Chutney**
     - **Papad**
     - **Pickle**
     - **Flour**
     - **Poli**
     - **Other**
   - Real-time count badges on each category chip.
   - Direct **"Order on WhatsApp"** button on every dish card pre-populating item name, quantity, and price.

5. **Customer Feedback & Kitchen Notice**
   - Real customer quote loaded dynamically from the `Feedback` tab.
   - Kitchen announcements, daily specials, and notices loaded from the `Posts` tab.

6. **UPI Payment Section**
   - Supported UPI App row: **Google Pay**, **PhonePe**, **Paytm**, **BHIM UPI**, **Amazon Pay**.
   - Two distinct payment cards with QR codes and one-click copy buttons:
     - **Payment 1**: QR Code, Number `9511651051`, UPI ID `9511651051@naviaxis`, Name **KIRAN BALU DESAI**.
     - **Payment 2**: QR Code, Number `8668363143`, UPI ID `8668363143@naviaxis`, Name **LINGRAJ NAYKODE**.
   - Mobile `upi://pay` deep link and WhatsApp payment screenshot confirmation link.

7. **Footer & Compliance**
   - Social links: **YouTube**, **Instagram**, **Ownly**, **WhatsApp**.
   - Contact numbers: **+91 95116 51051** & **+91 86683 63143**.
   - Address: **Whitefield, Bengaluru - 560066**.
   - Operating Hours: **7:00 AM – 10 PM (All Days)**.
   - FSSAI License No: **21226009002278**.

---

## 📁 File Structure

```text
Maji_Maharashtrain_Rasoi/
├── index.html        # Semantic, accessible HTML markup
├── styles.css        # Mobile-first CSS with warm culinary theme tokens
├── script.js         # Vanilla JS application logic, gviz parser, and slider
├── Code.gs           # Google Apps Script backend (lead capture & counter)
└── README.md         # Deployment & configuration documentation
```

---

## ⚙️ Setup & Configuration Guide

All configurable values are clearly marked at the top of `script.js` (lines 18–48) and `Code.gs` (lines 20–35).

### 1. Google Spreadsheet Setup

1. Create a new Google Spreadsheet at [sheets.google.com](https://sheets.google.com).
2. Title it `Maji Maharashtrain Rasoi Database`.
3. Open **Extensions** > **Apps Script** from the top menu of your Google Sheet.
4. Delete any code in `Code.gs` and paste the contents of the provided `Code.gs` file.
5. In the Apps Script toolbar, select the function **`setupSpreadsheet`** and click **Run**.
   - *This automatically creates all 6 required sheets (`Menu`, `Ads`, `Feedback`, `Posts`, `Leads`, `Counter`), formats headers, and populates initial authentic data!*
6. Click **Deploy** > **New Deployment**:
   - Select type: **Web App**
   - Description: `Maji Maharashtrain Rasoi API v1`
   - Execute as: **Me** (`your-email@gmail.com`)
   - Who has access: **Anyone** *(Crucial for public website access)*
   - Click **Deploy** and copy the **Web App URL** (e.g. `https://script.google.com/macros/s/AKfycb.../exec`).
7. In Google Sheets, click the **Share** button in the top right:
   - Change General access to: **Anyone with the link** -> **Viewer**.
   - Copy your Spreadsheet ID from the browser URL:
     `https://docs.google.com/spreadsheets/d/`**`1a2b3c4d5e6f7g8h...`**`/edit`

---

### 2. Configured Values

Your files have already been updated with your links:

```javascript
const CONFIG = {
  // 1. Google Apps Script Web App URL (Deployment ID: AKfycbw-d9b3VbEJ3DViQjeQaQ22dl5O_J2zntHAu_OHRXtx7SEZAdSSBS3hQaaPG913FCEP):
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbw-d9b3VbEJ3DViQjeQaQ22dl5O_J2zntHAu_OHRXtx7SEZAdSSBS3hQaaPG913FCEP/exec',

  // 2. Google Spreadsheet ID:
  SPREADSHEET_ID: '1_6T0IjSAdTaZK55ahjQ6hR6uXckdc7rjQg0oFV8trqI',

  // 3. Tab names (matches setupSpreadsheet in Code.gs):
  SHEETS: {
    MENU: 'Menu',
    ADS: 'Ads',
    FEEDBACK: 'Feedback',
    POSTS: 'Posts'
  },

  // 4. Brand Logo Image URL:
  LOGO_URL: 'https://drive.google.com/file/d/1bH_GtIO5iACIYWatW3z-oz0LZNu24tbU/view?usp=sharing',

  // 5. Social media URLs:
  YOUTUBE_URL: 'https://youtube.com/@maharashtrainrasoi?si=QMTWhfCEomcEydnT',
  INSTAGRAM_URL: 'https://www.instagram.com/maharashtrain_rasoi?cplk=MXQ1eWhuMTJvd281Yw==',
  OWNLY_PAGE_URL: 'https://ownly.food/app/brand/BR438593',
  WHATSAPP_NUMBER: '919511651051',

  // 6. Payment QR Code Google Drive Images:
  PAYMENT_QR_1: 'https://drive.google.com/file/d/14fPultvNkRfT4yyyROG1RLWMf1D_8Bh9/view?usp=sharing',
  PAYMENT_QR_2: 'https://drive.google.com/file/d/17SPbxyTvrD1pBSB9N3vrysDoujmkAmjJ/view?usp=sharing',

  // 7. Optional custom payment app logo paths (leave empty to use crisp inline SVG vector logos):
  PAYMENT_APP_LOGOS: {
    GPAY: '',
    PHONEPE: '',
    PAYTM: '',
    BHIM: '',
    AMAZON_PAY: ''
  }
};
```

---

### 3. Google Spreadsheet Column Layouts

| Sheet Tab | Column A | Column B | Column C | Column D | Column E | Column F | Column G |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`Menu`** | Item Image URL | Item Name | Item Description | Quantity & Unit *(Variant: e.g. 1 box=6pcs, 500 gm, 4 pcs)* | Item Price *(e.g. 200, 340)* | Item Group *(Ladoo, Bhakari, Chutney, Papad, Pickle, Flour, Poli, Other)* | **Available** *(YES / NO)* |
| **`Ads`** | Banner Image URL | Headline / Caption | WhatsApp / Action Link | Status *(Active / Inactive)* | — | — | — |
| **`Feedback`**| Customer Name | Feedback Text | Rating *(1 to 5)* | Date / City *(e.g. Whitefield, Bengaluru)* | — | — | — |
| **`Posts`** | Author / Kitchen | Post Content | Title / Badge | Optional Image URL | — | — | — |
| **`Leads`** | Timestamp | Customer Name | Mobile Number | Source / Device | Status | — | — |
| **`Counter`** | Metric | Count *(e.g. 1250)*| Last Updated | — | — | — | — |

*Notes:*
- **Menu Availability (Change 1)**: Column G (`Available`) can be set to `YES` or `NO`. Items marked `NO` or items with a Price of `0` are automatically shown with a "Not available now" label and disabled controls.
- **Location-Aware WhatsApp Order (Change 2)**: Browser Geolocation resolves current area name (e.g. `Whitefield`), or falls back to customer input, dynamically inserting it into: `"Please confirm availability and delivery to <Area>."`
- **Quantity Controls & Pricing (Change 3)**: Every available item has tactile `-` and `+` controls around a quantity display with a minimum of 1. If stock is tracked (Column H or `item.stock`), the `+` button stops at maximum available stock; if not tracked, there is no upper limit. Line totals (`price * quantity`) and cart total recalculate on every single change.
- **Reviews & Feedback (Change 4)**: The "Add Review" button opens a popup modal with 4 fields (Name, Review Message, Star Rating 1-5, City). Submitting appends the review to the `Feedback` tab and displays it immediately in the reviews section. Robust fallback and persistence via `localStorage` ensures zero submission failures.

---

## 🚀 Static Hosting Deployment

This site has zero build steps and no server dependencies. It can be hosted immediately on:
- **GitHub Pages**: Push this folder to a GitHub repository, go to `Settings > Pages`, and select `main` branch.
- **Netlify**: Drag-and-drop this entire folder into Netlify Drop.
- **Vercel** / **Cloudflare Pages**: Link repo and deploy as static HTML.

---

## 🧪 Testing the Customer Capture Gate

To test the first-visit gate experience after already submitting:
1. Open developer console and run `window.MMR.resetGateDemo()`, or
2. Click the **"Reset First-Visit Form (Test Mode)"** link located in the footer.
