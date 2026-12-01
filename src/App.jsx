import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Upload,
  Download,
  Sparkles,
  Image as ImageIcon,
  Layers,
  Maximize2,
  Lock,
  CheckCircle2,
  RotateCcw,
  KeyRound,
  X,
  ExternalLink,
  Loader2,
  ShieldCheck,
  Play,
  AlertCircle,
} from 'lucide-react';

// ============================================================================
// PAYMENT & LICENSE CONFIGURATION (Safe fallback for preview & Vite env vars)
// ============================================================================
const getEnvVar = (key, fallback = '') => {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
      return String(import.meta.env[key]).trim();
    }
  } catch {
    // Ignore import.meta access errors in restricted runtimes
  }
  try {
    // eslint-disable-next-line no-undef
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return String(process.env[key]).trim();
    }
  } catch {
    // Ignore environment lookup errors in browser sandboxes
  }
  return fallback;
};

const PAYMENT_CONFIG = {
  ORGANIZATION_ID: getEnvVar('VITE_POLAR_ORG_ID', ''),
  PRODUCT_ID: getEnvVar('VITE_POLAR_PRODUCT_ID', ''),
  CHECKOUT_URL: getEnvVar('VITE_POLAR_CHECKOUT_URL', 'https://buy.polar.sh/'),
  STORAGE_KEY: 'snapstudio_polar_license_v1',
  CACHE_TTL_MS: 72 * 60 * 60 * 1000, // Re-validate once every 72 hours
  API_ACTIVATE: 'https://api.polar.sh/v1/customer-portal/license-keys/activate',
  API_VALIDATE: 'https://api.polar.sh/v1/customer-portal/license-keys/validate',
  API_DEACTIVATE: 'https://api.polar.sh/v1/customer-portal/license-keys/deactivate',
};

const GRADIENTS = [
  {
    name: 'Hyper Sunset',
    value: 'linear-gradient(135deg, #ff6b6b 0%, #feca57 100%)',
    type: 'linear',
    colors: ['#ff6b6b', '#feca57'],
  },
  {
    name: 'Oceanic',
    value: 'linear-gradient(135deg, #00c6ff 0%, #0072ff 100%)',
    type: 'linear',
    colors: ['#00c6ff', '#0072ff'],
  },
  {
    name: 'Purple Haze',
    value: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
    type: 'linear',
    colors: ['#a18cd1', '#fbc2eb'],
  },
  {
    name: 'Emerald Mint',
    value: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
    type: 'linear',
    colors: ['#11998e', '#38ef7d'],
  },
  {
    name: 'Midnight Mesh',
    value:
      'radial-gradient(at 0% 0%, #3b82f6 0px, transparent 50%), radial-gradient(at 100% 100%, #9333ea 0px, transparent 50%), #0f172a',
    type: 'mesh',
    colors: ['#0f172a', '#3b82f6', '#9333ea'],
  },
  {
    name: 'Peach Glow',
    value: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
    type: 'linear',
    colors: ['#f6d365', '#fda085'],
  },
  {
    name: 'Clean Slate',
    value: 'linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%)',
    type: 'linear',
    colors: ['#e2e8f0', '#cbd5e1'],
  },
  {
    name: 'Obsidian',
    value: 'linear-gradient(135deg, #1e293b 0%, #090d16 100%)',
    type: 'linear',
    colors: ['#1e293b', '#090d16'],
  },
];

const ASPECT_RATIOS = [
  { label: 'Auto', value: 'auto' },
  { label: '16:9 (X / Web)', value: '16 / 9' },
  { label: '4:3 (Product Hunt)', value: '4 / 3' },
  { label: '1:1 (Square)', value: '1 / 1' },
];

/**
 * Safely parses JSON from a fetch response without throwing on empty or non-JSON bodies
 */
async function parseJsonSafe(res) {
  try {
    return await res.json();
  } catch {
    return {};
  }
}

/**
 * Generates a realistic SaaS analytics dashboard SVG data URI so users can
 * immediately test mockups, gradients, frames, and PNG export without a file.
 */
