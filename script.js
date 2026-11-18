/**
 * ==============================================================================
 * MAJI MAHARASHTRAIN RASOI - MAIN FRONT-END SCRIPT
 * Production-ready vanilla JavaScript with zero framework dependencies.
 * ==============================================================================
 */

// Global App Namespace
window.MMR = window.MMR || {};

(function () {
  'use strict';

  /* ============================================================================
   * 1. CONFIGURATION VALUES (SPREADSHEET & ENDPOINTS CONFIGURED)
   * ============================================================================
   * Configured for Maji Maharashtrain Rasoi.
   */
  const CONFIG = {
    // 1. Google Apps Script Web App URL (for capturing leads & visitor counter)
    // Deployment ID: AKfycbw-d9b3VbEJ3DViQjeQaQ22dl5O_J2zntHAu_OHRXtx7SEZAdSSBS3hQaaPG913FCEP
    APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbw-d9b3VbEJ3DViQjeQaQ22dl5O_J2zntHAu_OHRXtx7SEZAdSSBS3hQaaPG913FCEP/exec',

    // 2. Google Spreadsheet ID
    // From: https://docs.google.com/spreadsheets/d/1_6T0IjSAdTaZK55ahjQ6hR6uXckdc7rjQg0oFV8trqI/edit?usp=sharing
    SPREADSHEET_ID: '1_6T0IjSAdTaZK55ahjQ6hR6uXckdc7rjQg0oFV8trqI',

    // 3. Sheet / Tab names in your Google Spreadsheet
    SHEETS: {
      MENU: 'Menu',          // Columns A-F: Image URL, Name, Description, Qty+Unit, Price, Group
      ADS: 'Ads',            // Columns A-D: Image URL, Title, Link, Status
      FEEDBACK: 'Feedback',  // Columns A-D: Name, Feedback Text, Rating, Date/Location
      POSTS: 'Posts',        // Columns A-D: Title/Poster, Content, Date/Badge, Image URL
      LEADS: 'Leads'         // Columns A-E: Timestamp, Customer Name, Mobile Number, Source, Status
    },

    // 4. Brand Logo Image URL (Auto-converted from Google Drive)
    LOGO_URL: 'https://drive.google.com/file/d/1bH_GtIO5iACIYWatW3z-oz0LZNu24tbU/view?usp=sharing',

    // 5. Promotional Banners (Auto-converted from Google Drive)
    BANNERS: [
      {
        image: 'https://drive.google.com/file/d/1SjCgiXQCPDSJ8GAE89FJ3p3QdEwDTSlc/view?usp=sharing',
        title: 'Authentic Maharashtrian Delicacies — Home-Style & Fresh',
        link: 'https://wa.me/919511651051?text=Hello%20Maji%20Maharashtrain%20Rasoi,%20I%20would%20like%20to%20place%20an%20order.'
      },
      {
        image: 'https://drive.google.com/file/d/1cLpbWuUGhczai6nTSp3LDu_4CgRboyw8/view?usp=sharing',
        title: 'Traditional Pure Cow Ghee Ladoos & Hand-Pressed Bhakaris',
        link: 'https://wa.me/919511651051?text=Hello%20Maji%20Maharashtrain%20Rasoi,%20I%20want%20to%20order%20Ladoos%20and%20Bhakari.'
      },
      {
        image: 'https://drive.google.com/file/d/1-gyqd_8qX8ynP4h-nZf-HECAXRRZtM-L/view?usp=sharing',
        title: 'Stone-Ground Flours, Chutneys & Pickles Delivered in Whitefield',
        link: 'https://wa.me/919511651051?text=Hello%20Maji%20Maharashtrain%20Rasoi,%20I%20want%20to%20order%20Chutney%20and%20Pickles.'
      }
    ],

    // 6. Social Media & Platform URLs
    YOUTUBE_URL: 'https://youtube.com/@maharashtrainrasoi?si=QMTWhfCEomcEydnT',
    INSTAGRAM_URL: 'https://www.instagram.com/maharashtrain_rasoi?cplk=MXQ1eWhuMTJvd281Yw==',
    OWNLY_PAGE_URL: 'https://ownly.food/app/brand/BR438593',
    WHATSAPP_NUMBER: '919511651051',

    // 7. Payment QR Code Image Paths / URLs (Auto-converted from Google Drive)
    PAYMENT_QR_1: 'https://drive.google.com/file/d/14fPultvNkRfT4yyyROG1RLWMf1D_8Bh9/view?usp=sharing',
    PAYMENT_QR_2: 'https://drive.google.com/file/d/17SPbxyTvrD1pBSB9N3vrysDoujmkAmjJ/view?usp=sharing',

    // 8. Top 5 Payment App Logos (Paths or URLs; leave blank to use high-res inline SVG icons)
    PAYMENT_APP_LOGOS: {
      GPAY: '',
      PHONEPE: '',
      PAYTM: '',
      BHIM: '',
      AMAZON_PAY: ''
    },

    // Auto-refresh interval (30 minutes in milliseconds)
    AUTO_REFRESH_INTERVAL: 30 * 60 * 1000
  };

  /* ============================================================================
   * 2. HIGH-QUALITY FALLBACK DATA (USED IF SPREADSHEET IS NOT YET LINKED)
   * ============================================================================ */
  const FALLBACK_DATA = {
    menu: [
      {
        image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80',
        name: 'Shahi Besan Ladoo',
        description: 'Melt-in-mouth traditional gram flour ladoos slow-roasted in pure cow desi ghee with crunchy almonds and cardamom.',
        qty: '500 gm',
        price: '340',
        group: 'Ladoo'
      },
      {
        image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600&auto=format&fit=crop&q=80',
        name: 'Dink & Dry Fruit Ladoo',
        description: 'Nutritious edible gum (dink) and dry fruit ladoos made with organic jaggery and pure ghee. Ideal for energy & vitality.',
        qty: '500 gm',
        price: '420',
        group: 'Ladoo'
      },
      {
        image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&auto=format&fit=crop&q=80',
        name: 'Tawa Jowar Bhakari',
        description: 'Soft, freshly made traditional sorghum flatbread puffed on clay tawa without oil. Perfectly pairs with pithla and thecha.',
        qty: '4 pcs',
        price: '120',
        group: 'Bhakari'
      },
      {
        image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
        name: 'Bajra Bhakari with Til',
        description: 'Aromatic pearl millet bhakari encrusted with toasted white sesame seeds. Warm, wholesome, and authentic rural taste.',
        qty: '4 pcs',
        price: '130',
        group: 'Bhakari'
      },
      {
        image: 'https://images.unsplash.com/photo-1505253758473-96b3015f240a?w=600&auto=format&fit=crop&q=80',
        name: 'Kolhapuri Lasun Shenga Chutney',
        description: 'Fiery dry roasted peanut and garlic dry chutney pounded with Byadgi red chillies. The pride of rural Maharashtra.',
        qty: '250 gm',
        price: '140',
        group: 'Chutney'
      },
      {
        image: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=600&auto=format&fit=crop&q=80',
        name: 'Roasted Flaxseed (Jawas) Chutney',
        description: 'Nutrient-rich jawas dry chutney roasted with garlic and rock salt. Packed with Omega-3 and authentic rustic flavor.',
        qty: '200 gm',
        price: '130',
        group: 'Chutney'
      },
      {
        image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&auto=format&fit=crop&q=80',
        name: 'Poha Mirgund & Kurdai Papad',
        description: 'Sun-dried traditional flattened rice mirgund and fermented wheat kurdai. Crisps up delightfully when roasted or fried.',
        qty: '250 gm',
        price: '160',
        group: 'Papad'
      },
      {
        image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
        name: 'Maharashtrian Kairi Lonche (Mango Pickle)',
        description: 'Traditional raw mango pickle cured with mustard seeds, fenugreek, cold-pressed oil, and aromatic home-ground spices.',
        qty: '400 gm',
        price: '210',
        group: 'Pickle'
      },
      {
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80',
        name: 'Special Bhajani Chakli Flour',
        description: 'Signature roasted multi-grain and lentil flour with carom, cumin and coriander seeds. Guaranteed crispy spiral chaklis.',
        qty: '1 kg',
        price: '260',
        group: 'Flour'
      },
      {
        image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80',
        name: 'Traditional Puran Poli (Pure Ghee)',
        description: 'Ultra-thin, soft whole wheat flatbread stuffed with golden chana dal and organic jaggery puran, scented with nutmeg.',
        qty: '5 pcs',
        price: '250',
        group: 'Poli'
      },
      {
        image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&auto=format&fit=crop&q=80',
        name: 'Ghadichi Poli (Layered Chapati)',
        description: 'Soft 3-layered homestyle Maharashtrian rotis rolled with pure peanut oil. Stays velvety soft all day long.',
        qty: '10 pcs',
        price: '150',
        group: 'Poli'
      },
      {
        image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
        name: 'Authentic Maharashtrian Goda Masala',
        description: 'Royal aromatic sweet-and-spicy black masala hand-roasted with stone flower (dagad phool) and coconut.',
        qty: '200 gm',
        price: '180',
        group: 'Other'
      }
    ],
    ads: [
      {
        image: 'https://drive.google.com/thumbnail?id=1SjCgiXQCPDSJ8GAE89FJ3p3QdEwDTSlc&sz=w1200',
        title: 'Authentic Maharashtrian Delicacies — Home-Style & Fresh',
        link: 'https://wa.me/919511651051?text=Hello%20Maji%20Maharashtrain%20Rasoi,%20I%20would%20like%20to%20place%20an%20order.'
      },
      {
        image: 'https://drive.google.com/thumbnail?id=1cLpbWuUGhczai6nTSp3LDu_4CgRboyw8&sz=w1200',
        title: 'Traditional Pure Cow Ghee Ladoos & Hand-Pressed Bhakaris',
        link: 'https://wa.me/919511651051?text=Hello%20Maji%20Maharashtrain%20Rasoi,%20I%20want%20to%20order%20Ladoos%20and%20Bhakari.'
      },
      {
        image: 'https://drive.google.com/thumbnail?id=1-gyqd_8qX8ynP4h-nZf-HECAXRRZtM-L&sz=w1200',
        title: 'Stone-Ground Flours, Chutneys & Pickles Delivered in Whitefield',
        link: 'https://wa.me/919511651051?text=Hello%20Maji%20Maharashtrain%20Rasoi,%20I%20want%20to%20order%20Chutney%20and%20Pickles.'
      }
    ],
    feedback: {
      name: 'Sunita Patil',
      text: 'The taste of the Puran Poli and Shenga Chutney took me straight back to my grandmother\'s kitchen in Kolhapur! Truly authentic and hygienic.',
      rating: 5,
      location: 'Whitefield, Bengaluru'
    },
    post: {
      author: 'Kitchen Notice',
      title: 'Fresh Stone-Ground Chakli Bhajani & Puran Poli Ready!',
      content: 'We are accepting advance weekend orders for fresh Besan Ladoos and Jowar Bhakari. Cooked in pure desi cow ghee with traditional stone-ground spices. WhatsApp us to reserve your batch!',
      image: ''
    },
    visitorCount: 1248
  };

  /* ============================================================================
   * 3. APPLICATION STATE
   * ============================================================================ */
  const state = {
    menuItems: [],
    activeCategory: 'All',
    ads: [...FALLBACK_DATA.ads],
    currentSlide: 0,
    slideInterval: null,
    isSlidePaused: false,
    visitorCount: 0
  };

  /* ============================================================================
   * 4. INITIALIZATION & DOM READY
   * ============================================================================ */
  document.addEventListener('DOMContentLoaded', () => {
    initFooterYear();
    initBrandLogo();
    initSocialLinks();
    initPaymentAssets();
    initPreRenderedSlider();
    initAddUserModal();
    checkCustomerGate();
  });

  /**
   * Initializes controls and interaction for pre-rendered banner slides immediately
   */
  function initPreRenderedSlider() {
    const viewportEl = document.getElementById('ads-viewport');
    const prevBtn = document.getElementById('slider-prev');
    const nextBtn = document.getElementById('slider-next');
    const dots = document.querySelectorAll('.slider-dot');

    if (!viewportEl) return;
    viewportEl.style.display = 'block';

    if (prevBtn) {
      prevBtn.onclick = () => goToSlide(state.currentSlide - 1);
    }
    if (nextBtn) {
      nextBtn.onclick = () => goToSlide(state.currentSlide + 1);
    }

    dots.forEach((dot, index) => {
      dot.onclick = () => goToSlide(index);
    });

    setupSliderTouch(viewportEl);
    startSliderAutoPlay();

    viewportEl.onmouseenter = () => { state.isSlidePaused = true; };
    viewportEl.onmouseleave = () => { state.isSlidePaused = false; };
  }

  /**
   * Bind brand logo image from CONFIG
   */
  function initBrandLogo() {
    if (!CONFIG.LOGO_URL) return;
    const directLogo = normalizeImageUrl(CONFIG.LOGO_URL);
    const logoImgs = document.querySelectorAll('.brand-logo-img, .footer-logo-img');
    logoImgs.forEach((img) => {
      img.referrerPolicy = 'no-referrer';
      img.src = directLogo;
    });
  }

  /**
   * Set copyright year dynamically
   */
  function initFooterYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }
  }

  /**
   * Bind social media links from CONFIG
   */
  function initSocialLinks() {
    const ytLink = document.getElementById('social-youtube');
    const igLink = document.getElementById('social-instagram');
    const ownlyLink = document.getElementById('social-ownly');

    if (ytLink && CONFIG.YOUTUBE_URL) ytLink.href = CONFIG.YOUTUBE_URL;
    if (igLink && CONFIG.INSTAGRAM_URL) igLink.href = CONFIG.INSTAGRAM_URL;
    if (ownlyLink && CONFIG.OWNLY_PAGE_URL) ownlyLink.href = CONFIG.OWNLY_PAGE_URL;
  }

  /**
   * Normalizes image URLs, automatically converting Google Drive share links
   * into direct high-resolution viewable image URLs (direct CDN endpoint).
   */
  function normalizeImageUrl(url) {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    const driveMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (driveMatch && driveMatch[1]) {
      return `https://lh3.googleusercontent.com/d/${driveMatch[1]}=w1200`;
    }
    return trimmed;
  }

  /**
   * Bind payment QR images from CONFIG with automatic Google Drive conversion
   * and guaranteed fallback if Drive permissions are restricted.
   */
  function initPaymentAssets() {
    const qr1 = document.getElementById('qr-img-1');
    const qr2 = document.getElementById('qr-img-2');

    if (qr1 && CONFIG.PAYMENT_QR_1) {
      qr1.referrerPolicy = 'no-referrer';
      qr1.src = normalizeImageUrl(CONFIG.PAYMENT_QR_1);
      qr1.onerror = () => {
        qr1.src = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi%3A%2F%2Fpay%3Fpa%3D9511651051%40naviaxis%26pn%3DKIRAN%2520BALU%2520DESAI%26cu%3DINR';
      };
    }
    if (qr2 && CONFIG.PAYMENT_QR_2) {
      qr2.referrerPolicy = 'no-referrer';
      qr2.src = normalizeImageUrl(CONFIG.PAYMENT_QR_2);
      qr2.onerror = () => {
        qr2.src = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi%3A%2F%2Fpay%3Fpa%3D8668363143%40naviaxis%26pn%3DLINGRAJ%2520NAYKODE%26cu%3DINR';
      };
    }
  }

  /* ============================================================================
   * 5. CUSTOMER CAPTURE GATE LOGIC (FIRST VISIT ONLY)
   * ============================================================================ */
  const STORAGE_KEY_CAPTURED = 'mmr_customer_captured';
  const STORAGE_KEY_VISIT_REGISTERED = 'mmr_session_visited';

  function checkCustomerGate() {
    const gateOverlay = document.getElementById('customer-gate');
    const mainContent = document.getElementById('main-content');
    const isCaptured = localStorage.getItem(STORAGE_KEY_CAPTURED);

    if (isCaptured === 'true') {
      // Returning visitor: directly reveal main page
      if (gateOverlay) gateOverlay.style.display = 'none';
      if (mainContent) mainContent.style.display = 'block';
      loadMainApplication();
    } else {
      // First-time visitor: reveal gate modal
      if (gateOverlay) {
        gateOverlay.style.display = 'flex';
        gateOverlay.setAttribute('aria-hidden', 'false');
      }
      if (mainContent) mainContent.style.display = 'none';
      bindGateForm();
    }
  }

  /**
   * Attach validation & submit handlers to the customer capture form
   */
  function bindGateForm() {
    const form = document.getElementById('customer-gate-form');
    const nameInput = document.getElementById('gate-name');
    const mobileInput = document.getElementById('gate-mobile');
    const nameError = document.getElementById('gate-name-error');
    const mobileError = document.getElementById('gate-mobile-error');
    const submitBtn = document.getElementById('gate-submit-btn');
    const generalError = document.getElementById('gate-submission-error');

    if (!form) return;

    // Real-time sanitation: digits only on mobile
    if (mobileInput) {
      mobileInput.addEventListener('input', (e) => {
        mobileInput.value = mobileInput.value.replace(/\D/g, '').slice(0, 10);
        if (mobileError) mobileError.textContent = '';
      });
    }

    if (nameInput) {
      nameInput.addEventListener('input', () => {
        if (nameError) nameError.textContent = '';
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Reset error states
      if (nameError) nameError.textContent = '';
      if (mobileError) mobileError.textContent = '';
      if (generalError) {
        generalError.style.display = 'none';
        generalError.textContent = '';
      }

      const nameVal = nameInput.value.trim();
      const mobileVal = mobileInput.value.trim();

      // Validation
      let isValid = true;
      if (!nameVal || nameVal.length < 2) {
        if (nameError) nameError.textContent = 'Please enter your full name (minimum 2 letters).';
        isValid = false;
      }

      const indianMobileRegex = /^[6-9]\d{9}$/;
      if (!mobileVal || !indianMobileRegex.test(mobileVal)) {
        if (mobileError) mobileError.textContent = 'Please enter a valid 10-digit mobile number.';
        isValid = false;
      }

      if (!isValid) return;

      // Submission Loading State
      submitBtn.classList.add('loading');
      submitBtn.disabled = true;

      try {
        const result = await submitLeadToAppsScript(nameVal, mobileVal);

        // Immediately reflect updated live lead count if returned by Apps Script
        if (result && typeof result.totalLeads === 'number') {
          state.visitorCount = result.totalLeads;
          const counterEl = document.getElementById('visitor-counter-val');
          if (counterEl) {
            counterEl.textContent = Number(result.totalLeads).toLocaleString('en-IN');
          }
        }

        // Remember submission in localStorage
        localStorage.setItem(STORAGE_KEY_CAPTURED, 'true');
        showToast('Welcome to Maji Maharashtrain Rasoi!');

        // Smooth gate dismissal
        const gateOverlay = document.getElementById('customer-gate');
        const mainContent = document.getElementById('main-content');

        if (gateOverlay) {
          gateOverlay.style.opacity = '0';
          setTimeout(() => {
            gateOverlay.style.display = 'none';
            if (mainContent) {
              mainContent.style.display = 'block';
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
            loadMainApplication();
          }, 300);
        }
      } catch (err) {
        console.error('Customer submission error:', err);
        // Show readable error message
        if (generalError) {
          generalError.textContent = (err && err.userMessage)
            ? err.userMessage
            : 'Could not save your details right now. Please check your internet connection or try again.';
          generalError.style.display = 'block';
        }
      } finally {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
      }
    });
  }

  /**
   * Submit lead details (Name & Mobile Number) to Google Apps Script Web App
   * so they are appended as a new row in the 'Leads' tab of the Google Spreadsheet.
   */
  async function submitLeadToAppsScript(name, mobile) {
    const scriptUrl = String(CONFIG.APPS_SCRIPT_URL || '').trim();

    if (!scriptUrl) {
      const err = new Error(
        'CONFIG.APPS_SCRIPT_URL is empty. Deploy Code.gs as a Web App (Who has access: Anyone) and paste the /exec URL into script.js.'
      );
      err.userMessage = 'Google Sheet lead capture is not connected yet: please add your deployed Google Apps Script /exec URL to CONFIG.APPS_SCRIPT_URL in script.js.';
      throw err;
    }

    if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec(\?.*)?$/i.test(scriptUrl)) {
      const err = new Error(
        `Invalid APPS_SCRIPT_URL: "${scriptUrl}". Expected a deployed Web App URL ending in /exec.`
      );
      err.userMessage = 'Invalid Google Apps Script Web App URL configured. Please use the deployed /exec URL (not the /edit or /dev link).';
      throw err;
    }

    const payload = {
      action: 'capture_lead',
      name: name,
      mobile: mobile,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent
    };

    let response;
    try {
      response = await fetch(scriptUrl, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
    } catch (networkErr) {
      const err = new Error(`Network or CORS error posting to Apps Script: ${networkErr.message}`);
      err.userMessage = 'Could not reach the Google Sheet service. Please check your internet connection and verify the Apps Script Web App is deployed with "Who has access: Anyone".';
      throw err;
    }

    const rawText = await response.text();
    let data;
    try {
      data = JSON.parse(rawText);
    } catch (parseErr) {
      const err = new Error(
        `Apps Script returned a non-JSON response (HTTP ${response.status}). Ensure Code.gs is deployed as a Web App with "Execute as: Me" and "Who has access: Anyone".`
      );
      err.userMessage = 'Google Apps Script rejected the request (non-JSON response). Please verify the Web App is deployed with "Execute as: Me" and "Who has access: Anyone".';
      throw err;
    }

    if (!response.ok || !data || data.status !== 'success') {
      const err = new Error((data && data.message) || `Lead capture failed (HTTP ${response.status}).`);
      err.userMessage = (data && data.message)
        ? `Could not save your details: ${data.message}`
        : 'Could not save your details right now. Please try again.';
      throw err;
    }

    return data;
  }

  /**
   * Bind "Add User" button & modal form in top announcement bar
   */
  function initAddUserModal() {
    const openBtn = document.getElementById('open-add-user-btn');
    const modal = document.getElementById('add-user-modal');
    const backdrop = document.getElementById('add-user-backdrop');
    const closeBtn = document.getElementById('close-add-user-btn');
    const cancelBtn = document.getElementById('cancel-add-user-btn');
    const form = document.getElementById('add-user-form');
    const nameInput = document.getElementById('add-user-name');
    const mobileInput = document.getElementById('add-user-mobile');
    const nameError = document.getElementById('add-user-name-error');
    const mobileError = document.getElementById('add-user-mobile-error');
    const generalError = document.getElementById('add-user-submission-error');
    const submitBtn = document.getElementById('add-user-submit-btn');

    if (!openBtn || !modal || !form) return;

    let isSubmitting = false;

    function clearFormErrors() {
      if (nameError) nameError.textContent = '';
      if (mobileError) mobileError.textContent = '';
      if (generalError) {
        generalError.style.display = 'none';
        generalError.textContent = '';
      }
    }

    function openModal() {
      form.reset();
      clearFormErrors();
      modal.style.opacity = '1';
      modal.style.display = 'flex';
      modal.setAttribute('aria-hidden', 'false');
      if (nameInput) {
        setTimeout(() => nameInput.focus(), 50);
      }
    }

    function closeModal() {
      if (isSubmitting) return;
      modal.style.opacity = '0';
      modal.setAttribute('aria-hidden', 'true');
      setTimeout(() => {
        modal.style.display = 'none';
        modal.style.opacity = '1';
      }, 200);
    }

    openBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.style.display === 'flex') {
        closeModal();
      }
    });

    if (mobileInput) {
      mobileInput.addEventListener('input', () => {
        mobileInput.value = mobileInput.value.replace(/\D/g, '').slice(0, 10);
        if (mobileError) mobileError.textContent = '';
      });
    }

    if (nameInput) {
      nameInput.addEventListener('input', () => {
        if (nameError) nameError.textContent = '';
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      clearFormErrors();

      const nameVal = nameInput ? nameInput.value.trim() : '';
      const mobileVal = mobileInput ? mobileInput.value.trim() : '';

      let isValid = true;
      if (!nameVal || nameVal.length < 2) {
        if (nameError) nameError.textContent = 'Please enter a valid name (minimum 2 letters).';
        isValid = false;
      }

      const indianMobileRegex = /^[6-9]\d{9}$/;
      if (!mobileVal || !indianMobileRegex.test(mobileVal)) {
        if (mobileError) mobileError.textContent = 'Please enter a valid 10-digit mobile number.';
        isValid = false;
      }

      if (!isValid) return;

      isSubmitting = true;
      if (submitBtn) {
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
      }
      if (cancelBtn) cancelBtn.disabled = true;
      if (closeBtn) closeBtn.disabled = true;

      try {
        const result = await submitLeadToAppsScript(nameVal, mobileVal);

        if (result && typeof result.totalLeads === 'number') {
          state.visitorCount = result.totalLeads;
          const counterEl = document.getElementById('visitor-counter-val');
          if (counterEl) {
            counterEl.textContent = Number(result.totalLeads).toLocaleString('en-IN');
          }
        } else {
          loadVisitorCounter();
        }

        showToast(`User "${nameVal}" saved successfully!`);
        isSubmitting = false;
        closeModal();
      } catch (err) {
        console.error('Add User submission error:', err);
        if (generalError) {
          generalError.textContent = (err && err.userMessage)
            ? err.userMessage
            : 'Could not save user details right now. Please check your internet connection or try again.';
          generalError.style.display = 'block';
        }
      } finally {
        isSubmitting = false;
        if (submitBtn) {
          submitBtn.classList.remove('loading');
          submitBtn.disabled = false;
        }
        if (cancelBtn) cancelBtn.disabled = false;
        if (closeBtn) closeBtn.disabled = false;
      }
    });
  }

  /**
   * Developer / Testing Helper: Reset gate to test first-visit UX
   */
  window.MMR.resetGateDemo = function () {
    localStorage.removeItem(STORAGE_KEY_CAPTURED);
    location.reload();
  };

  /* ============================================================================
   * 6. LOAD MAIN APPLICATION
   * ============================================================================ */
  function loadMainApplication() {
    loadVisitorCounter();
    loadAds();
    loadMenu();
    loadFeedback();
    loadPost();
    setupCategoryFilters();
    setupAutoRefresh();
  }

  /* ============================================================================
   * 7. LIVE LEADS COUNTER ("HAPPY FOODIES VISITED")
   * Linked directly to the number of lead entries in the 'Leads' tab of the
   * Google Spreadsheet (via Apps Script if configured, or directly via gviz).
   * ============================================================================ */
  async function loadVisitorCounter() {
    const counterEl = document.getElementById('visitor-counter-val');
    if (!counterEl) return;

    // 1. Try Apps Script endpoint first if configured
    if (CONFIG.APPS_SCRIPT_URL) {
      try {
        const response = await fetch(`${CONFIG.APPS_SCRIPT_URL}?action=get_leads_count&_t=${Date.now()}`);
        if (response.ok) {
          const data = await response.json();
          const count = typeof data.totalLeads === 'number'
            ? data.totalLeads
            : (typeof data.totalVisits === 'number' ? data.totalVisits : null);

          if (count !== null && !isNaN(count)) {
            state.visitorCount = count;
            counterEl.textContent = Number(count).toLocaleString('en-IN');
            return;
          }
        }
      } catch (err) {
        console.warn('Apps Script leads count fetch failed, falling back to direct Leads sheet read:', err);
      }
    }

    // 2. Read live lead entries directly from the 'Leads' tab of the Google Spreadsheet
    try {
      const { cols, rows } = await fetchGoogleSheetTable(CONFIG.SHEETS.LEADS);

      // Guard against gviz silently falling back to the first tab (e.g. Menu) if 'Leads' tab does not exist
      const colLabels = cols.map((c) => String(c || '').trim().toLowerCase());
      const looksLikeMenuSheet =
        colLabels.some((l) => l.includes('item name') || l.includes('item price') || l.includes('item group')) &&
        !colLabels.some((l) => l.includes('mobile') || l.includes('phone') || l.includes('customer'));

      if (looksLikeMenuSheet) {
        throw new Error('LEADS_TAB_NOT_FOUND');
      }

      const leadsCount = countValidLeadRows(rows);
      state.visitorCount = leadsCount;
      counterEl.textContent = Number(leadsCount).toLocaleString('en-IN');
    } catch (err) {
      console.warn('Could not read live lead count from the Leads tab:', err);
      counterEl.textContent = Number(state.visitorCount || 0).toLocaleString('en-IN');
    }
  }

  /**
   * Count valid non-empty lead entries from Leads sheet rows
   */
  function countValidLeadRows(rows) {
    if (!Array.isArray(rows)) return 0;
    return rows.filter((r) => {
      if (!Array.isArray(r)) return false;
      const cells = r.map((c) => String(c !== null && c !== undefined ? c : '').trim());
      if (!cells.some((v) => v !== '')) return false;

      // Skip accidental duplicate header rows
      const joined = cells.join('|').toLowerCase();
      if (joined.includes('customer name') && joined.includes('mobile number')) {
        return false;
      }
      return true;
    }).length;
  }

  /* ============================================================================
   * 8. GOOGLE VISUALIZATION API HELPER (NO LOGIN REQUIRED)
   * ============================================================================ */
  /**
   * Fetches and parses a public Google Sheet tab (columns + rows) using the
   * Google Visualization API with cache-busting for live updates.
   * Format: https://docs.google.com/spreadsheets/d/{ID}/gviz/tq?tqx=out:json&sheet={SHEET_NAME}
   */
  async function fetchGoogleSheetTable(sheetName) {
    if (!CONFIG.SPREADSHEET_ID) {
      throw new Error('SPREADSHEET_ID_NOT_CONFIGURED');
    }

    const url = `https://docs.google.com/spreadsheets/d/${CONFIG.SPREADSHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(sheetName)}&headers=1&_t=${Date.now()}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error ${response.status} when fetching sheet: ${sheetName}`);
    }

    const text = await response.text();

    // Strip Google Visualization JSONP wrapper: /*O_o*/\ngoogle.visualization.Query.setResponse({...});
    const jsonMatch = text.match(/google\.visualization\.Query\.setResponse\(([\s\S]*)\);/);
    if (!jsonMatch || !jsonMatch[1]) {
      throw new Error(`Invalid Google Visualization response format for sheet: ${sheetName}`);
    }

    const json = JSON.parse(jsonMatch[1]);
    const cols = (json.table && Array.isArray(json.table.cols))
      ? json.table.cols.map((col) => (col && col.label ? col.label : ''))
      : [];

    if (!json.table || !json.table.rows) {
      return { cols, rows: [] };
    }

    // Convert rows to normalized array of cell values
    const rows = json.table.rows.map((row) => {
      if (!row || !row.c) return [];
      return row.c.map((cell) => {
        if (!cell) return '';
        return typeof cell.v !== 'undefined' && cell.v !== null ? cell.v : (cell.f || '');
      });
    });

    return { cols, rows };
  }

  async function fetchGoogleSheet(sheetName) {
    const { rows } = await fetchGoogleSheetTable(sheetName);
    return rows;
  }

  /* ============================================================================
   * 9. PROMOTIONAL ADS SLIDER
   * ============================================================================ */
  async function loadAds() {
    const loadingEl = document.getElementById('ads-loading');
    const errorEl = document.getElementById('ads-error');
    const viewportEl = document.getElementById('ads-viewport');
    const slidesContainer = document.getElementById('ads-slides');
    const dotsContainer = document.getElementById('slider-dots');

    if (loadingEl) loadingEl.style.display = 'flex';
    if (errorEl) errorEl.style.display = 'none';

    let adsData = [];

    try {
      if (CONFIG.SPREADSHEET_ID) {
        const rows = await fetchGoogleSheet(CONFIG.SHEETS.ADS);
        adsData = rows
          .map((r) => ({
            image: normalizeImageUrl(String(r[0] || '').trim()),
            title: String(r[1] || '').trim(),
            link: String(r[2] || '').trim(),
            status: String(r[3] || 'Active').trim()
          }))
          .filter((ad) => ad.image && (!ad.status || ad.status.toLowerCase() === 'active'));
      }

      // If sheet returned no ads or old legacy demo images, use user's configured banners
      const isLegacyAd = (url) => !url || url.includes('unsplash.com') || url.includes('1G4ErC7x4QR5ySVxpMz-pLclOnIXCKzdw') || url.includes('1WoBeeyKqhH1L0VGam7wRqXNoOHEBUrqD') || url.includes('15X2H8v7MPa7-QAGAy3XQKk17gZ9lw-wx');
      const hasCustomBanners = adsData.some((ad) => !isLegacyAd(ad.image));
      if (!hasCustomBanners || adsData.length === 0) {
        adsData = (CONFIG.BANNERS && CONFIG.BANNERS.length > 0)
          ? CONFIG.BANNERS.map((b) => ({
              image: normalizeImageUrl(b.image),
              title: b.title || '',
              link: b.link || '',
              status: 'Active'
            }))
          : FALLBACK_DATA.ads;
      }
    } catch (err) {
      console.warn('Could not load ads from sheet, using fallback ads:', err);
      adsData = FALLBACK_DATA.ads;
    } finally {
      if (loadingEl) loadingEl.style.display = 'none';
    }

    if (!adsData || adsData.length === 0) {
      if (errorEl) errorEl.style.display = 'block';
      return;
    }

    state.ads = adsData;
    renderAdsSlider(adsData);
  }

  function renderAdsSlider(ads) {
    const viewportEl = document.getElementById('ads-viewport');
    const slidesContainer = document.getElementById('ads-slides');
    const dotsContainer = document.getElementById('slider-dots');
    const prevBtn = document.getElementById('slider-prev');
    const nextBtn = document.getElementById('slider-next');

    if (!slidesContainer || !dotsContainer) return;

    slidesContainer.innerHTML = '';
    dotsContainer.innerHTML = '';
    state.currentSlide = 0;

    ads.forEach((ad, index) => {
      // Create slide item
      const slide = document.createElement('div');
      slide.className = 'slide-item';
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'slide');
      slide.setAttribute('aria-label', `${index + 1} of ${ads.length}`);

      const img = document.createElement('img');
      img.src = ad.image;
      img.alt = ad.title || 'Maji Maharashtrain Rasoi Special Offer';
      img.loading = index === 0 ? 'eager' : 'lazy';
      img.referrerPolicy = 'no-referrer';

      // Fallback if image fails to load
      img.onerror = () => {
        if (!img.dataset.retried) {
          img.dataset.retried = '1';
          const driveMatch = ad.image.match(/\/d\/([a-zA-Z0-9_-]+)/) || ad.image.match(/[?&]id=([a-zA-Z0-9_-]+)/);
          if (driveMatch && driveMatch[1]) {
            img.src = `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1200`;
          }
        }
      };

      slide.appendChild(img);

      // Slide caption overlay if title exists
      if (ad.title) {
        const caption = document.createElement('div');
        caption.className = 'slide-caption-overlay';
        const titleEl = document.createElement('h3');
        titleEl.className = 'slide-title';
        titleEl.textContent = ad.title;
        caption.appendChild(titleEl);

        if (ad.link) {
          const pill = document.createElement('a');
          pill.className = 'slide-link-pill';
          pill.href = ad.link;
          pill.target = '_blank';
          pill.rel = 'noopener noreferrer';
          pill.textContent = 'Order Now ➔';
          caption.appendChild(pill);
        }

        slide.appendChild(caption);
      }

      slidesContainer.appendChild(slide);

      // Create indicator dot
      const dot = document.createElement('button');
      dot.className = `slider-dot ${index === 0 ? 'active' : ''}`;
      dot.setAttribute('type', 'button');
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
      dot.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
      dot.addEventListener('click', () => goToSlide(index));
      dotsContainer.appendChild(dot);
    });

    if (viewportEl) viewportEl.style.display = 'block';

    // Controls
    if (prevBtn) {
      prevBtn.onclick = () => goToSlide(state.currentSlide - 1);
    }
    if (nextBtn) {
      nextBtn.onclick = () => goToSlide(state.currentSlide + 1);
    }

    // Touch Swipe Support
    setupSliderTouch(viewportEl);

    // Auto-advance Timer
    startSliderAutoPlay();

    // Pause on hover
    if (viewportEl) {
      viewportEl.onmouseenter = () => { state.isSlidePaused = true; };
      viewportEl.onmouseleave = () => { state.isSlidePaused = false; };
    }
  }

  function goToSlide(index) {
    const total = state.ads.length;
    if (total === 0) return;

    if (index < 0) {
      state.currentSlide = total - 1;
    } else if (index >= total) {
      state.currentSlide = 0;
    } else {
      state.currentSlide = index;
    }

    const slidesContainer = document.getElementById('ads-slides');
    if (slidesContainer) {
      slidesContainer.style.transform = `translateX(-${state.currentSlide * 100}%)`;
    }

    // Update dots
    const dots = document.querySelectorAll('.slider-dot');
    dots.forEach((dot, i) => {
      const isActive = i === state.currentSlide;
      dot.classList.toggle('active', isActive);
      dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
  }

  function startSliderAutoPlay() {
    if (state.slideInterval) clearInterval(state.slideInterval);
    state.slideInterval = setInterval(() => {
      if (!state.isSlidePaused && state.ads.length > 1) {
        goToSlide(state.currentSlide + 1);
      }
    }, 5000);
  }

  function setupSliderTouch(viewportEl) {
    if (!viewportEl) return;
    let startX = 0;
    let endX = 0;

    viewportEl.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      state.isSlidePaused = true;
    }, { passive: true });

    viewportEl.addEventListener('touchend', (e) => {
      endX = e.changedTouches[0].clientX;
      const diff = startX - endX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) {
          goToSlide(state.currentSlide + 1);
        } else {
          goToSlide(state.currentSlide - 1);
        }
      }
      state.isSlidePaused = false;
    }, { passive: true });
  }

  window.MMR.reloadAds = loadAds;

  /* ============================================================================
   * 10. MENU SECTION & FILTERING
   * ============================================================================ */
  async function loadMenu() {
    const loadingEl = document.getElementById('menu-loading');
    const errorEl = document.getElementById('menu-error');
    const gridEl = document.getElementById('menu-grid');
    const emptyEl = document.getElementById('menu-empty');

    if (loadingEl) loadingEl.style.display = 'grid';
    if (errorEl) errorEl.style.display = 'none';
    if (emptyEl) emptyEl.style.display = 'none';

    let menuItems = [];

    try {
      if (CONFIG.SPREADSHEET_ID) {
        const rows = await fetchGoogleSheet(CONFIG.SHEETS.MENU);
        // Menu columns:
        // A: Image URL
        // B: Item Name
        // C: Description
        // D: Quantity & Unit
        // E: Price
        // F: Group Name
        menuItems = rows
          .map((r) => {
            const name = String(r[1] || '').trim();
            if (!name) return null; // Skip rows with missing name

            return {
              image: normalizeImageUrl(String(r[0] || '').trim()),
              name: name,
              description: String(r[2] || '').trim(),
              qty: String(r[3] || '').trim(),
              price: String(r[4] || '').trim(),
              group: normalizeGroup(String(r[5] || 'Other').trim())
            };
          })
          .filter(Boolean);
      }

      if (!menuItems || menuItems.length === 0) {
        menuItems = FALLBACK_DATA.menu;
      }
    } catch (err) {
      console.warn('Could not load menu from spreadsheet, using fallback menu:', err);
      menuItems = FALLBACK_DATA.menu;
    } finally {
      if (loadingEl) loadingEl.style.display = 'none';
    }

    if (!menuItems || menuItems.length === 0) {
      if (errorEl) errorEl.style.display = 'block';
      return;
    }

    state.menuItems = menuItems;
    updateCategoryCounts(menuItems);
    renderMenuGrid(state.activeCategory);
  }

  /**
   * Group Normalization: Ensures groups map cleanly to the 8 standard categories
   * Ladoo, Bhakari, Chutney, Papad, Pickle, Flour, Poli, Other
   */
  function normalizeGroup(rawGroup) {
    if (!rawGroup) return 'Other';
    const lower = rawGroup.toLowerCase();

    if (lower.includes('ladoo') || lower.includes('laddu')) return 'Ladoo';
    if (lower.includes('bhakari') || lower.includes('bhakri')) return 'Bhakari';
    if (lower.includes('chutney') || lower.includes('chatni') || lower.includes('thecha')) return 'Chutney';
    if (lower.includes('papad') || lower.includes('mirgund') || lower.includes('kurdai')) return 'Papad';
    if (lower.includes('pickle') || lower.includes('lonche') || lower.includes('achar')) return 'Pickle';
    if (lower.includes('flour') || lower.includes('pith') || lower.includes('atta') || lower.includes('bhajani')) return 'Flour';
    if (lower.includes('poli') || lower.includes('chapati') || lower.includes('roti')) return 'Poli';

    return 'Other';
  }

  /**
   * Render filtered cards in the menu grid
   */
  function renderMenuGrid(selectedCategory) {
    const gridEl = document.getElementById('menu-grid');
    const emptyEl = document.getElementById('menu-empty');
    if (!gridEl) return;

    gridEl.innerHTML = '';

    const filtered = state.menuItems.filter((item) => {
      if (selectedCategory === 'All') return true;
      return item.group.toLowerCase() === selectedCategory.toLowerCase();
    });

    if (filtered.length === 0) {
      if (emptyEl) emptyEl.style.display = 'block';
      return;
    } else {
      if (emptyEl) emptyEl.style.display = 'none';
    }

    filtered.forEach((item) => {
      const card = createMenuCard(item);
      gridEl.appendChild(card);
    });
  }

  /**
   * Build single menu card element with image, details, and direct WhatsApp order button
   */
  function createMenuCard(item) {
    const card = document.createElement('article');
    card.className = 'menu-card';

    // Image URL with fallback
    const imgUrl = item.image || 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80';

    // Format WhatsApp order text
    const cleanPrice = item.price.replace(/[^\d.]/g, '');
    const waText = encodeURIComponent(
      `Hello Maji Maharashtrain Rasoi, I would like to order:\n*${item.name}* (${item.qty}) - ₹${cleanPrice || item.price}\n\nPlease confirm availability and delivery to Whitefield.`
    );
    const waLink = `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${waText}`;

    card.innerHTML = `
      <div class="menu-card-img-wrap">
        <img class="menu-card-img" src="${escapeHTML(imgUrl)}" alt="${escapeHTML(item.name)}" loading="lazy">
        <div class="veg-badge" title="100% Pure Vegetarian" aria-label="100% Pure Vegetarian">
          <span class="veg-dot"></span>
        </div>
        <span class="group-badge">${escapeHTML(item.group)}</span>
      </div>
      <div class="menu-card-body">
        <div class="menu-item-header">
          <h3 class="menu-item-name">${escapeHTML(item.name)}</h3>
          ${item.qty ? `<span class="menu-item-qty">${escapeHTML(item.qty)}</span>` : ''}
        </div>
        <p class="menu-item-desc">${escapeHTML(item.description || 'Authentic traditional recipe made fresh with pure ingredients.')}</p>
        <div class="menu-card-footer">
          <div class="menu-price-wrap">
            <span class="price-currency">Price</span>
            <span class="menu-price">₹${escapeHTML(cleanPrice || item.price || '0')}</span>
          </div>
          <a href="${waLink}" target="_blank" rel="noopener noreferrer" class="btn-card-order" aria-label="Order ${escapeHTML(item.name)} on WhatsApp">
            <span>Order</span>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
            </svg>
          </a>
        </div>
      </div>
    `;

    // Graceful image fallback on error
    const cardImg = card.querySelector('.menu-card-img');
    if (cardImg) {
      cardImg.onerror = () => {
        cardImg.src = 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80';
      };
    }

    return card;
  }

  /**
   * Update category item counters on chips
   */
  function updateCategoryCounts(items) {
    const counts = {
      All: items.length,
      Ladoo: 0,
      Bhakari: 0,
      Chutney: 0,
      Papad: 0,
      Pickle: 0,
      Flour: 0,
      Poli: 0,
      Other: 0
    };

    items.forEach((it) => {
      if (typeof counts[it.group] !== 'undefined') {
        counts[it.group]++;
      } else {
        counts['Other']++;
      }
    });

    Object.keys(counts).forEach((cat) => {
      const id = `count-${cat.toLowerCase()}`;
      const el = document.getElementById(id);
      if (el) el.textContent = counts[cat];
    });
  }

  /**
   * Setup click listeners on category filter chips
   */
  function setupCategoryFilters() {
    const chips = document.querySelectorAll('.filter-chip');
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const group = chip.getAttribute('data-group');
        window.MMR.setCategory(group);
      });
    });
  }

  window.MMR.setCategory = function (category) {
    state.activeCategory = category;

    const chips = document.querySelectorAll('.filter-chip');
    chips.forEach((chip) => {
      const isTarget = chip.getAttribute('data-group').toLowerCase() === category.toLowerCase();
      chip.classList.toggle('active', isTarget);
    });

    renderMenuGrid(category);
  };

  window.MMR.reloadMenu = loadMenu;

  /* ============================================================================
   * 11. USER FEEDBACK SECTION
   * ============================================================================ */
  async function loadFeedback() {
    const loadingEl = document.getElementById('feedback-loading');
    const contentEl = document.getElementById('feedback-content');
    const errorEl = document.getElementById('feedback-error');
    const nameEl = document.getElementById('feedback-name');
    const textEl = document.getElementById('feedback-text');
    const avatarEl = document.getElementById('feedback-avatar');

    if (loadingEl) loadingEl.style.display = 'flex';
    if (contentEl) contentEl.style.display = 'none';
    if (errorEl) errorEl.style.display = 'none';

    let feedback = null;

    try {
      if (CONFIG.SPREADSHEET_ID) {
        const rows = await fetchGoogleSheet(CONFIG.SHEETS.FEEDBACK);
        // Feedback columns: A: Name, B: Feedback text, C: Rating, D: Date/Location
        const validRows = rows.filter((r) => String(r[0] || '').trim() && String(r[1] || '').trim());
        if (validRows.length > 0) {
          // Display the most recent feedback entry
          const lastRow = validRows[validRows.length - 1];
          feedback = {
            name: String(lastRow[0]).trim(),
            text: String(lastRow[1]).trim(),
            rating: Number(lastRow[2]) || 5
          };
        }
      }

      if (!feedback) {
        feedback = FALLBACK_DATA.feedback;
      }
    } catch (err) {
      console.warn('Feedback fetch failed, using fallback:', err);
      feedback = FALLBACK_DATA.feedback;
    } finally {
      if (loadingEl) loadingEl.style.display = 'none';
    }

    if (!feedback) {
      if (errorEl) errorEl.style.display = 'block';
      return;
    }

    if (nameEl) nameEl.textContent = feedback.name;
    if (textEl) textEl.textContent = `"${feedback.text}"`;
    if (avatarEl) {
      avatarEl.textContent = feedback.name.charAt(0).toUpperCase() || 'K';
    }
    if (contentEl) contentEl.style.display = 'block';
  }

  /* ============================================================================
   * 12. USER POST / KITCHEN NOTICE SECTION
   * ============================================================================ */
  async function loadPost() {
    const loadingEl = document.getElementById('post-loading');
    const contentEl = document.getElementById('post-content');
    const errorEl = document.getElementById('post-error');
    const authorEl = document.getElementById('post-author');
    const titleEl = document.getElementById('post-title');
    const bodyEl = document.getElementById('post-body');
    const imgWrapEl = document.getElementById('post-image-container');
    const imgEl = document.getElementById('post-image');

    if (loadingEl) loadingEl.style.display = 'flex';
    if (contentEl) contentEl.style.display = 'none';
    if (errorEl) errorEl.style.display = 'none';

    let post = null;

    try {
      if (CONFIG.SPREADSHEET_ID) {
        const rows = await fetchGoogleSheet(CONFIG.SHEETS.POSTS);
        // Post columns: A: Poster/Author, B: Content, C: Title/Badge, D: Image URL
        const validRows = rows.filter((r) => String(r[0] || '').trim() || String(r[1] || '').trim());
        if (validRows.length > 0) {
          const lastRow = validRows[validRows.length - 1];
          post = {
            author: String(lastRow[0] || "Chef's Desk").trim(),
            content: String(lastRow[1] || '').trim(),
            title: String(lastRow[2] || "Today's Kitchen Highlight").trim(),
            image: normalizeImageUrl(String(lastRow[3] || '').trim())
          };
        }
      }

      if (!post) {
        post = FALLBACK_DATA.post;
      }
    } catch (err) {
      console.warn('Post fetch failed, using fallback:', err);
      post = FALLBACK_DATA.post;
    } finally {
      if (loadingEl) loadingEl.style.display = 'none';
    }

    if (!post) {
      if (errorEl) errorEl.style.display = 'block';
      return;
    }

    if (authorEl) authorEl.textContent = post.author;
    if (titleEl) titleEl.textContent = post.title;
    if (bodyEl) bodyEl.textContent = post.content;

    if (post.image && imgWrapEl && imgEl) {
      imgEl.src = post.image;
      imgWrapEl.style.display = 'block';
    } else if (imgWrapEl) {
      imgWrapEl.style.display = 'none';
    }

    if (contentEl) contentEl.style.display = 'block';
  }

  /* ============================================================================
   * 13. AUTO-REFRESH (EVERY 30 MINUTES)
   * ============================================================================ */
  function setupAutoRefresh() {
    setInterval(() => {
      console.log('Auto-refreshing leads count, ads, and menu from spreadsheet...');
      loadVisitorCounter();
      loadAds();
      loadMenu();
    }, CONFIG.AUTO_REFRESH_INTERVAL);
  }

  /* ============================================================================
   * 14. UTILITY FUNCTIONS (COPY TEXT, TOAST, ESCAPING)
   * ============================================================================ */
  /**
   * One-click copy for UPI IDs and payment numbers
   */
  window.MMR.copyText = function (text, btnElement) {
    if (!navigator.clipboard) {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      showCopyFeedback(btnElement);
      showToast(`Copied: ${text}`);
      return;
    }

    navigator.clipboard.writeText(text).then(() => {
      showCopyFeedback(btnElement);
      showToast(`Copied to clipboard: ${text}`);
    }).catch((err) => {
      console.error('Clipboard copy error:', err);
    });
  };

  function showCopyFeedback(btn) {
    if (!btn) return;
    const originalText = btn.innerHTML;
    btn.classList.add('copied');
    btn.innerHTML = '<span>✓ Copied!</span>';
    setTimeout(() => {
      btn.classList.remove('copied');
      btn.innerHTML = originalText;
    }, 2000);
  }

  /**
   * Accessible Toast Notification
   */
  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => {
        if (toast.parentElement) {
          toast.parentElement.removeChild(toast);
        }
      }, 300);
    }, 3200);
  }

  /**
   * Safe HTML Escaper to prevent XSS from dynamic sheet values
   */
  function escapeHTML(str) {
    if (typeof str !== 'string') return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

})();
