const ReviewKabelModule = {
  parseWorkbook(arrayBuffer, sourceName = 'Cable_System_SKKL.xlsx') {
    if (typeof XLSX === 'undefined') return false;
    const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: true, raw: false });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    if (!worksheet) return false;

    const sheetMatrix = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '', blankrows: false });
    if (!Array.isArray(sheetMatrix) || sheetMatrix.length < 2) return false;

    let headerRowIdx = 0;
    for (let i = 0; i < Math.min(sheetMatrix.length, 10); i++) {
      const rowNorm = sheetMatrix[i].map(c => String(c ?? '').toLowerCase().trim());
      if (rowNorm.some(h => h.includes('system') || h.includes('link') || h.includes('manufacturer') || h.includes('armoring'))) {
        headerRowIdx = i;
        break;
      }
    }

    const rawHeaders = sheetMatrix[headerRowIdx].map(h => String(h ?? '').trim());
    const dataRows = sheetMatrix.slice(headerRowIdx + 1);

    const findColIdx = (candidates) => {
      for (const cand of candidates) {
        const exactIdx = rawHeaders.findIndex(h => h.toLowerCase() === cand);
        if (exactIdx !== -1) return exactIdx;
      }
      for (const cand of candidates) {
        const partialIdx = rawHeaders.findIndex(h => h.toLowerCase().includes(cand));
        if (partialIdx !== -1) return partialIdx;
      }
      return -1;
    };

    const idxSystem = findColIdx(['system / link', 'system/link', 'system', 'link']);
    const idxMfg = findColIdx(['manufacturer', 'mfg', 'pabrik']);
    const idxCableType = findColIdx(['cable type', 'cable_type', 'tipe kabel']);
    const idxCoreType = findColIdx(['core type', 'core_type']);
    const idxCoreCount = findColIdx(['# core', '#core', 'core', 'jumlah core']);
    const idxArmoring = findColIdx(['armoring', 'armor']);
    const idxMinWd = findColIdx(['min. wd (mtr)', 'min wd (mtr)', 'min. wd', 'min wd (m)', 'min wd', 'min_wd']);
    const idxMaxWd = findColIdx(['max. wd (mtr)', 'max wd (mtr)', 'max. wd', 'max wd (m)', 'max wd', 'max_wd']);
    const idxMinSpare = findColIdx(['min. spare (m)', 'min spare (m)', 'min. spare (mtr)', 'min spare (mtr)', 'min. spare', 'min spare', 'min_spare']);

    const getCell = (rowArr, colIdx) => (colIdx >= 0 && rowArr[colIdx] !== undefined ? rowArr[colIdx] : '');

    let lastSystem = '';
    let lastMfg = '';
    let lastCableType = '';
    let lastCoreType = '';
    let lastCoreCount = '';

    const parsed = dataRows
      .map(r => {
        const sysRaw = String(getCell(r, idxSystem)).trim();
        const mfgRaw = String(getCell(r, idxMfg)).trim();
        const cTypeRaw = String(getCell(r, idxCableType)).trim();
        const coreTypeRaw = String(getCell(r, idxCoreType)).trim();
        const coreCountRaw = String(getCell(r, idxCoreCount)).trim();
        const armRaw = String(getCell(r, idxArmoring)).trim();
        const minWdRaw = getCell(r, idxMinWd);
        const maxWdRaw = getCell(r, idxMaxWd);
        const minSpareRaw = getCell(r, idxMinSpare);

        if (!sysRaw && !mfgRaw && !armRaw) return null;
        if (sysRaw.toLowerCase().startsWith('total') || mfgRaw.toLowerCase().startsWith('total')) return null;

        if (sysRaw) lastSystem = sysRaw;
        if (mfgRaw) lastMfg = mfgRaw;
        if (cTypeRaw) lastCableType = cTypeRaw;
        if (coreTypeRaw) lastCoreType = coreTypeRaw;
        if (coreCountRaw) lastCoreCount = coreCountRaw;

        const minWdVal = Utils.parseLocalizedNumber(minWdRaw);
        const maxWdVal = Utils.parseLocalizedNumber(maxWdRaw);
        const hasMinSpare = String(minSpareRaw ?? '').trim() !== '';
        const minSpareVal = hasMinSpare ? Utils.parseLocalizedNumber(minSpareRaw) : (maxWdVal * 3 * 5);

        return {
          system: lastSystem,
          mfg: lastMfg,
          cableType: lastCableType,
          coreType: lastCoreType,
          coreCount: lastCoreCount,
          armoring: armRaw,
          minWd: minWdVal,
          maxWd: maxWdVal,
          minSpare: minSpareVal
        };
      })
      .filter(item => item && item.system && item.armoring);

    if (parsed.length === 0) return false;

    AppState.reviewKabel.masterRows = parsed;
    AppState.reviewKabel.sourceLabel = sourceName;
    return true;
  },

  async loadDefaultXLSX(notify = false) {
    AppState.reviewKabel.masterRows = [];
    try {
      const cacheBusterUrl = `${AppConfig.REVIEW_KABEL_FILE}?t=${Date.now()}`;
      const res = await fetch(cacheBusterUrl, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = await res.arrayBuffer();
      const ok = this.parseWorkbook(buf, 'Cable_System_SKKL.xlsx');
      if (!ok) throw new Error('Sheet kosong atau format header tidak dikenali');
      if (notify) {
        Utils.showToast(`Berhasil memuat ulang ${AppState.reviewKabel.masterRows.length} baris dari Cable_System_SKKL.xlsx`);
      }
    } catch (err) {
      console.warn('Gagal konversi Cable_System_SKKL.xlsx:', err);
      AppState.reviewKabel.masterRows = [...AppConfig.REVIEW_KABEL_FALLBACK];
      AppState.reviewKabel.sourceLabel = 'Cable_System_SKKL.xlsx (Fallback)';
      if (notify) {
        Utils.showToast('File Cable_System_SKKL.xlsx tidak terbaca otomatis, menggunakan data fallback.');
      }
    } finally {
      this.renderTable();
    }
  },

  async refreshCalculation(notify = true) {
    await Promise.all([
      this.loadDefaultXLSX(false),
      DataModule.loadCSV('stock', false)
    ]);
    this.renderTable();
    if (notify) {
      Utils.showToast(`Kalkulasi Review Kabel diperbarui (${AppState.reviewKabel.masterRows.length} baris master)`);
    }
  },

  buildComputedRows() {
    const mod = AppState.modules.stock;
    const rows = Array.isArray(mod.data) ? mod.data : [];
    const cols = Array.isArray(mod.columns) ? mod.columns : [];

    const findCol = (exactList, partialList = []) => {
      for (const e of exactList) {
        const hit = cols.find(c => c.toLowerCase().trim() === e);
        if (hit) return hit;
      }
      for (const p of partialList) {
        const hit = cols.find(c => c.toLowerCase().includes(p));
        if (hit) return hit;
      }
      return '';
    };

    const depoCol = findCol(['depo location', 'depo_location', 'lokasi depo', 'depo'], ['depo', 'lokasi']) || mod.schema.depoCol;
    const statusCol = findCol(['cable_status', 'cable status', 'status'], ['status']) || mod.schema.statusCol;
    const mfgCol = findCol(['manufacturer', 'pabrik', 'merk'], ['mfg', 'manuf']) || mod.schema.mfgCol;
    const cableTypeCol = findCol(['cable_type', 'cable type', 'tipe_kabel'], ['cable_type', 'cable type']) || mod.schema.cat1Col;
    const coreTypeCol = findCol(['core_type', 'core type'], ['core_type', 'core type']) || mod.schema.cat3Col;
    const armoringCol = findCol(['armoring', 'armor'], ['armor']) || mod.schema.cat2Col;
    const qtyCol = findCol(['length (m)', 'length (mtr)', 'panjang (mtr)', 'panjang (m)', 'panjang', 'length'], ['length', 'panjang']) || mod.schema.qtyCol;
    const coreCountCol = cols.find(c => {
      const low = c.toLowerCase().trim();
      return low === '# core' || low === '#core' || low === 'core' || low === 'jumlah_core' || low === 'core_count' || (low.includes('#') && low.includes('core'));
    }) || '';

    const normVal = (v) => String(v ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
    const stockEntries = [];

    rows.forEach(r => {
      const stVal = statusCol ? String(r[statusCol] ?? '').trim().toLowerCase() : '';
      if (stVal !== 'spare') return;

      const depoRaw = depoCol ? String(r[depoCol] ?? '').trim().toLowerCase() : '';
      const isBatam = depoRaw.includes('batam');
      const isMakassar = depoRaw.includes('makassar');
      if (!isBatam && !isMakassar) return;

      const lenM = qtyCol ? Utils.parseLocalizedNumber(r[qtyCol]) : 0;
      if (lenM <= 0) return;

      stockEntries.push({
        isBatam,
        isMakassar,
        mfg: normVal(mfgCol ? r[mfgCol] : ''),
        cableType: normVal(cableTypeCol ? r[cableTypeCol] : ''),
        coreType: normVal(coreTypeCol ? r[coreTypeCol] : ''),
        coreNum: normVal(coreCountCol ? r[coreCountCol] : ''),
        armoring: normVal(armoringCol ? r[armoringCol] : ''),
        lenM
      });
    });

    const activeMasterRows = AppState.reviewKabel.masterRows.length > 0
      ? AppState.reviewKabel.masterRows
      : AppConfig.REVIEW_KABEL_FALLBACK;

    const isCableTypeMatch = (masterTypeRaw, stockTypeVal) => {
      if (normVal(masterTypeRaw) === stockTypeVal) return true;
      return String(masterTypeRaw ?? '')
        .split(/[/,;|]+/)
        .map(p => normVal(p))
        .filter(Boolean)
        .includes(stockTypeVal);
    };

    const parseCoreNumber = (val) => {
      const m = String(val ?? '').match(/\d+(?:\.\d+)?/);
      return m ? parseFloat(m[0]) : NaN;
    };

    return activeMasterRows.map(item => {
      const mfgKey = normVal(item.mfg);
      const coreTypeKey = normVal(item.coreType);
      const coreNumKey = normVal(item.coreCount);
      const masterCoreNum = parseCoreNumber(item.coreCount);
      const armKey = normVal(item.armoring);

      let stockBatam = 0;
      let stockMakassar = 0;

      stockEntries.forEach(st => {
        if (mfgKey !== st.mfg) return;
        if (!isCableTypeMatch(item.cableType, st.cableType)) return;
        if (coreTypeKey !== st.coreType) return;
        const stockCoreNum = parseCoreNumber(st.coreNum);
        if (!isNaN(masterCoreNum) && !isNaN(stockCoreNum)) {
          if (stockCoreNum < masterCoreNum) return;
        } else if (coreNumKey !== st.coreNum) {
          return;
        }
        if (armKey !== st.armoring) return;

        if (st.isBatam) stockBatam += st.lenM;
        if (st.isMakassar) stockMakassar += st.lenM;
      });

      const minSpare = (typeof item.minSpare === 'number' && !isNaN(item.minSpare))
        ? item.minSpare
        : (item.maxWd * 3 * 5);
      const totalStock = stockBatam + stockMakassar;
      const isKurang = totalStock < minSpare;
      const resumeStock = isKurang ? 'Kurang' : 'Cukup';
      const pctStock = minSpare > 0 ? (totalStock / minSpare) * 100 : 100;
      const usulan = isKurang ? (minSpare - totalStock) : 0;

      let prioritas = '-';
      if (pctStock <= 60) prioritas = 'Prioritas-1';
      else if (pctStock <= 80) prioritas = 'Prioritas-2';
      else if (pctStock < 100) prioritas = 'Prioritas-3';

      return {
        ...item,
        minSpare,
        stockBatam,
        stockMakassar,
        totalStock,
        resumeStock,
        pctStock,
        usulan,
        prioritas
      };
    });
  },

  getFilteredRows() {
    const computedRows = this.buildComputedRows();
    const searchInput = document.getElementById('review-kabel-search');
    const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
    if (!q) return computedRows;

    return computedRows.filter(row => {
      const searchable = [
        row.system,
        row.mfg,
        row.cableType,
        row.coreType,
        row.coreCount,
        row.armoring,
        row.resumeStock,
        row.prioritas
      ].join(' ').toLowerCase();
      return searchable.includes(q);
    });
  },

  clearSearch() {
    const searchInput = document.getElementById('review-kabel-search');
    if (searchInput) {
      searchInput.value = '';
      searchInput.focus();
    }
    this.renderTable();
  },

  formatSystemLinkWrapped(systemText) {
    const raw = String(systemText ?? '').trim();
    if (!raw) return '-';
    const segments = raw.split(',').map(part => part.trim()).filter(Boolean);
    if (segments.length <= 1) return Utils.escapeHtml(raw);
    return segments
      .map((seg, idx) => `<span class="block">${Utils.escapeHtml(seg + (idx < segments.length - 1 ? ',' : ''))}</span>`)
      .join('');
  },

  renderTable() {
    const tbody = document.getElementById('review-kabel-tbody');
    const countBadge = document.getElementById('nav-review-kabel-count');
    const filterBadge = document.getElementById('review-kabel-filter-badge');
    const searchInput = document.getElementById('review-kabel-search');
    const clearBtn = document.getElementById('review-kabel-search-clear');
    const sourceInfo = document.getElementById('review-kabel-source-info');
    if (!tbody) return;

    const allComputed = this.buildComputedRows();
    const computedRows = this.getFilteredRows();

    if (countBadge) countBadge.textContent = Utils.formatNum(allComputed.length);
    if (filterBadge) {
      const kurangCount = computedRows.filter(r => r.resumeStock === 'Kurang').length;
      filterBadge.textContent = `${Utils.formatNum(computedRows.length)} Baris • ${Utils.formatNum(kurangCount)} Kurang`;
    }
    if (clearBtn && searchInput) {
      clearBtn.classList.toggle('hidden', searchInput.value.trim() === '');
    }
    if (sourceInfo) {
      sourceInfo.innerHTML = `Sumber data master <code class="bg-slate-100 px-1 rounded">${Utils.escapeHtml(AppState.reviewKabel.sourceLabel)}</code> dibandingkan stok spare Depo Telkom Batam &amp; Makassar. <b style="color: red;">Min. Spare = 3 * 5 * Max. WD</b>`;
    }

    if (computedRows.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="16" class="py-8 text-center text-xs text-slate-400">
            Tidak ada data kabel yang sesuai dengan pencarian Anda.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = computedRows.map((row, idx) => {
      const prevRow = idx > 0 ? computedRows[idx - 1] : null;
      const isNewSystemGroup = !prevRow || prevRow.system !== row.system;
      const rowBorderCls = isNewSystemGroup && idx > 0 ? 'border-t-2 border-slate-200' : '';

      const resumeBadge = row.resumeStock === 'Kurang'
        ? '<span class="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">Kurang</span>'
        : '<span class="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Cukup</span>';

      let prioBadge = '<span class="text-slate-400 font-semibold">-</span>';
      if (row.prioritas === 'Prioritas-1') {
        prioBadge = '<span class="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-600 text-white shadow-2xs">Prioritas-1</span>';
      } else if (row.prioritas === 'Prioritas-2') {
        prioBadge = '<span class="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-500 text-white shadow-2xs">Prioritas-2</span>';
      } else if (row.prioritas === 'Prioritas-3') {
        prioBadge = '<span class="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-sky-100 text-sky-800 border border-sky-200">Prioritas-3</span>';
      }

      const pctColorCls = row.pctStock <= 60
        ? 'text-rose-700 font-bold'
        : row.pctStock <= 80
          ? 'text-amber-700 font-bold'
          : row.pctStock < 100
            ? 'text-sky-700 font-semibold'
            : 'text-emerald-700 font-semibold';

      return `
        <tr class="hover:bg-slate-200/90 transition-colors ${rowBorderCls}">
          <td class="font-medium text-slate-800 system-link-cell">${this.formatSystemLinkWrapped(row.system)}</td>
          <td class="font-semibold text-slate-700 nowrap-col">${Utils.escapeHtml(row.mfg)}</td>
          <td class="text-center text-slate-700 nowrap-col">${Utils.escapeHtml(row.cableType)}</td>
          <td class="text-center text-slate-700 nowrap-col">${Utils.escapeHtml(row.coreType)}</td>
          <td class="text-center font-mono text-slate-700 num-cell">${Utils.escapeHtml(row.coreCount)}</td>
          <td class="text-center font-semibold text-slate-700 nowrap-col">${Utils.escapeHtml(row.armoring)}</td>
          <td class="text-right font-mono text-slate-600 num-cell">${Utils.formatNum(row.minWd, 0)}</td>
          <td class="text-right font-mono text-slate-700 num-cell">${Utils.formatNum(row.maxWd, 0)}</td>
          <td class="text-right font-mono font-semibold text-slate-800 bg-slate-50/70 num-cell">${Utils.formatNum(row.minSpare, 0)}</td>
          <td class="text-right font-mono num-cell ${row.stockBatam > 0 ? 'text-slate-800 font-medium' : 'text-slate-300'}">${Utils.formatNum(row.stockBatam, 0)}</td>
          <td class="text-right font-mono num-cell ${row.stockMakassar > 0 ? 'text-slate-800 font-medium' : 'text-slate-300'}">${Utils.formatNum(row.stockMakassar, 0)}</td>
          <td class="text-right font-mono font-bold text-teal-700 bg-teal-50/40 num-cell">${Utils.formatNum(row.totalStock, 0)}</td>
          <td class="text-center nowrap-col">${resumeBadge}</td>
          <td class="text-right font-mono num-cell ${pctColorCls}">${Utils.formatNum(row.pctStock, 1)}%</td>
          <td class="text-right font-mono font-bold num-cell ${row.usulan > 0 ? 'text-amber-700 bg-amber-50/50' : 'text-slate-300'}">${row.usulan > 0 ? Utils.formatNum(row.usulan, 0) : '0'}</td>
          <td class="text-center nowrap-col">${prioBadge}</td>
        </tr>
      `;
    }).join('');
  },

  downloadXLSX() {
    if (typeof XLSX === 'undefined') {
      Utils.showToast('Library XLSX belum siap, coba lagi beberapa saat.');
      return;
    }

    const computedRows = this.getFilteredRows();
    if (computedRows.length === 0) {
      Utils.showToast('Tidak ada data Review Kabel yang cocok untuk diekspor');
      return;
    }

    const headers = [
      'System / Link',
      'Manufacturer',
      'Cable Type',
      'Core Type',
      '# Core',
      'Armoring',
      'Min WD (m)',
      'Max WD (m)',
      'Min. Spare (m)',
      'Stock Batam (m)',
      'Stock Makassar (m)',
      'Total Stock (m)',
      'Resume Stock',
      '% Stock',
      'Usulan Penambahan (m)',
      'Prioritas'
    ];

    const aoaData = [headers];
    computedRows.forEach(r => {
      aoaData.push([
        r.system,
        r.mfg,
        r.cableType,
        r.coreType,
        Number(r.coreCount) || r.coreCount,
        r.armoring,
        r.minWd,
        r.maxWd,
        r.minSpare,
        r.stockBatam,
        r.stockMakassar,
        r.totalStock,
        r.resumeStock,
        Number(r.pctStock.toFixed(1)),
        r.usulan,
        r.prioritas
      ]);
    });

    ExportModule.writeWorkbook(aoaData, 'Review Kabel SKKL', `review_ketersediaan_kabel_skkl_${new Date().toISOString().slice(0, 10)}.xlsx`, 46);
    Utils.showToast(`Berhasil mengunduh ${computedRows.length} baris Review Kabel ke XLSX`);
  }
};