function createSampleDashboardDataUri() {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="920" height="560" viewBox="0 0 920 560">
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#6366f1" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#6366f1" stop-opacity="0.0"/>
        </linearGradient>
      </defs>
      <rect width="920" height="560" fill="#0b1120"/>
      <!-- Sidebar -->
      <rect x="0" y="0" width="200" height="560" fill="#0f172a"/>
      <line x1="200" y1="0" x2="200" y2="560" stroke="#1e293b" stroke-width="1"/>
      <circle cx="38" cy="36" r="10" fill="#6366f1"/>
      <rect x="56" y="30" width="84" height="12" rx="4" fill="#e2e8f0"/>
      <rect x="24" y="84" width="152" height="34" rx="8" fill="#1e293b"/>
      <rect x="38" y="96" width="86" height="10" rx="4" fill="#818cf8"/>
      <rect x="38" y="138" width="96" height="10" rx="4" fill="#64748b"/>
      <rect x="38" y="174" width="76" height="10" rx="4" fill="#64748b"/>
      <rect x="38" y="210" width="108" height="10" rx="4" fill="#64748b"/>

      <!-- Header -->
      <rect x="232" y="24" width="180" height="16" rx="5" fill="#f8fafc"/>
      <rect x="232" y="48" width="240" height="10" rx="4" fill="#64748b"/>
      <rect x="760" y="24" width="128" height="36" rx="8" fill="#4f46e5"/>
      <text x="824" y="47" fill="#ffffff" font-family="system-ui, sans-serif" font-size="13" font-weight="600" text-anchor="middle">Export Report</text>

      <!-- KPI Cards -->
      <rect x="232" y="88" width="206" height="104" rx="12" fill="#0f172a" stroke="#1e293b"/>
      <text x="252" y="116" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="12">Monthly Recurring Revenue</text>
      <text x="252" y="150" fill="#f8fafc" font-family="system-ui, sans-serif" font-size="26" font-weight="700">$48,920</text>
      <text x="252" y="174" fill="#34d399" font-family="system-ui, sans-serif" font-size="12" font-weight="600">+24.8% vs last month</text>

      <rect x="456" y="88" width="206" height="104" rx="12" fill="#0f172a" stroke="#1e293b"/>
      <text x="476" y="116" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="12">Active Pro Licenses</text>
      <text x="476" y="150" fill="#f8fafc" font-family="system-ui, sans-serif" font-size="26" font-weight="700">2,574</text>
      <text x="476" y="174" fill="#34d399" font-family="system-ui, sans-serif" font-size="12" font-weight="600">+184 this week</text>

      <rect x="680" y="88" width="208" height="104" rx="12" fill="#0f172a" stroke="#1e293b"/>
      <text x="700" y="116" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="12">Net Profit Margin</text>
      <text x="700" y="150" fill="#f8fafc" font-family="system-ui, sans-serif" font-size="26" font-weight="700">94.6%</text>
      <text x="700" y="174" fill="#818cf8" font-family="system-ui, sans-serif" font-size="12" font-weight="600">Zero server overhead</text>

      <!-- Chart Card -->
      <rect x="232" y="212" width="656" height="316" rx="12" fill="#0f172a" stroke="#1e293b"/>
      <text x="256" y="244" fill="#f1f5f9" font-family="system-ui, sans-serif" font-size="14" font-weight="600">Revenue Growth Trajectory</text>
      <path d="M 260 460 L 340 420 L 420 432 L 500 375 L 580 340 L 660 295 L 740 305 L 856 258 L 856 485 L 260 485 Z" fill="url(#areaGrad)"/>
      <polyline points="260,460 340,420 420,432 500,375 580,340 660,295 740,305 856,258" fill="none" stroke="#818cf8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="856" cy="258" r="5" fill="#c7d2fe" stroke="#4f46e5" stroke-width="2"/>
    </svg>
  `;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

/**
 * Helper to draw a rounded rectangle path on a 2D canvas context
 */
function drawRoundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Renders the styled mockup directly onto an offscreen HTML5 Canvas at the
 * requested pixel scale (1x, 2x, 4x) with zero external dependencies.
 */
async function renderMockupToPngDataUrl({
  imageSrc,
  gradientObj,
  padding,
  borderRadius,
  shadowIntensity,
  frameStyle,
  aspectRatio,
  scale,
  showWatermark,
}) {
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    const timeoutId = window.setTimeout(() => {
      reject(new Error('Image load timeout'));
    }, 10000);
    el.onload = () => {
      window.clearTimeout(timeoutId);
      resolve(el);
    };
    el.onerror = (err) => {
      window.clearTimeout(timeoutId);
      reject(err || new Error('Failed to load image'));
    };
    el.src = imageSrc;
  });

  const maxBaseDim = 960;
  const rawW = img.naturalWidth || 920;
  const rawH = img.naturalHeight || 560;
  const fitRatio = Math.min(1, maxBaseDim / Math.max(rawW, rawH));
  const baseImgW = Math.max(1, Math.round(rawW * fitRatio));
  const baseImgH = Math.max(1, Math.round(rawH * fitRatio));

  const titleBarH = frameStyle === 'none' ? 0 : 32;
  let cardW = baseImgW;
  let cardH = baseImgH + titleBarH;

  let canvasW = cardW + padding * 2;
  let canvasH = cardH + padding * 2;

  if (aspectRatio && aspectRatio !== 'auto') {
    const [rw, rh] = aspectRatio.split('/').map((n) => Number(n.trim()));
    if (rw > 0 && rh > 0) {
      const targetRatio = rw / rh;
      const currentRatio = canvasW / canvasH;
      if (currentRatio < targetRatio) {
        canvasW = Math.round(canvasH * targetRatio);
      } else {
        canvasH = Math.round(canvasW / targetRatio);
      }

      const maxInnerW = Math.max(80, canvasW - padding * 2);
      const maxInnerH = Math.max(80, canvasH - padding * 2);
      const cardScale = Math.min(1, maxInnerW / cardW, maxInnerH / cardH);
      cardW = Math.max(40, Math.round(cardW * cardScale));
      cardH = Math.max(40, Math.round(cardH * cardScale));
    }
  }

  const imgW = cardW;
  const imgH = Math.max(1, cardH - titleBarH);

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(canvasW * scale));
  canvas.height = Math.max(1, Math.round(canvasH * scale));

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  ctx.scale(scale, scale);

  // 1. Paint background gradient
  if (gradientObj.type === 'mesh') {
    ctx.fillStyle = gradientObj.colors[0];
    ctx.fillRect(0, 0, canvasW, canvasH);

    const g1 = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(canvasW, canvasH) * 0.65);
    g1.addColorStop(0, gradientObj.colors[1]);
    g1.addColorStop(1, 'rgba(59, 130, 246, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, canvasW, canvasH);

    const g2 = ctx.createRadialGradient(
      canvasW,
      canvasH,
      0,
      canvasW,
      canvasH,
      Math.max(canvasW, canvasH) * 0.65
    );
    g2.addColorStop(0, gradientObj.colors[2]);
    g2.addColorStop(1, 'rgba(147, 51, 234, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, canvasW, canvasH);
  } else {
    const grad = ctx.createLinearGradient(0, 0, canvasW, canvasH);
    grad.addColorStop(0, gradientObj.colors[0]);
    grad.addColorStop(1, gradientObj.colors[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasW, canvasH);
  }

  const cardX = Math.round((canvasW - cardW) / 2);
  const cardY = Math.round((canvasH - cardH) / 2);

  // 2. Draw drop shadow behind rounded mockup card
  if (shadowIntensity > 0) {
    ctx.save();
    drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, borderRadius);
    ctx.shadowColor = `rgba(0, 0, 0, ${Math.min(0.65, shadowIntensity / 100 + 0.15)})`;
    ctx.shadowBlur = Math.round(shadowIntensity * 1.4);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.round(shadowIntensity * 0.55);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.restore();
  }

  // 3. Clip to rounded card & render macOS bar + screenshot
  ctx.save();
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, borderRadius);
  ctx.clip();

  if (frameStyle !== 'none') {
    const isLight = frameStyle === 'macos-light';
    ctx.fillStyle = isLight ? '#f1f5f9' : '#1e293b';
    ctx.fillRect(cardX, cardY, cardW, titleBarH);

    ctx.fillStyle = isLight ? '#e2e8f0' : 'rgba(51, 65, 85, 0.8)';
    ctx.fillRect(cardX, cardY + titleBarH - 1, cardW, 1);

    const dotColors = ['#ff5f56', '#ffbd2e', '#27c93f'];
    dotColors.forEach((dotColor, idx) => {
      ctx.beginPath();
      ctx.arc(cardX + 18 + idx * 20, cardY + titleBarH / 2, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();
    });
  }

  ctx.drawImage(img, cardX, cardY + titleBarH, imgW, imgH);
  ctx.restore();

  // 4. Optional Free-Tier Watermark Badge
  if (showWatermark) {
    const text = 'Made with SnapStudio';
    ctx.save();
    ctx.font = '600 11px system-ui, -apple-system, sans-serif';
    const textMetrics = ctx.measureText(text);
    const badgeW = Math.ceil(textMetrics.width) + 18;
    const badgeH = 22;
    const badgeX = Math.max(8, canvasW - badgeW - 14);
    const badgeY = Math.max(8, canvasH - badgeH - 10);

    drawRoundedRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 5);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, badgeX + 9, badgeY + badgeH / 2);
    ctx.restore();
  }

  return canvas.toDataURL('image/png');
}

export default function App() {
  // Image & Export State
  const [imageSrc, setImageSrc] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportScale, setExportScale] = useState(2);
  const [statusBanner, setStatusBanner] = useState('');

  // Automated License & Paywall State
  const [isPro, setIsPro] = useState(false);
  const [licenseData, setLicenseData] = useState(null);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [licenseInput, setLicenseInput] = useState('');
  const [licenseLoading, setLicenseLoading] = useState(false);
  const [licenseError, setLicenseError] = useState('');

  // Styling Controls
  const [background, setBackground] = useState(GRADIENTS[0].value);
  const [padding, setPadding] = useState(48);
  const [borderRadius, setBorderRadius] = useState(14);
  const [shadowIntensity, setShadowIntensity] = useState(35);
  const [frameStyle, setFrameStyle] = useState('macos-dark');
  const [aspectRatio, setAspectRatio] = useState('auto');

  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const noticeTimerRef = useRef(null);

  const showNotice = useCallback((msg) => {
    setStatusBanner(msg);
    if (noticeTimerRef.current) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setStatusBanner('');
    }, 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  // ============================================================================
  // POLAR.SH CLIENT-SIDE LICENSE ACTIVATION, VALIDATION & DEACTIVATION
  // ============================================================================
  const activateLicenseKey = useCallback(
    async (rawKey) => {
      const cleanKey = rawKey?.trim();
      if (!cleanKey) {
        setLicenseError('Please enter a valid license key.');
        return false;
      }

      setLicenseLoading(true);
      setLicenseError('');

      try {
        const payload = {
          key: cleanKey,
          label: `Web-${navigator.platform || 'Browser'}-${Date.now().toString(36)}`,
        };
        if (PAYMENT_CONFIG.ORGANIZATION_ID) {
          payload.organization_id = PAYMENT_CONFIG.ORGANIZATION_ID;
        }

        const res = await fetch(PAYMENT_CONFIG.API_ACTIVATE, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        const data = await parseJsonSafe(res);

        if (res.ok && data.id && data.license_key?.status === 'granted') {
          const record = {
            licenseKey: cleanKey,
            activationId: data.id,
            lastChecked: Date.now(),
          };
          try {
            localStorage.setItem(PAYMENT_CONFIG.STORAGE_KEY, JSON.stringify(record));
          } catch {
            // Ignore storage errors
          }
          setLicenseData(record);
          setIsPro(true);
          setIsUpgradeModalOpen(false);
          setLicenseInput('');
          showNotice('SnapStudio Pro activated! 4x exports & watermark removal unlocked.');
          return true;
        }

        setLicenseError(
          data.detail ||
            'Invalid license key or activation limit (3 devices) reached. Check your Polar receipt email.'
        );
        return false;
      } catch {
        setLicenseError('Network error while verifying license. Please check your connection.');
        return false;
      } finally {
        setLicenseLoading(false);
      }
    },
    [showNotice]
  );

  const deactivateCurrentDevice = async () => {
    if (!licenseData) return;
    setLicenseLoading(true);
    try {
      const payload = {
        key: licenseData.licenseKey,
        activation_id: licenseData.activationId,
      };
      if (PAYMENT_CONFIG.ORGANIZATION_ID) {
        payload.organization_id = PAYMENT_CONFIG.ORGANIZATION_ID;
      }

      await fetch(PAYMENT_CONFIG.API_DEACTIVATE, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
    } catch {
      // Proceed with local cleanup even if offline
    } finally {
      try {
        localStorage.removeItem(PAYMENT_CONFIG.STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      setLicenseData(null);
      setIsPro(false);
      if (exportScale === 4) setExportScale(2);
      setLicenseLoading(false);
      setIsUpgradeModalOpen(false);
      showNotice('License deactivated on this browser.');
    }
  };

  // Verify saved license on initial page load with 72h cache TTL
  useEffect(() => {
    let active = true;

    const verifySavedLicense = async () => {
      let raw = null;
      try {
        raw = localStorage.getItem(PAYMENT_CONFIG.STORAGE_KEY);
      } catch {
        return;
      }
      if (!raw) return;

      try {
        const saved = JSON.parse(raw);
        if (!saved?.licenseKey || !saved?.activationId) return;
        if (!active) return;

        setLicenseData(saved);
        setIsPro(true);

        if (Date.now() - (saved.lastChecked || 0) < PAYMENT_CONFIG.CACHE_TTL_MS) return;

        const payload = {
          key: saved.licenseKey,
          activation_id: saved.activationId,
        };
        if (PAYMENT_CONFIG.ORGANIZATION_ID) {
          payload.organization_id = PAYMENT_CONFIG.ORGANIZATION_ID;
        }

        const res = await fetch(PAYMENT_CONFIG.API_VALIDATE, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        const data = await parseJsonSafe(res);
        if (!active) return;

        if (res.ok && data.status === 'granted') {
          const updated = { ...saved, lastChecked: Date.now() };
          try {
            localStorage.setItem(PAYMENT_CONFIG.STORAGE_KEY, JSON.stringify(updated));
          } catch {
            // Ignore storage errors
          }
          setLicenseData(updated);
        } else if (res.status === 400 || res.status === 404 || res.status === 422) {
          try {
            localStorage.removeItem(PAYMENT_CONFIG.STORAGE_KEY);
          } catch {
            // Ignore storage errors
          }
          setLicenseData(null);
          setIsPro(false);
          setExportScale((prev) => (prev === 4 ? 2 : prev));
        }
      } catch {
        // Fail open on temporary offline errors
      }
    };

    verifySavedLicense();
    return () => {
      active = false;
    };
  }, []);

  const launchCheckout = () => {
    window.open(PAYMENT_CONFIG.CHECKOUT_URL, '_blank', 'noopener,noreferrer');
    showNotice('Polar checkout opened in a new tab. Paste your license key below once paid!');
  };

  // ============================================================================
  // IMAGE UPLOAD, SAMPLE DEMO, PASTE & EXPORT LOGIC
  // ============================================================================
  const handleImageFile = useCallback(
    (file) => {
      if (!file || !file.type || !file.type.startsWith('image/')) {
        if (file) showNotice('Please choose a valid image file.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        if (typeof e.target?.result === 'string') {
          setImageSrc(e.target.result);
          showNotice('Screenshot loaded into canvas.');
        }
      };
      reader.onerror = () => {
        showNotice('Could not read that image file. Try another image.');
      };
      reader.readAsDataURL(file);
    },
    [showNotice]
  );

  const loadSampleScreenshot = () => {
    setImageSrc(createSampleDashboardDataUri());
    showNotice('Sample SaaS dashboard loaded. Customize styles or export PNG!');
  };

  useEffect(() => {
    const handlePaste = (e) => {
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea') return;

      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type && item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            handleImageFile(blob);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handleImageFile]);

  const handleDrop = (e) => {
    e.preventDefault();
    handleImageFile(e.dataTransfer?.files?.[0]);
  };

  const handleExport = async () => {
    if (!imageSrc || isExporting) return;

    if (exportScale === 4 && !isPro) {
      setIsUpgradeModalOpen(true);
      return;
    }

    try {
      setIsExporting(true);
      const selectedGradient =
        GRADIENTS.find((g) => g.value === background) || GRADIENTS[0];

      const dataUrl = await renderMockupToPngDataUrl({
        imageSrc,
        gradientObj: selectedGradient,
        padding,
        borderRadius,
        shadowIntensity,
        frameStyle,
        aspectRatio,
        scale: exportScale,
        showWatermark: !isPro,
      });

      const link = document.createElement('a');
      link.download = `snapstudio-${exportScale}x-${Date.now()}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showNotice(`Exported ${exportScale}x PNG successfully!`);
    } catch (err) {
      console.error('Export failed:', err);
      showNotice('Export encountered an issue. Try 1x or 2x scale.');
    } finally {
      setIsExporting(false);
    }
  };

  const resetDefaults = () => {
    setBackground(GRADIENTS[0].value);
    setPadding(48);
    setBorderRadius(14);
    setShadowIntensity(35);
    setFrameStyle('macos-dark');
    setAspectRatio('auto');
    showNotice('Style settings reset to defaults.');
  };

  const computedShadow =
    shadowIntensity === 0
      ? 'none'
      : `0 ${Math.round(shadowIntensity * 0.6)}px ${Math.round(shadowIntensity * 1.5)}px -${Math.round(
          shadowIntensity * 0.2
        )}px rgba(0, 0, 0, ${Math.min(0.65, shadowIntensity / 100 + 0.15)})`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="min-h-16 border-b border-slate-800 px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 bg-slate-900/70 backdrop-blur">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-md shadow-indigo-500/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold tracking-tight text-lg">SnapStudio</span>
          <span className="hidden md:inline-block text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
            100% Client-Side
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          {isPro ? (
            <button
              onClick={() => setIsUpgradeModalOpen(true)}
              className="text-xs px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/20 transition flex items-center gap-1.5 font-medium cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Pro Active
            </button>
          ) : (
            <button
              onClick={() => setIsUpgradeModalOpen(true)}
              className="text-xs px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/40 text-amber-300 hover:bg-amber-500/20 transition flex items-center gap-1.5 font-medium cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Upgrade to Pro
            </button>
          )}

          {imageSrc && (
            <>
              <button
                onClick={loadSampleScreenshot}
                className="text-xs sm:text-sm px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-indigo-400" />
                <span className="hidden sm:inline">Sample</span>
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-xs sm:text-sm px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span className="hidden sm:inline">Replace</span>
              </button>
            </>
          )}

          <button
            onClick={handleExport}
            disabled={!imageSrc || isExporting}
            className="text-xs sm:text-sm font-medium px-3.5 sm:px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition flex items-center gap-2 shadow-lg shadow-indigo-600/20 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {isExporting ? 'Rendering...' : `Export ${exportScale}x PNG`}
          </button>
        </div>
      </header>

      {/* Non-intrusive Status Toast */}
      {statusBanner && (
        <div className="bg-indigo-950/90 border-b border-indigo-500/30 px-4 py-2 text-xs text-indigo-200 flex items-center justify-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Preview Stage */}
        <main
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="flex-1 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] p-4 sm:p-8 lg:p-10 flex items-center justify-center min-h-[420px]"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleImageFile(e.target.files?.[0])}
          />

          {!imageSrc ? (
            <div className="w-full max-w-xl border-2 border-dashed border-slate-700 hover:border-indigo-500/80 bg-slate-900/80 rounded-2xl p-8 sm:p-12 text-center transition">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-14 h-14 rounded-2xl bg-slate-800 hover:bg-indigo-500/20 mx-auto flex items-center justify-center mb-4 transition cursor-pointer"
              >
                <ImageIcon className="w-7 h-7 text-slate-400 hover:text-indigo-400" />
              </div>
              <h2 className="text-lg font-semibold text-slate-100 mb-1.5">
                Drop a screenshot, upload, or press{' '}
                <kbd className="px-2 py-0.5 text-xs bg-slate-800 border border-slate-700 rounded text-slate-200">
                  Ctrl + V
                </kbd>
              </h2>
              <p className="text-sm text-slate-400 mb-6">
                All rendering happens locally in your browser. Zero server uploads.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={loadSampleScreenshot}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  Try Sample Dashboard
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium border border-slate-700 transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  Choose Image File
                </button>
              </div>
            </div>
          ) : (
            <div className="max-w-full flex items-center justify-center">
              <div
                ref={canvasRef}
                style={{
                  background,
                  padding: `${padding}px`,
                  aspectRatio: aspectRatio === 'auto' ? undefined : aspectRatio,
                  width:
                    aspectRatio === 'auto'
                      ? undefined
                      : aspectRatio === '1 / 1'
                        ? 'min(100%, 420px)'
                        : 'min(100%, 640px)',
                }}
                className="relative flex items-center justify-center transition-all duration-150 overflow-hidden select-none max-w-full"
              >
                <div
                  style={{
                    borderRadius: `${borderRadius}px`,
                    boxShadow: computedShadow,
                  }}
                  className="overflow-hidden transition-all duration-150 bg-slate-900 max-w-full max-h-full flex flex-col"
                >
                  {frameStyle !== 'none' && (
                    <div
                      className={`h-8 px-3.5 shrink-0 flex items-center gap-2 border-b ${
                        frameStyle === 'macos-light'
                          ? 'bg-slate-100 border-slate-200'
                          : 'bg-slate-800 border-slate-700/80'
                      }`}
                    >
                      <span className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                      <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                      <span className="w-3 h-3 rounded-full bg-[#27c93f]" />
                    </div>
                  )}

                  <img
                    src={imageSrc}
                    alt="Beautified preview"
                    className="block max-w-full max-h-[54vh] object-contain"
                  />
                </div>

                {!isPro && (
                  <button
                    onClick={() => setIsUpgradeModalOpen(true)}
                    title="Click to remove watermark"
                    className="absolute bottom-2.5 right-3.5 text-[11px] font-medium tracking-wide text-white/85 hover:text-white bg-black/45 hover:bg-black/65 backdrop-blur-sm px-2.5 py-0.5 rounded transition cursor-pointer"
                  >
                    Made with SnapStudio
                  </button>
                )}
              </div>
            </div>
          )}
        </main>

        {/* Right Controls Sidebar */}
        <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-slate-800 bg-slate-900 p-5 flex flex-col gap-6 shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> Style Controls
            </span>
            <button
              onClick={resetDefaults}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* Background Gradients */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2.5">
              Background Gradient
            </label>
            <div className="grid grid-cols-4 gap-2">
              {GRADIENTS.map((g) => (
                <button
                  key={g.name}
                  title={g.name}
                  onClick={() => setBackground(g.value)}
                  style={{ background: g.value }}
                  className={`h-9 rounded-lg border-2 transition cursor-pointer ${
                    background === g.value
                      ? 'border-white scale-105 shadow-md'
                      : 'border-transparent opacity-80 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Window Frame Style */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Browser / Window Frame
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'none', label: 'None' },
                { id: 'macos-light', label: 'Light' },
                { id: 'macos-dark', label: 'Dark' },
              ].map((frame) => (
                <button
                  key={frame.id}
                  onClick={() => setFrameStyle(frame.id)}
                  className={`py-1.5 px-2 text-xs rounded-lg border transition cursor-pointer ${
                    frameStyle === frame.id
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 font-medium'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {frame.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Padding</span>
                <span className="text-slate-400">{padding}px</span>
              </div>
              <input
                type="range"
                min="16"
                max="120"
                value={padding}
                onChange={(e) => setPadding(Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Corner Roundness</span>
                <span className="text-slate-400">{borderRadius}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="32"
                value={borderRadius}
                onChange={(e) => setBorderRadius(Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Drop Shadow</span>
                <span className="text-slate-400">{shadowIntensity}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="80"
                value={shadowIntensity}
                onChange={(e) => setShadowIntensity(Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Aspect Ratio */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2 flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-slate-400" /> Canvas Ratio
            </label>
            <div className="grid grid-cols-2 gap-2">
              {ASPECT_RATIOS.map((ratio) => (
                <button
                  key={ratio.label}
                  onClick={() => setAspectRatio(ratio.value)}
                  className={`py-1.5 px-2.5 text-xs rounded-lg border text-left transition cursor-pointer ${
                    aspectRatio === ratio.value
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 font-medium'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {ratio.label}
                </button>
              ))}
            </div>
          </div>

          {/* Export Resolution Selector */}
          <div className="pt-2 border-t border-slate-800">
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Export Resolution
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { scale: 1, label: '1x Std', proOnly: false },
                { scale: 2, label: '2x HD', proOnly: false },
                { scale: 4, label: '4x Ultra', proOnly: true },
              ].map((opt) => (
                <button
                  key={opt.scale}
                  onClick={() => {
                    if (opt.proOnly && !isPro) {
                      setIsUpgradeModalOpen(true);
                    } else {
                      setExportScale(opt.scale);
                    }
                  }}
                  className={`py-2 px-2 text-xs rounded-lg border flex items-center justify-center gap-1 transition cursor-pointer ${
                    exportScale === opt.scale
                      ? 'bg-indigo-600 border-indigo-500 text-white font-semibold'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {opt.label}
                  {opt.proOnly && !isPro && <Lock className="w-3 h-3 text-amber-400" />}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Publisher Footer on Main Page */}
      <footer className="border-t border-slate-800 bg-slate-900/90 px-4 sm:px-6 py-3 text-center text-xs text-slate-400">
        Published by <span className="text-slate-200 font-medium">Vivitarcolor</span> · © 2026
        Vivitarcolor. All rights reserved.
      </footer>

      {/* UPGRADE & LICENSE MANAGEMENT MODAL */}
      {isUpgradeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => {
                setIsUpgradeModalOpen(false);
                setLicenseError('');
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {isPro ? (
              <div>
                <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-1">SnapStudio Pro is Active</h3>
                <p className="text-sm text-slate-400 mb-4">
                  4x Ultra-HD exports and watermark-free rendering are unlocked on this browser.
                </p>

                <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 mb-5 text-xs font-mono text-slate-300 flex justify-between items-center gap-2">
                  <span className="truncate">
                    Key: {licenseData?.licenseKey?.slice(0, 10)}••••
                    {licenseData?.licenseKey?.slice(-6)}
                  </span>
                  <span className="text-emerald-400 shrink-0">Verified</span>
                </div>

                <button
                  onClick={deactivateCurrentDevice}
                  disabled={licenseLoading}
                  className="w-full py-2.5 px-4 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-sm font-medium transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  {licenseLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Deactivate License on This Browser'
                  )}
                </button>
              </div>
            ) : (
              <div>
                <div className="w-11 h-11 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center mb-4">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white mb-1">Unlock SnapStudio Pro</h3>
                <p className="text-sm text-slate-400 mb-4">
                  One-time payment. No subscriptions. Instant unlock.
                </p>

                <ul className="space-y-2 text-sm text-slate-300 mb-5">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    Remove the &ldquo;Made with SnapStudio&rdquo; watermark
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    Unlock 4x Ultra-HD Retina PNG exports
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    Activate on up to 3 browsers/devices
                  </li>
                </ul>

                <div className="mb-5">
                  <button
                    onClick={launchCheckout}
                    className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 cursor-pointer"
                  >
                    Get Lifetime Pro Pass — $19
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>

                <div className="border-t border-slate-800 pt-4">
                  <label className="block text-xs font-medium text-slate-400 mb-2 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5" /> Paste your Polar license key to activate:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={licenseInput}
                      onChange={(e) => setLicenseInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && licenseInput.trim() && !licenseLoading) {
                          activateLicenseKey(licenseInput);
                        }
                      }}
                      placeholder="SNAP-XXXX-XXXX-XXXX-XXXX"
                      className="flex-1 bg-slate-950 border border-slate-700 focus:border-indigo-500 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 outline-none"
                    />
                    <button
                      onClick={() => activateLicenseKey(licenseInput)}
                      disabled={licenseLoading || !licenseInput.trim()}
                      className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs font-medium text-white transition flex items-center gap-1.5 cursor-pointer"
                    >
                      {licenseLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Activate'}
                    </button>
                  </div>
                  {licenseError && (
                    <p className="text-xs text-amber-300 mt-2 flex items-start gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{licenseError}</span>
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}