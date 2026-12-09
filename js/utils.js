const Utils = {
  formatNum(val, decimals = 0) {
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(val);
  },

  escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  parseLocalizedNumber(rawVal) {
    if (rawVal === '' || rawVal === null || rawVal === undefined) return 0;
    if (typeof rawVal === 'number') return isNaN(rawVal) ? 0 : rawVal;
    let str = String(rawVal).trim().replace(/\s/g, '');
    if (str.includes(',') && str.includes('.')) {
      str = str.replace(/,/g, '');
    } else if (str.includes(',') && !str.includes('.')) {
      str = str.replace(',', '.');
    }
    const num = parseFloat(str.replace(/[^\d.-]/g, ''));
    return isNaN(num) ? 0 : num;
  },

  normalizeDateStr(val) {
    if (!val) return '';
    let rawDate = String(val).trim().split(' ')[0];
    if (/^\d{1,2}[/-]\d{1,2}[/-]\d{4}$/.test(rawDate)) {
      const [d, m, y] = rawDate.split(/[/-]/);
      rawDate = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    }
    return rawDate;
  },

  parseDateToUTC(dateStr) {
    if (!dateStr) return null;
    const clean = this.normalizeDateStr(dateStr);
    const isoMatch = clean.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (isoMatch) {
      const y = parseInt(isoMatch[1], 10);
      const m = parseInt(isoMatch[2], 10) - 1;
      const d = parseInt(isoMatch[3], 10);
      const dt = new Date(Date.UTC(y, m, d));
      return isNaN(dt.getTime()) ? null : dt;
    }
    const parsed = new Date(clean);
    if (isNaN(parsed.getTime())) return null;
    return new Date(Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()));
  },

  formatDateID(dateStr) {
    if (!dateStr) return '-';
    const cleanDate = String(dateStr).split(' ')[0];
    const parts = cleanDate.split('-');
    if (parts.length !== 3) return dateStr;
    const mIdx = parseInt(parts[1], 10) - 1;
    return `${parts[2]} ${AppConfig.MONTH_NAMES[mIdx] || parts[1]} ${parts[0]}`;
  },

  parseDateTimeMs(val) {
    if (!val) return NaN;
    const str = String(val).trim();
    if (!str) return NaN;

    const isoLike = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s]+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
    if (isoLike) {
      return new Date(
        parseInt(isoLike[1], 10),
        parseInt(isoLike[2], 10) - 1,
        parseInt(isoLike[3], 10),
        isoLike[4] !== undefined ? parseInt(isoLike[4], 10) : 0,
        isoLike[5] !== undefined ? parseInt(isoLike[5], 10) : 0,
        isoLike[6] !== undefined ? parseInt(isoLike[6], 10) : 0
      ).getTime();
    }

    const dmyLike = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})(?:[T\s]+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
    if (dmyLike) {
      return new Date(
        parseInt(dmyLike[3], 10),
        parseInt(dmyLike[2], 10) - 1,
        parseInt(dmyLike[1], 10),
        dmyLike[4] !== undefined ? parseInt(dmyLike[4], 10) : 0,
        dmyLike[5] !== undefined ? parseInt(dmyLike[5], 10) : 0,
        dmyLike[6] !== undefined ? parseInt(dmyLike[6], 10) : 0
      ).getTime();
    }

    const parsed = Date.parse(str);
    return isNaN(parsed) ? NaN : parsed;
  },

  getLatestUpdatedAt(mod) {
    if (!mod || !Array.isArray(mod.data) || mod.data.length === 0) return '-';
    const updatedCol = mod.columns.find(c => c.toLowerCase().trim() === 'updated_at');
    if (!updatedCol) return '-';

    let latestRaw = '';
    let latestMs = -Infinity;

    mod.data.forEach(row => {
      const raw = row[updatedCol] !== undefined && row[updatedCol] !== null ? String(row[updatedCol]).trim() : '';
      if (!raw || raw === '-' || raw.toLowerCase() === 'null' || raw.toLowerCase() === 'none') return;

      const ms = this.parseDateTimeMs(raw);
      if (!isNaN(ms)) {
        if (ms > latestMs) {
          latestMs = ms;
          latestRaw = raw;
        }
      } else if (latestMs === -Infinity && raw > latestRaw) {
        latestRaw = raw;
      }
    });

    if (!latestRaw) return '-';

    const isoMatch = latestRaw.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s]+(\d{1,2}:\d{2}(?::\d{2})?))?/);
    if (isoMatch) {
      const mIdx = parseInt(isoMatch[2], 10) - 1;
      const timePart = isoMatch[4] ? ` ${isoMatch[4]}` : '';
      return `${isoMatch[3].padStart(2, '0')} ${AppConfig.MONTH_NAMES[mIdx] || isoMatch[2]} ${isoMatch[1]}${timePart}`;
    }

    const dmyMatch = latestRaw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})(?:[T\s]+(\d{1,2}:\d{2}(?::\d{2})?))?/);
    if (dmyMatch) {
      const mIdx = parseInt(dmyMatch[2], 10) - 1;
      const timePart = dmyMatch[4] ? ` ${dmyMatch[4]}` : '';
      return `${dmyMatch[1].padStart(2, '0')} ${AppConfig.MONTH_NAMES[mIdx] || dmyMatch[2]} ${dmyMatch[3]}${timePart}`;
    }

    return latestRaw;
  },

  extractYear(dateStr) {
    if (!dateStr) return null;
    const match = String(dateStr).match(/\b(20\d{2}|19\d{2})\b/);
    if (match) return match[1];
    const parsed = new Date(dateStr);
    return isNaN(parsed.getTime()) ? null : parsed.getFullYear().toString();
  },

  formatHeaderLabel(colName) {
    return colName
      .replace(/_/g, ' ')
      .replace(/\b\w/g, l => l.toUpperCase());
  },

  computeWOCompletionStats(rows, dateCol, approveCol, woCol) {
    if (!dateCol || !approveCol) return null;
    const MS_PER_DAY = 1000 * 60 * 60 * 24;
    const woMap = new Map();
    let rowLevelCount = 0;

    rows.forEach((row, idx) => {
      const startDt = this.parseDateToUTC(row[dateCol]);
      const endDt = this.parseDateToUTC(row[approveCol]);
      if (!startDt || !endDt) return;

      const diffDays = Math.round((endDt.getTime() - startDt.getTime()) / MS_PER_DAY);
      if (diffDays < 0) return;

      rowLevelCount++;
      const woKeyRaw = woCol ? String(row[woCol] || '').trim() : '';
      const woKey = woKeyRaw || `__ROW_${idx}`;
      if (!woMap.has(woKey)) {
        woMap.set(woKey, { totalDays: diffDays, count: 1 });
      } else {
        const item = woMap.get(woKey);
        item.totalDays += diffDays;
        item.count += 1;
      }
    });

    if (rowLevelCount === 0) return null;

    let woTotalDays = 0;
    woMap.forEach(item => {
      woTotalDays += item.totalDays / item.count;
    });

    return {
      avgDays: woTotalDays / woMap.size,
      woCount: woMap.size,
      rowCount: rowLevelCount
    };
  },

  showToast(message) {
    const toastEl = document.getElementById('toast');
    const msgEl = document.getElementById('toast-message');
    if (!toastEl || !msgEl) return;
    msgEl.textContent = message;
    toastEl.classList.remove('translate-y-20', 'opacity-0');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      toastEl.classList.add('translate-y-20', 'opacity-0');
    }, 3500);
  }
};