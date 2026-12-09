const RecapModule = {
  buildCableTx(filteredData, { jenisCol, mfgCol, qtyCol, cat1Col, cat2Col, cat3Col }) {
    const groupMap = new Map();

    filteredData.forEach(row => {
      const mfgVal = (mfgCol && row[mfgCol] !== undefined && String(row[mfgCol]).trim() !== '') ? String(row[mfgCol]).trim() : '-';
      const cTypeVal = (cat1Col && row[cat1Col] !== undefined && String(row[cat1Col]).trim() !== '') ? String(row[cat1Col]).trim() : '-';
      const armVal = (cat2Col && row[cat2Col] !== undefined && String(row[cat2Col]).trim() !== '') ? String(row[cat2Col]).trim() : '-';
      const coreTypeVal = (cat3Col && row[cat3Col] !== undefined && String(row[cat3Col]).trim() !== '') ? String(row[cat3Col]).trim() : '-';
      const lenM = qtyCol ? (Number(row[qtyCol]) || 0) : 0;
      const jenisVal = jenisCol ? String(row[jenisCol] ?? '').toLowerCase() : 'inbound';
      const isIn = !jenisVal.includes('out');

      const groupKey = `${mfgVal}|||${cTypeVal}|||${armVal}|||${coreTypeVal}`;
      if (!groupMap.has(groupKey)) {
        groupMap.set(groupKey, {
          manufacturer: mfgVal,
          cableType: cTypeVal,
          armoring: armVal,
          coreType: coreTypeVal,
          inboundM: 0,
          outboundM: 0,
          netFlowM: 0
        });
      }

      const entry = groupMap.get(groupKey);
      if (isIn) entry.inboundM += lenM;
      else entry.outboundM += lenM;
      entry.netFlowM = entry.inboundM - entry.outboundM;
    });

    AppState.recapCache.cableTx.rows = Array.from(groupMap.values()).sort((a, b) =>
      a.manufacturer.localeCompare(b.manufacturer, undefined, { numeric: true, sensitivity: 'base' }) ||
      a.cableType.localeCompare(b.cableType, undefined, { numeric: true, sensitivity: 'base' }) ||
      a.armoring.localeCompare(b.armoring, undefined, { numeric: true, sensitivity: 'base' }) ||
      a.coreType.localeCompare(b.coreType, undefined, { numeric: true, sensitivity: 'base' })
    );
    this.renderCableTxFilter();
  },

  renderCableTxFilter() {
    const thead = document.getElementById('cable-tx-recap-head');
    const tbody = document.getElementById('cable-tx-recap-body');
    const tfoot = document.getElementById('cable-tx-recap-foot');
    const badge = document.getElementById('cable-tx-recap-badge');
    const searchInput = document.getElementById('cable-tx-recap-search');
    if (!thead || !tbody || !tfoot) return;

    const { rows } = AppState.recapCache.cableTx;
    const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const visibleRows = q
      ? rows.filter(r =>
          r.manufacturer.toLowerCase().includes(q) ||
          r.cableType.toLowerCase().includes(q) ||
          r.armoring.toLowerCase().includes(q) ||
          r.coreType.toLowerCase().includes(q)
        )
      : rows;

    if (badge) badge.textContent = `${Utils.formatNum(visibleRows.length)} Spesifikasi`;

    thead.innerHTML = `
      <tr>
        <th class="py-3 px-3.5 whitespace-nowrap">No</th>
        <th class="py-3 px-3.5 whitespace-nowrap">Manufacturer</th>
        <th class="py-3 px-3.5 whitespace-nowrap">Cable Type</th>
        <th class="py-3 px-3.5 whitespace-nowrap">Armoring</th>
        <th class="py-3 px-3.5 whitespace-nowrap">Core Type</th>
        <th class="py-3 px-3.5 whitespace-nowrap text-right text-emerald-700">Inbound (m)</th>
        <th class="py-3 px-3.5 whitespace-nowrap text-right text-amber-700">Outbound (m)</th>
        <th class="py-3 px-3.5 whitespace-nowrap text-right bg-sky-50/70 text-sky-800">Net Flow (m)</th>
      </tr>
    `;

    if (visibleRows.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="py-8 text-center text-xs text-slate-400">
            Tidak ada data transaksi kabel yang sesuai dengan filter atau pencarian saat ini.
          </td>
        </tr>
      `;
      tfoot.innerHTML = '';
      return;
    }

    let grandInbound = 0;
    let grandOutbound = 0;
    let grandNetFlow = 0;

    tbody.innerHTML = visibleRows.map((item, idx) => {
      grandInbound += item.inboundM;
      grandOutbound += item.outboundM;
      grandNetFlow += item.netFlowM;
      const netCls = item.netFlowM > 0 ? 'text-sky-700' : item.netFlowM < 0 ? 'text-rose-600' : 'text-slate-500';
      const netPrefix = item.netFlowM > 0 ? '+' : '';

      return `
        <tr class="hover:bg-slate-50/90 transition-colors">
          <td class="py-2.5 px-3.5 whitespace-nowrap text-slate-400 text-xs">${idx + 1}</td>
          <td class="py-2.5 px-3.5 whitespace-nowrap font-semibold text-slate-800">${item.manufacturer}</td>
          <td class="py-2.5 px-3.5 whitespace-nowrap text-slate-700">${item.cableType}</td>
          <td class="py-2.5 px-3.5 whitespace-nowrap text-slate-700">${item.armoring}</td>
          <td class="py-2.5 px-3.5 whitespace-nowrap text-slate-700">${item.coreType}</td>
          <td class="py-2.5 px-3.5 whitespace-nowrap text-right font-mono ${item.inboundM > 0 ? 'text-emerald-700 font-medium' : 'text-slate-300'}">${Utils.formatNum(item.inboundM, 0)}</td>
          <td class="py-2.5 px-3.5 whitespace-nowrap text-right font-mono ${item.outboundM > 0 ? 'text-amber-700 font-medium' : 'text-slate-300'}">${Utils.formatNum(item.outboundM, 0)}</td>
          <td class="py-2.5 px-3.5 whitespace-nowrap text-right font-mono font-bold ${netCls} bg-sky-50/40">${netPrefix}${Utils.formatNum(item.netFlowM, 0)}</td>
        </tr>
      `;
    }).join('');

    const grandNetCls = grandNetFlow > 0 ? 'text-sky-900' : grandNetFlow < 0 ? 'text-rose-700' : 'text-slate-700';
    const grandNetPrefix = grandNetFlow > 0 ? '+' : '';

    tfoot.innerHTML = `
      <tr>
        <td colspan="5" class="py-3 px-3.5 whitespace-nowrap uppercase tracking-wider text-slate-700">
          Total Keseluruhan (${Utils.formatNum(visibleRows.length)} Spesifikasi • Net: ${grandNetPrefix}${Utils.formatNum(grandNetFlow / 1000, 2)} km)
        </td>
        <td class="py-3 px-3.5 whitespace-nowrap text-right font-mono text-emerald-800">${Utils.formatNum(grandInbound, 0)} m</td>
        <td class="py-3 px-3.5 whitespace-nowrap text-right font-mono text-amber-800">${Utils.formatNum(grandOutbound, 0)} m</td>
        <td class="py-3 px-3.5 whitespace-nowrap text-right font-mono font-bold ${grandNetCls} bg-sky-100/70">${grandNetPrefix}${Utils.formatNum(grandNetFlow, 0)} m</td>
      </tr>
    `;
  },

  buildKitsTx(filteredData, { jenisCol, qtyCol, cat1Col, cat2Col, itemNameCol, partCol }) {
    const mod = AppState.modules.kits;
    const typeCol = mod.columns.find(c => c.toLowerCase().trim() === 'type')
      || [cat1Col, cat2Col].find(c => c && c.toLowerCase().includes('type'))
      || cat1Col
      || '';
    const activePartCol = partCol || mod.columns.find(c => c.toLowerCase().includes('part')) || '';
    const activeItemCol = itemNameCol || mod.columns.find(c => c.toLowerCase().includes('item') || c.toLowerCase().includes('nama')) || '';

    const groupMap = new Map();

    filteredData.forEach(row => {
      const partVal = activePartCol ? String(row[activePartCol] ?? '').trim() : '';
      const typeVal = typeCol ? String(row[typeCol] ?? '').trim() : '';
      const itemVal = activeItemCol ? String(row[activeItemCol] ?? '').trim() : '';
      const qtyVal = qtyCol ? (Number(row[qtyCol]) || 0) : 1;
      const jenisVal = jenisCol ? String(row[jenisCol] ?? '').toLowerCase() : 'inbound';
      const isIn = !jenisVal.includes('out');

      const displayPart = partVal || '-';
      const displayType = typeVal || '-';
      const groupKey = `${displayPart}|||${displayType}`;

      if (!groupMap.has(groupKey)) {
        groupMap.set(groupKey, {
          partNumber: displayPart,
          itemName: itemVal || '-',
          type: displayType,
          inboundQty: 0,
          outboundQty: 0,
          netFlow: 0
        });
      }

      const entry = groupMap.get(groupKey);
      if (entry.itemName === '-' && itemVal) entry.itemName = itemVal;
      if (isIn) entry.inboundQty += qtyVal;
      else entry.outboundQty += qtyVal;
      entry.netFlow = entry.inboundQty - entry.outboundQty;
    });

    AppState.recapCache.kitsTx.rows = Array.from(groupMap.values()).sort((a, b) =>
      a.type.localeCompare(b.type, undefined, { numeric: true, sensitivity: 'base' }) ||
      a.partNumber.localeCompare(b.partNumber, undefined, { numeric: true, sensitivity: 'base' })
    );
    this.renderKitsTxFilter();
  },

  renderKitsTxFilter() {
    const thead = document.getElementById('kits-tx-recap-head');
    const tbody = document.getElementById('kits-tx-recap-body');
    const tfoot = document.getElementById('kits-tx-recap-foot');
    const badge = document.getElementById('kits-tx-recap-badge');
    const searchInput = document.getElementById('kits-tx-recap-search');
    if (!thead || !tbody || !tfoot) return;

    const { rows } = AppState.recapCache.kitsTx;
    const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const visibleRows = q
      ? rows.filter(r =>
          r.partNumber.toLowerCase().includes(q) ||
          r.itemName.toLowerCase().includes(q) ||
          r.type.toLowerCase().includes(q)
        )
      : rows;

    if (badge) badge.textContent = `${Utils.formatNum(visibleRows.length)} Item`;

    thead.innerHTML = `
      <tr>
        <th class="py-3 px-3.5 whitespace-nowrap">No</th>
        <th class="py-3 px-3.5 whitespace-nowrap">Part Number</th>
        <th class="py-3 px-3.5 whitespace-nowrap">Item Name</th>
        <th class="py-3 px-3.5 whitespace-nowrap">Type</th>
        <th class="py-3 px-3.5 whitespace-nowrap text-right text-emerald-700">Inbound Qty</th>
        <th class="py-3 px-3.5 whitespace-nowrap text-right text-amber-700">Outbound Qty</th>
        <th class="py-3 px-3.5 whitespace-nowrap text-right bg-indigo-50/70 text-indigo-800">Net Flow</th>
      </tr>
    `;

    if (visibleRows.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="py-8 text-center text-xs text-slate-400">
            Tidak ada data transaksi kits yang sesuai dengan filter atau pencarian saat ini.
          </td>
        </tr>
      `;
      tfoot.innerHTML = '';
      return;
    }

    let grandInbound = 0;
    let grandOutbound = 0;
    let grandNetFlow = 0;

    tbody.innerHTML = visibleRows.map((item, idx) => {
      grandInbound += item.inboundQty;
      grandOutbound += item.outboundQty;
      grandNetFlow += item.netFlow;
      const netCls = item.netFlow > 0 ? 'text-indigo-700' : item.netFlow < 0 ? 'text-rose-600' : 'text-slate-500';
      const netPrefix = item.netFlow > 0 ? '+' : '';

      return `
        <tr class="hover:bg-slate-50/90 transition-colors">
          <td class="py-2.5 px-3.5 whitespace-nowrap text-slate-400 text-xs">${idx + 1}</td>
          <td class="py-2.5 px-3.5 whitespace-nowrap font-semibold text-slate-800">${item.partNumber}</td>
          <td class="py-2.5 px-3.5 max-w-[260px] truncate text-slate-700" title="${item.itemName.replace(/"/g, '&quot;')}">${item.itemName}</td>
          <td class="py-2.5 px-3.5 whitespace-nowrap">
            ${item.type !== '-'
              ? `<span class="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">${item.type}</span>`
              : `<span class="text-slate-400">-</span>`}
          </td>
          <td class="py-2.5 px-3.5 whitespace-nowrap text-right font-mono ${item.inboundQty > 0 ? 'text-emerald-700 font-medium' : 'text-slate-300'}">${Utils.formatNum(item.inboundQty, 0)}</td>
          <td class="py-2.5 px-3.5 whitespace-nowrap text-right font-mono ${item.outboundQty > 0 ? 'text-amber-700 font-medium' : 'text-slate-300'}">${Utils.formatNum(item.outboundQty, 0)}</td>
          <td class="py-2.5 px-3.5 whitespace-nowrap text-right font-mono font-bold ${netCls} bg-indigo-50/40">${netPrefix}${Utils.formatNum(item.netFlow, 0)}</td>
        </tr>
      `;
    }).join('');

    const grandNetCls = grandNetFlow > 0 ? 'text-indigo-900' : grandNetFlow < 0 ? 'text-rose-700' : 'text-slate-700';
    const grandNetPrefix = grandNetFlow > 0 ? '+' : '';

    tfoot.innerHTML = `
      <tr>
        <td colspan="4" class="py-3 px-3.5 whitespace-nowrap uppercase tracking-wider text-slate-700">
          Total Keseluruhan (${Utils.formatNum(visibleRows.length)} Kombinasi Part &amp; Type)
        </td>
        <td class="py-3 px-3.5 whitespace-nowrap text-right font-mono text-emerald-800">${Utils.formatNum(grandInbound, 0)}</td>
        <td class="py-3 px-3.5 whitespace-nowrap text-right font-mono text-amber-800">${Utils.formatNum(grandOutbound, 0)}</td>
        <td class="py-3 px-3.5 whitespace-nowrap text-right font-mono font-bold ${grandNetCls} bg-indigo-100/70">${grandNetPrefix}${Utils.formatNum(grandNetFlow, 0)}</td>
      </tr>
    `;
  },

  buildCableStatus(targetStatus, filteredData, { depoCol, mfgCol, qtyCol, cat1Col, cat2Col, cat3Col, statusCol }) {
    const mod = AppState.modules.stock;
    const activeStatusCol = statusCol || mod.columns.find(c => c.toLowerCase().includes('status')) || '';
    const coreCountCol = mod.columns.find(c => {
      const low = c.toLowerCase().trim();
      return low === '# core' || low === '#core' || low === 'core' || low === 'jumlah_core' || low === 'core_count' || (low.includes('#') && low.includes('core'));
    }) || '';

    const depoSet = new Set();
    const specMap = new Map();
    const normalizedTarget = targetStatus.toLowerCase();

    filteredData.forEach(row => {
      const statusVal = activeStatusCol ? String(row[activeStatusCol] ?? '').trim().toLowerCase() : '';
      if (statusVal !== normalizedTarget) return;

      const mfgVal = (mfgCol && row[mfgCol] !== undefined && String(row[mfgCol]).trim() !== '') ? String(row[mfgCol]).trim() : '-';
      const cTypeVal = (cat1Col && row[cat1Col] !== undefined && String(row[cat1Col]).trim() !== '') ? String(row[cat1Col]).trim() : '-';
      const armVal = (cat2Col && row[cat2Col] !== undefined && String(row[cat2Col]).trim() !== '') ? String(row[cat2Col]).trim() : '-';
      const coreTypeVal = (cat3Col && row[cat3Col] !== undefined && String(row[cat3Col]).trim() !== '') ? String(row[cat3Col]).trim() : '-';
      const coreNumVal = (coreCountCol && row[coreCountCol] !== undefined && String(row[coreCountCol]).trim() !== '') ? String(row[coreCountCol]).trim() : '-';
      const depoVal = (depoCol && row[depoCol] !== undefined && String(row[depoCol]).trim() !== '') ? String(row[depoCol]).trim() : '';
      const lenM = qtyCol ? (Number(row[qtyCol]) || 0) : 0;

      depoSet.add(depoVal);

      const groupKey = `${mfgVal}|||${cTypeVal}|||${armVal}|||${coreTypeVal}|||${coreNumVal}`;
      if (!specMap.has(groupKey)) {
        specMap.set(groupKey, {
          manufacturer: mfgVal,
          cableType: cTypeVal,
          armoring: armVal,
          coreType: coreTypeVal,
          coreCount: coreNumVal,
          depoStats: {},
          totalSeg: 0,
          totalLength: 0
        });
      }

      const entry = specMap.get(groupKey);
      if (!entry.depoStats[depoVal]) entry.depoStats[depoVal] = { seg: 0, length: 0 };
      entry.depoStats[depoVal].seg += 1;
      entry.depoStats[depoVal].length += lenM;
      entry.totalSeg += 1;
      entry.totalLength += lenM;
    });

    const depos = Array.from(depoSet).sort((a, b) => a.localeCompare(b));
    const recapRows = Array.from(specMap.values()).sort((a, b) =>
      a.manufacturer.localeCompare(b.manufacturer, undefined, { numeric: true, sensitivity: 'base' }) ||
      a.cableType.localeCompare(b.cableType, undefined, { numeric: true, sensitivity: 'base' }) ||
      a.armoring.localeCompare(b.armoring, undefined, { numeric: true, sensitivity: 'base' }) ||
      a.coreType.localeCompare(b.coreType, undefined, { numeric: true, sensitivity: 'base' }) ||
      a.coreCount.localeCompare(b.coreCount, undefined, { numeric: true, sensitivity: 'base' })
    );

    AppState.recapCache.cableStatus[normalizedTarget] = { rows: recapRows, depos };
    this.renderCableStatusFilter(normalizedTarget);
  },

  renderCableStatusFilter(targetStatus) {
    const prefix = `cable-${targetStatus}-recap`;
    const thead = document.getElementById(`${prefix}-head`);
    const tbody = document.getElementById(`${prefix}-body`);
    const tfoot = document.getElementById(`${prefix}-foot`);
    const badge = document.getElementById(`${prefix}-badge`);
    const searchInput = document.getElementById(`${prefix}-search`);
    if (!thead || !tbody || !tfoot) return;

    const themeMap = {
      spare: {
        label: 'Spare',
        headBg: 'bg-teal-50/80 text-teal-800',
        subHeadBg: 'bg-teal-50/60 text-teal-800',
        cellSegBg: 'text-teal-700 bg-teal-50/30',
        cellLenBg: 'text-teal-800 bg-teal-50/40',
        footSegBg: 'text-teal-800 bg-teal-100/70',
        footLenBg: 'text-teal-900 bg-teal-100/80'
      },
      remaining: {
        label: 'Remaining',
        headBg: 'bg-amber-50/80 text-amber-800',
        subHeadBg: 'bg-amber-50/60 text-amber-800',
        cellSegBg: 'text-amber-700 bg-amber-50/30',
        cellLenBg: 'text-amber-800 bg-amber-50/40',
        footSegBg: 'text-amber-800 bg-amber-100/70',
        footLenBg: 'text-amber-900 bg-amber-100/80'
      },
      scrap: {
        label: 'Scrap',
        headBg: 'bg-rose-50/80 text-rose-800',
        subHeadBg: 'bg-rose-50/60 text-rose-800',
        cellSegBg: 'text-rose-700 bg-rose-50/30',
        cellLenBg: 'text-rose-800 bg-rose-50/40',
        footSegBg: 'text-rose-800 bg-rose-100/70',
        footLenBg: 'text-rose-900 bg-rose-100/80'
      }
    };

    const theme = themeMap[targetStatus] || themeMap.spare;
    const { rows, depos } = AppState.recapCache.cableStatus[targetStatus] || { rows: [], depos: [] };
    const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const visibleRows = q
      ? rows.filter(r =>
          r.manufacturer.toLowerCase().includes(q) ||
          r.cableType.toLowerCase().includes(q) ||
          r.armoring.toLowerCase().includes(q) ||
          r.coreType.toLowerCase().includes(q) ||
          r.coreCount.toLowerCase().includes(q)
        )
      : rows;

    if (badge) badge.textContent = `${Utils.formatNum(visibleRows.length)} Spesifikasi`;

    thead.innerHTML = `
      <tr>
        <th rowspan="2" class="py-2.5 px-3 whitespace-nowrap border-r border-slate-200/80">No</th>
        <th rowspan="2" class="py-2.5 px-3 whitespace-nowrap">Manufacturer</th>
        <th rowspan="2" class="py-2.5 px-3 whitespace-nowrap">Cable Type</th>
        <th rowspan="2" class="py-2.5 px-3 whitespace-nowrap">Armoring</th>
        <th rowspan="2" class="py-2.5 px-3 whitespace-nowrap">Core Type</th>
        <th rowspan="2" class="py-2.5 px-3 whitespace-nowrap text-center border-r border-slate-200"># Core</th>
        ${depos.map(d => `
          <th colspan="2" class="py-2 px-3 whitespace-nowrap text-center border-r border-slate-200 bg-slate-100/70 text-slate-700">${d}</th>
        `).join('')}
        <th colspan="2" class="py-2 px-3 whitespace-nowrap text-center ${theme.headBg}">Total ${theme.label}</th>
      </tr>
      <tr class="border-t border-slate-200">
        ${depos.map(() => `
          <th class="py-2 px-3 whitespace-nowrap text-right text-[10px]">Segmen</th>
          <th class="py-2 px-3 whitespace-nowrap text-right text-[10px] border-r border-slate-200">Length (m)</th>
        `).join('')}
        <th class="py-2 px-3 whitespace-nowrap text-right text-[10px] ${theme.subHeadBg}">Segmen</th>
        <th class="py-2 px-3 whitespace-nowrap text-right text-[10px] ${theme.subHeadBg}">Length (m)</th>
      </tr>
    `;

    const totalCols = 8 + depos.length * 2;
    if (visibleRows.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="${totalCols}" class="py-8 text-center text-xs text-slate-400">
            Tidak ada data Stok Kabel dengan <code class="bg-slate-100 px-1 rounded">cable_status = ${targetStatus}</code> untuk filter saat ini.
          </td>
        </tr>
      `;
      tfoot.innerHTML = '';
      return;
    }

    const depoTotals = {};
    depos.forEach(d => { depoTotals[d] = { seg: 0, length: 0 }; });
    let grandSeg = 0;
    let grandLength = 0;

    tbody.innerHTML = visibleRows.map((item, idx) => {
      grandSeg += item.totalSeg;
      grandLength += item.totalLength;

      const depoCells = depos.map(d => {
        const st = item.depoStats[d] || { seg: 0, length: 0 };
        depoTotals[d].seg += st.seg;
        depoTotals[d].length += st.length;
        return `
          <td class="py-2.5 px-3 whitespace-nowrap text-right font-mono ${st.seg > 0 ? 'text-slate-700 font-medium' : 'text-slate-300'}">${st.seg > 0 ? Utils.formatNum(st.seg, 0) : '0'}</td>
          <td class="py-2.5 px-3 whitespace-nowrap text-right font-mono border-r border-slate-100 ${st.length > 0 ? 'text-slate-800 font-semibold' : 'text-slate-300'}">${st.length > 0 ? Utils.formatNum(st.length, 0) : '0'}</td>
        `;
      }).join('');

      return `
        <tr class="hover:bg-slate-50/90 transition-colors">
          <td class="py-2.5 px-3 whitespace-nowrap text-slate-400 text-xs border-r border-slate-100">${idx + 1}</td>
          <td class="py-2.5 px-3 whitespace-nowrap font-semibold text-slate-800">${item.manufacturer}</td>
          <td class="py-2.5 px-3 whitespace-nowrap text-slate-700">${item.cableType}</td>
          <td class="py-2.5 px-3 whitespace-nowrap text-slate-700">${item.armoring}</td>
          <td class="py-2.5 px-3 whitespace-nowrap text-slate-700">${item.coreType}</td>
          <td class="py-2.5 px-3 whitespace-nowrap text-center font-mono text-slate-700 border-r border-slate-200">${item.coreCount}</td>
          ${depoCells}
          <td class="py-2.5 px-3 whitespace-nowrap text-right font-mono font-semibold ${theme.cellSegBg}">${Utils.formatNum(item.totalSeg, 0)}</td>
          <td class="py-2.5 px-3 whitespace-nowrap text-right font-mono font-bold ${theme.cellLenBg}">${Utils.formatNum(item.totalLength, 0)}</td>
        </tr>
      `;
    }).join('');

    tfoot.innerHTML = `
      <tr>
        <td colspan="6" class="py-3 px-3 whitespace-nowrap uppercase tracking-wider text-slate-700 border-r border-slate-300">
          Total ${theme.label} (${Utils.formatNum(visibleRows.length)} Spesifikasi • ${Utils.formatNum(grandLength / 1000, 2)} km)
        </td>
        ${depos.map(d => `
          <td class="py-3 px-3 whitespace-nowrap text-right font-mono text-slate-800">${Utils.formatNum(depoTotals[d].seg, 0)}</td>
          <td class="py-3 px-3 whitespace-nowrap text-right font-mono text-slate-900 border-r border-slate-300">${Utils.formatNum(depoTotals[d].length, 0)}</td>
        `).join('')}
        <td class="py-3 px-3 whitespace-nowrap text-right font-mono font-bold ${theme.footSegBg}">${Utils.formatNum(grandSeg, 0)}</td>
        <td class="py-3 px-3 whitespace-nowrap text-right font-mono font-bold ${theme.footLenBg}">${Utils.formatNum(grandLength, 0)}</td>
      </tr>
    `;
  },

  buildKitsPart(filteredData, { depoCol, qtyCol, cat1Col, cat2Col, itemNameCol, partCol }) {
    const mod = AppState.modules.kits_stock;
    const typeCol = mod.columns.find(c => c.toLowerCase().trim() === 'type')
      || [cat1Col, cat2Col].find(c => c && c.toLowerCase().includes('type'))
      || cat1Col
      || '';
    const activePartCol = partCol || mod.columns.find(c => c.toLowerCase().includes('part')) || '';
    const activeItemCol = itemNameCol || mod.columns.find(c => c.toLowerCase().includes('item') || c.toLowerCase().includes('nama')) || '';

    const depoSet = new Set();
    const partMap = new Map();

    filteredData.forEach(row => {
      const typeVal = typeCol ? String(row[typeCol] ?? '').trim() : '';
      if (!typeVal || typeVal === '-' || typeVal.toLowerCase() === 'null' || typeVal.toLowerCase() === 'none') return;

      const partVal = activePartCol ? String(row[activePartCol] ?? '').trim() : '';
      const itemVal = activeItemCol ? String(row[activeItemCol] ?? '').trim() : '';
      const depoVal = (depoCol && row[depoCol]) ? String(row[depoCol]).trim() : '';
      const qtyVal = qtyCol ? (Number(row[qtyCol]) || 0) : 1;

      depoSet.add(depoVal);

      const groupKey = partVal || itemVal || 'Tanpa Part Number';
      if (!partMap.has(groupKey)) {
        partMap.set(groupKey, {
          partNumber: partVal || '-',
          itemName: itemVal || '-',
          types: new Set([typeVal]),
          depoQty: {},
          totalQty: 0
        });
      }

      const entry = partMap.get(groupKey);
      entry.types.add(typeVal);
      if (entry.itemName === '-' && itemVal) entry.itemName = itemVal;
      entry.depoQty[depoVal] = (entry.depoQty[depoVal] || 0) + qtyVal;
      entry.totalQty += qtyVal;
    });

    const depos = Array.from(depoSet).sort((a, b) => a.localeCompare(b));
    const recapRows = Array.from(partMap.values())
      .map(item => ({
        ...item,
        typeLabel: Array.from(item.types).sort((a, b) => a.localeCompare(b)).join(', ')
      }))
      .sort((a, b) =>
        a.typeLabel.localeCompare(b.typeLabel, undefined, { numeric: true, sensitivity: 'base' }) ||
        a.partNumber.localeCompare(b.partNumber, undefined, { numeric: true, sensitivity: 'base' })
      );

    AppState.recapCache.kitsPart = { rows: recapRows, depos };
    this.renderKitsPartFilter();
  },

  renderKitsPartFilter() {
    const thead = document.getElementById('kits-recap-head');
    const tbody = document.getElementById('kits-recap-body');
    const tfoot = document.getElementById('kits-recap-foot');
    const badge = document.getElementById('kits-recap-badge');
    const searchInput = document.getElementById('kits-recap-search');
    if (!thead || !tbody || !tfoot) return;

    const { rows, depos } = AppState.recapCache.kitsPart;
    const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const visibleRows = q
      ? rows.filter(r =>
          r.partNumber.toLowerCase().includes(q) ||
          r.itemName.toLowerCase().includes(q) ||
          r.typeLabel.toLowerCase().includes(q)
        )
      : rows;

    if (badge) badge.textContent = `${Utils.formatNum(visibleRows.length)} Part Number`;

    thead.innerHTML = `
      <tr>
        <th class="py-3 px-3.5 whitespace-nowrap">No</th>
        <th class="py-3 px-3.5 whitespace-nowrap">Part Number</th>
        <th class="py-3 px-3.5 whitespace-nowrap">Item Name</th>
        <th class="py-3 px-3.5 whitespace-nowrap">Type</th>
        ${depos.map(d => `<th class="py-3 px-3.5 whitespace-nowrap text-right">${d}</th>`).join('')}
        <th class="py-3 px-3.5 whitespace-nowrap text-right bg-emerald-50/70 text-emerald-800">Total Unit</th>
      </tr>
    `;

    if (visibleRows.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="${5 + depos.length}" class="py-8 text-center text-xs text-slate-400">
            Tidak ada data Part Number dengan kolom <code class="bg-slate-100 px-1 rounded">type</code> terisi untuk filter saat ini.
          </td>
        </tr>
      `;
      tfoot.innerHTML = '';
      return;
    }

    const depoTotals = {};
    depos.forEach(d => { depoTotals[d] = 0; });
    let grandTotal = 0;

    tbody.innerHTML = visibleRows.map((item, idx) => {
      grandTotal += item.totalQty;
      const depoCells = depos.map(d => {
        const val = item.depoQty[d] || 0;
        depoTotals[d] += val;
        return `<td class="py-2.5 px-3.5 whitespace-nowrap text-right font-mono ${val > 0 ? 'text-slate-800 font-medium' : 'text-slate-300'}">${val > 0 ? Utils.formatNum(val, 0) : '0'}</td>`;
      }).join('');

      return `
        <tr class="hover:bg-slate-50/90 transition-colors">
          <td class="py-2.5 px-3.5 whitespace-nowrap text-slate-400 text-xs">${idx + 1}</td>
          <td class="py-2.5 px-3.5 whitespace-nowrap font-semibold text-slate-800">${item.partNumber}</td>
          <td class="py-2.5 px-3.5 max-w-[260px] truncate text-slate-700" title="${item.itemName.replace(/"/g, '&quot;')}">${item.itemName}</td>
          <td class="py-2.5 px-3.5 whitespace-nowrap">
            <span class="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              ${item.typeLabel}
            </span>
          </td>
          ${depoCells}
          <td class="py-2.5 px-3.5 whitespace-nowrap text-right font-mono font-bold text-emerald-700 bg-emerald-50/40">
            ${Utils.formatNum(item.totalQty, 0)}
          </td>
        </tr>
      `;
    }).join('');

    tfoot.innerHTML = `
      <tr>
        <td colspan="4" class="py-3 px-3.5 whitespace-nowrap uppercase tracking-wider text-slate-700">
          Total Keseluruhan (${Utils.formatNum(visibleRows.length)} Part Number)
        </td>
        ${depos.map(d => `<td class="py-3 px-3.5 whitespace-nowrap text-right font-mono text-slate-900">${Utils.formatNum(depoTotals[d], 0)}</td>`).join('')}
        <td class="py-3 px-3.5 whitespace-nowrap text-right font-mono font-bold text-emerald-800 bg-emerald-100/70">
          ${Utils.formatNum(grandTotal, 0)}
        </td>
      </tr>
    `;
  },

  buildKitsAvailability(filteredData, { depoCol, qtyCol, cat1Col, cat2Col, itemNameCol, partCol } = AppState.modules.kits_stock.schema) {
    const mod = AppState.modules.kits_stock;
    const normalizeStr = (v) => String(v ?? '').trim().replace(/\s+/g, ' ');
    const cols = Array.isArray(mod.columns) ? mod.columns : [];

    const findHeader = (candidates, partialList = []) => {
      for (const c of candidates) {
        const hit = cols.find(col => col.toLowerCase().trim() === c);
        if (hit) return hit;
      }
      for (const p of partialList) {
        const hit = cols.find(col => col.toLowerCase().includes(p));
        if (hit) return hit;
      }
      return '';
    };

    const activeDepoCol = findHeader(['depo location', 'depo_location', 'lokasi depo', 'depo'], ['depo', 'lokasi']) || depoCol || '';
    const activePartCol = findHeader(['part_number', 'part number', 'part_no', 'part_name', 'part name'], ['part']) || partCol || '';
    const activeItemCol = findHeader(['item_name', 'item name', 'nama_item', 'nama_kit', 'kit_name', 'material'], ['item', 'nama']) || itemNameCol || '';
    const typeCol = findHeader(['type', 'kit_type', 'kits_type', 'tipe', 'kategori', 'category'], ['type', 'tipe', 'kategori']) || cat1Col || cat2Col || '';
    const noteCol = findHeader(['note', 'notes', 'keterangan', 'remarks', 'catatan'], ['note', 'ket', 'remark']) || '';
    const activeQtyCol = findHeader(['qty', 'quantity', 'jumlah', 'stok', 'stock'], ['qty', 'jumlah']) || qtyCol || '';

    const ALLOWED_TYPES = new Set([
      'end specific kit',
      'armor protection kit',
      'buffer specific kit',
      'common kit',
      'adhesive kit',
      'fiber restraint',
      'remold kit'
    ]);

    const MIN_SPARE_BY_TYPE = {
      'end specific kit': 12,
      'armor protection kit': 12,
      'buffer specific kit': 6,
      'common kit': 18,
      'adhesive kit': 18,
      'fiber restraint': 18,
      'remold kit': 18
    };

    const groupMap = new Map();
    const sourceRows = Array.isArray(filteredData) ? filteredData : [];

    sourceRows.forEach(row => {
      const noteVal = noteCol ? normalizeStr(row[noteCol]) : '';
      if (noteVal.toLowerCase().startsWith('obsolete kit')) return;

      const rawType = typeCol ? normalizeStr(row[typeCol]) : '';
      if (!rawType) return;
      const normType = rawType.toLowerCase();
      if (!ALLOWED_TYPES.has(normType)) return;

      const rawPart = activePartCol ? normalizeStr(row[activePartCol]) : '';
      const rawItem = activeItemCol ? normalizeStr(row[activeItemCol]) : '';
      if (!rawPart && !rawItem) return;

      const depoVal = activeDepoCol ? normalizeStr(row[activeDepoCol]) : '';
      const depoLow = depoVal.toLowerCase();
      const isBatam = depoLow.includes('batam');
      const isMakassar = depoLow.includes('makassar');
      if (!isBatam && !isMakassar) return;

      const qtyVal = activeQtyCol ? Utils.parseLocalizedNumber(row[activeQtyCol]) : 1;
      const groupKey = `${rawPart.toLowerCase()}|||${rawItem.toLowerCase()}|||${normType}`;

      if (!groupMap.has(groupKey)) {
        groupMap.set(groupKey, {
          partNumber: rawPart || '-',
          itemName: rawItem || '-',
          type: rawType,
          minSpare: MIN_SPARE_BY_TYPE[normType] ?? 10,
          stockBatam: 0,
          stockMakassar: 0
        });
      }

      const entry = groupMap.get(groupKey);
      if (entry.partNumber === '-' && rawPart) entry.partNumber = rawPart;
      if (entry.itemName === '-' && rawItem) entry.itemName = rawItem;
      if (isBatam) entry.stockBatam += qtyVal;
      if (isMakassar) entry.stockMakassar += qtyVal;
    });

    AppState.recapCache.kitsAvail.rows = Array.from(groupMap.values())
      .map(item => {
        const totalStock = item.stockBatam + item.stockMakassar;
        const pctStock = item.minSpare > 0 ? (totalStock / item.minSpare) * 100 : 100;
        const isKurang = totalStock < item.minSpare;
        const resumeStock = isKurang ? 'Kurang' : 'Cukup';
        const usulan = isKurang ? (item.minSpare - totalStock) : 0;

        let prioritas = '-';
        let prioritasRank = 4;
        if (pctStock <= 60) {
          prioritas = 'Prioritas-1';
          prioritasRank = 1;
        } else if (pctStock <= 80) {
          prioritas = 'Prioritas-2';
          prioritasRank = 2;
        } else if (pctStock < 100) {
          prioritas = 'Prioritas-3';
          prioritasRank = 3;
        }

        return {
          ...item,
          totalStock,
          pctStock,
          resumeStock,
          usulan,
          prioritas,
          prioritasRank
        };
      })
      .sort((a, b) =>
        a.prioritasRank - b.prioritasRank ||
        a.pctStock - b.pctStock ||
        a.type.localeCompare(b.type, undefined, { numeric: true, sensitivity: 'base' }) ||
        a.partNumber.localeCompare(b.partNumber, undefined, { numeric: true, sensitivity: 'base' })
      );

    this.renderKitsAvailabilityFilter();
  },

  renderKitsAvailabilityFilter() {
    const thead = document.getElementById('kits-avail-head');
    const tbody = document.getElementById('kits-avail-body');
    const tfoot = document.getElementById('kits-avail-foot');
    const badge = document.getElementById('kits-avail-badge');
    const navBadge = document.getElementById('nav-review-kit-count');
    const searchInput = document.getElementById('kits-avail-search');
    if (!thead || !tbody || !tfoot) return;

    const { rows } = AppState.recapCache.kitsAvail;
    if (navBadge) navBadge.textContent = Utils.formatNum(rows.length);

    const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const visibleRows = q
      ? rows.filter(r =>
          r.partNumber.toLowerCase().includes(q) ||
          r.itemName.toLowerCase().includes(q) ||
          r.type.toLowerCase().includes(q) ||
          r.resumeStock.toLowerCase().includes(q) ||
          r.prioritas.toLowerCase().includes(q)
        )
      : rows;

    if (badge) {
      const kurangCount = visibleRows.filter(r => r.resumeStock === 'Kurang').length;
      badge.textContent = `${Utils.formatNum(visibleRows.length)} Item • ${Utils.formatNum(kurangCount)} Kurang`;
    }

    thead.innerHTML = `
      <tr>
        <th class="py-3 px-3 whitespace-nowrap">No</th>
        <th class="py-3 px-3 whitespace-nowrap">Part Number</th>
        <th class="py-3 px-3 whitespace-nowrap">Item Name</th>
        <th class="py-3 px-3 whitespace-nowrap">Type</th>
        <th class="py-3 px-3 whitespace-nowrap text-right bg-slate-100/80 text-slate-700">Min. Spare</th>
        <th class="py-3 px-3 whitespace-nowrap text-right">Stock Batam</th>
        <th class="py-3 px-3 whitespace-nowrap text-right">Stock Makassar</th>
        <th class="py-3 px-3 whitespace-nowrap text-right bg-emerald-50/70 text-emerald-800">Total Stock</th>
        <th class="py-3 px-3 whitespace-nowrap text-center">Resume Stock</th>
        <th class="py-3 px-3 whitespace-nowrap text-right">% Stock</th>
        <th class="py-3 px-3 whitespace-nowrap text-right bg-amber-50/70 text-amber-800">Usulan Penambahan</th>
        <th class="py-3 px-3 whitespace-nowrap text-center">Prioritas</th>
      </tr>
    `;

    if (visibleRows.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="12" class="py-8 text-center text-xs text-slate-400">
            Tidak ada data Stok Kit yang memenuhi kriteria untuk filter atau pencarian saat ini.
          </td>
        </tr>
      `;
      tfoot.innerHTML = '';
      return;
    }

    let sumMinSpare = 0;
    let sumBatam = 0;
    let sumMakassar = 0;
    let sumTotal = 0;
    let sumUsulan = 0;

    tbody.innerHTML = visibleRows.map((item, idx) => {
      sumMinSpare += item.minSpare;
      sumBatam += item.stockBatam;
      sumMakassar += item.stockMakassar;
      sumTotal += item.totalStock;
      sumUsulan += item.usulan;

      const resumeBadge = item.resumeStock === 'Kurang'
        ? '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">Kurang</span>'
        : '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Cukup</span>';

      let prioBadge = '<span class="text-slate-400 font-semibold">-</span>';
      if (item.prioritas === 'Prioritas-1') {
        prioBadge = '<span class="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-600 text-white shadow-2xs">Prioritas-1</span>';
      } else if (item.prioritas === 'Prioritas-2') {
        prioBadge = '<span class="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-500 text-white shadow-2xs">Prioritas-2</span>';
      } else if (item.prioritas === 'Prioritas-3') {
        prioBadge = '<span class="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-sky-100 text-sky-800 border border-sky-200">Prioritas-3</span>';
      }

      const pctColorCls = item.pctStock <= 60
        ? 'text-rose-700 font-bold'
        : item.pctStock <= 80
          ? 'text-amber-700 font-bold'
          : item.pctStock < 100
            ? 'text-sky-700 font-semibold'
            : 'text-emerald-700 font-semibold';

      return `
        <tr class="hover:bg-slate-50/90 transition-colors">
          <td class="py-2.5 px-3 whitespace-nowrap text-slate-400 text-xs">${idx + 1}</td>
          <td class="py-2.5 px-3 whitespace-nowrap font-semibold text-slate-800">${item.partNumber}</td>
          <td class="py-2.5 px-3 max-w-[240px] truncate text-slate-700" title="${item.itemName.replace(/"/g, '&quot;')}">${item.itemName}</td>
          <td class="py-2.5 px-3 whitespace-nowrap">
            <span class="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
              ${item.type}
            </span>
          </td>
          <td class="py-2.5 px-3 whitespace-nowrap text-right font-mono font-semibold text-slate-700 bg-slate-50/70">${Utils.formatNum(item.minSpare, 0)}</td>
          <td class="py-2.5 px-3 whitespace-nowrap text-right font-mono ${item.stockBatam > 0 ? 'text-slate-800 font-medium' : 'text-slate-300'}">${Utils.formatNum(item.stockBatam, 0)}</td>
          <td class="py-2.5 px-3 whitespace-nowrap text-right font-mono ${item.stockMakassar > 0 ? 'text-slate-800 font-medium' : 'text-slate-300'}">${Utils.formatNum(item.stockMakassar, 0)}</td>
          <td class="py-2.5 px-3 whitespace-nowrap text-right font-mono font-bold text-emerald-700 bg-emerald-50/40">${Utils.formatNum(item.totalStock, 0)}</td>
          <td class="py-2.5 px-3 whitespace-nowrap text-center">${resumeBadge}</td>
          <td class="py-2.5 px-3 whitespace-nowrap text-right font-mono ${pctColorCls}">${Utils.formatNum(item.pctStock, 1)}%</td>
          <td class="py-2.5 px-3 whitespace-nowrap text-right font-mono font-bold ${item.usulan > 0 ? 'text-amber-700 bg-amber-50/50' : 'text-slate-300'}">${item.usulan > 0 ? Utils.formatNum(item.usulan, 0) : '0'}</td>
          <td class="py-2.5 px-3 whitespace-nowrap text-center">${prioBadge}</td>
        </tr>
      `;
    }).join('');

    const overallPct = sumMinSpare > 0 ? (sumTotal / sumMinSpare) * 100 : 100;
    const kurangRowsCount = visibleRows.filter(r => r.resumeStock === 'Kurang').length;

    tfoot.innerHTML = `
      <tr>
        <td colspan="4" class="py-3 px-3 whitespace-nowrap uppercase tracking-wider text-slate-700">
          Total Keseluruhan (${Utils.formatNum(visibleRows.length)} Item • ${Utils.formatNum(kurangRowsCount)} Kurang)
        </td>
        <td class="py-3 px-3 whitespace-nowrap text-right font-mono text-slate-900 bg-slate-200/70">${Utils.formatNum(sumMinSpare, 0)}</td>
        <td class="py-3 px-3 whitespace-nowrap text-right font-mono text-slate-900">${Utils.formatNum(sumBatam, 0)}</td>
        <td class="py-3 px-3 whitespace-nowrap text-right font-mono text-slate-900">${Utils.formatNum(sumMakassar, 0)}</td>
        <td class="py-3 px-3 whitespace-nowrap text-right font-mono font-bold text-emerald-800 bg-emerald-100/70">${Utils.formatNum(sumTotal, 0)}</td>
        <td class="py-3 px-3 whitespace-nowrap text-center text-xs text-slate-600">-</td>
        <td class="py-3 px-3 whitespace-nowrap text-right font-mono font-bold text-slate-800">${Utils.formatNum(overallPct, 1)}%</td>
        <td class="py-3 px-3 whitespace-nowrap text-right font-mono font-bold text-amber-800 bg-amber-100/80">${Utils.formatNum(sumUsulan, 0)}</td>
        <td class="py-3 px-3 whitespace-nowrap text-center text-xs text-slate-600">-</td>
      </tr>
    `;
  }
};