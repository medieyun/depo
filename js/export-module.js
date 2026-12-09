const ExportModule = {
  writeWorkbook(aoaData, sheetName, fileName, maxColWidth = 42) {
    const ws = XLSX.utils.aoa_to_sheet(aoaData);
    const colCount = aoaData[0].length;
    ws['!cols'] = Array.from({ length: colCount }, (_, colIdx) => {
      let maxLen = String(aoaData[0][colIdx] ?? '').length;
      for (let rIdx = 1; rIdx < aoaData.length; rIdx++) {
        const cellLen = String(aoaData[rIdx][colIdx] ?? '').length;
        if (cellLen > maxLen) maxLen = cellLen;
      }
      return { wch: Math.min(Math.max(maxLen + 3, 10), maxColWidth) };
    });

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    XLSX.writeFile(wb, fileName);
  },

  getExplorerRowsAndCols() {
    const mod = AppState.getCurrentModule();
    const filtered = FilterModule.getFilteredData();
    const q = mod.searchQuery.trim().toLowerCase();
    const finalRows = q
      ? filtered.filter(row => mod.columns.some(col => String(row[col] ?? '').toLowerCase().includes(q)))
      : filtered;

    const sortedRows = [...finalRows].sort((a, b) => {
      let valA = a[mod.sortKey] ?? '';
      let valB = b[mod.sortKey] ?? '';
      if (typeof valA === 'number' && typeof valB === 'number') {
        return mod.sortDirection === 'asc' ? valA - valB : valB - valA;
      }
      valA = String(valA).toLowerCase();
      valB = String(valB).toLowerCase();
      if (valA < valB) return mod.sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return mod.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    const filePrefixMap = {
      cable: 'transaksi_kabel_skkl',
      kits: 'transaksi_kits_skkl',
      stock: 'stok_kabel_skkl',
      kits_stock: 'stok_kits_skkl'
    };

    return {
      mod,
      finalRows: sortedRows,
      filePrefix: filePrefixMap[AppState.activeModule] || 'data_skkl'
    };
  },

  downloadExplorerCSV() {
    const { mod, finalRows, filePrefix } = this.getExplorerRowsAndCols();
    if (finalRows.length === 0 || mod.columns.length === 0) {
      Utils.showToast('Tidak ada data untuk diekspor');
      return;
    }

    const headers = mod.columns;
    const csvLines = [headers.join(',')];
    finalRows.forEach(r => {
      csvLines.push(headers.map(h => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(','));
    });

    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filePrefix}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    Utils.showToast(`Berhasil mengunduh ${finalRows.length} baris ke CSV`);
  },

  downloadExplorerXLSX() {
    if (typeof XLSX === 'undefined') {
      Utils.showToast('Library XLSX belum siap, coba lagi beberapa saat.');
      return;
    }

    const { mod, finalRows, filePrefix } = this.getExplorerRowsAndCols();
    if (finalRows.length === 0 || mod.columns.length === 0) {
      Utils.showToast('Tidak ada data untuk diekspor');
      return;
    }

    const sheetNameMap = {
      cable: 'Transaksi Kabel',
      kits: 'Transaksi Kit',
      stock: 'Stok Kabel',
      kits_stock: 'Stok Kit'
    };

    const headers = mod.columns;
    const aoaData = [headers, ...finalRows.map(r => headers.map(h => r[h] ?? ''))];
    this.writeWorkbook(
      aoaData,
      sheetNameMap[AppState.activeModule] || 'Data SKKL',
      `${filePrefix}_${new Date().toISOString().slice(0, 10)}.xlsx`,
      45
    );
    Utils.showToast(`Berhasil mengunduh ${finalRows.length} baris ke XLSX`);
  },

  downloadRecapXLSX(recapType) {
    if (typeof XLSX === 'undefined') {
      Utils.showToast('Library XLSX belum siap, coba lagi beberapa saat.');
      return;
    }

    const dateSuffix = new Date().toISOString().slice(0, 10);
    let aoaData = [];
    let sheetName = 'Rekapitulasi';
    let fileName = `rekapitulasi_${dateSuffix}.xlsx`;
    let rowCount = 0;

    if (recapType === 'cable_tx') {
      const searchInput = document.getElementById('cable-tx-recap-search');
      const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      const rows = AppState.recapCache.cableTx.rows || [];
      const visibleRows = q
        ? rows.filter(r =>
            r.manufacturer.toLowerCase().includes(q) ||
            r.cableType.toLowerCase().includes(q) ||
            r.armoring.toLowerCase().includes(q) ||
            r.coreType.toLowerCase().includes(q)
          )
        : rows;

      if (visibleRows.length === 0) {
        Utils.showToast('Tidak ada data rekapitulasi untuk diekspor');
        return;
      }

      aoaData.push(['No', 'Manufacturer', 'Cable Type', 'Armoring', 'Core Type', 'Inbound (m)', 'Outbound (m)', 'Net Flow (m)']);
      let grandIn = 0, grandOut = 0, grandNet = 0;
      visibleRows.forEach((item, idx) => {
        grandIn += item.inboundM;
        grandOut += item.outboundM;
        grandNet += item.netFlowM;
        aoaData.push([idx + 1, item.manufacturer, item.cableType, item.armoring, item.coreType, item.inboundM, item.outboundM, item.netFlowM]);
      });
      aoaData.push(['', 'TOTAL KESELURUHAN', '', '', '', grandIn, grandOut, grandNet]);

      sheetName = 'Rekap Transaksi Kabel';
      fileName = `rekap_transaksi_kabel_${dateSuffix}.xlsx`;
      rowCount = visibleRows.length;
    } else if (recapType === 'kits_tx') {
      const searchInput = document.getElementById('kits-tx-recap-search');
      const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      const rows = AppState.recapCache.kitsTx.rows || [];
      const visibleRows = q
        ? rows.filter(r =>
            r.partNumber.toLowerCase().includes(q) ||
            r.itemName.toLowerCase().includes(q) ||
            r.type.toLowerCase().includes(q)
          )
        : rows;

      if (visibleRows.length === 0) {
        Utils.showToast('Tidak ada data rekapitulasi untuk diekspor');
        return;
      }

      aoaData.push(['No', 'Part Number', 'Item Name', 'Type', 'Inbound Qty', 'Outbound Qty', 'Net Flow']);
      let grandIn = 0, grandOut = 0, grandNet = 0;
      visibleRows.forEach((item, idx) => {
        grandIn += item.inboundQty;
        grandOut += item.outboundQty;
        grandNet += item.netFlow;
        aoaData.push([idx + 1, item.partNumber, item.itemName, item.type, item.inboundQty, item.outboundQty, item.netFlow]);
      });
      aoaData.push(['', 'TOTAL KESELURUHAN', '', '', grandIn, grandOut, grandNet]);

      sheetName = 'Rekap Transaksi Kit';
      fileName = `rekap_transaksi_kit_${dateSuffix}.xlsx`;
      rowCount = visibleRows.length;
    } else if (recapType === 'cable_spare' || recapType === 'cable_remaining' || recapType === 'cable_scrap') {
      const statusKey = recapType.replace('cable_', '');
      const stateObj = AppState.recapCache.cableStatus[statusKey] || { rows: [], depos: [] };
      const searchInput = document.getElementById(`cable-${statusKey}-recap-search`);
      const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      const rows = stateObj.rows || [];
      const depos = stateObj.depos || [];
      const visibleRows = q
        ? rows.filter(r =>
            r.manufacturer.toLowerCase().includes(q) ||
            r.cableType.toLowerCase().includes(q) ||
            r.armoring.toLowerCase().includes(q) ||
            r.coreType.toLowerCase().includes(q) ||
            r.coreCount.toLowerCase().includes(q)
          )
        : rows;

      if (visibleRows.length === 0) {
        Utils.showToast('Tidak ada data rekapitulasi untuk diekspor');
        return;
      }

      const statusTitle = statusKey.charAt(0).toUpperCase() + statusKey.slice(1);
      const headers = ['No', 'Manufacturer', 'Cable Type', 'Armoring', 'Core Type', '# Core'];
      depos.forEach(d => headers.push(`${d} - Segmen`, `${d} - Length (m)`));
      headers.push(`Total ${statusTitle} - Segmen`, `Total ${statusTitle} - Length (m)`);
      aoaData.push(headers);

      const depoTotals = {};
      depos.forEach(d => { depoTotals[d] = { seg: 0, length: 0 }; });
      let grandSeg = 0, grandLen = 0;

      visibleRows.forEach((item, idx) => {
        grandSeg += item.totalSeg;
        grandLen += item.totalLength;
        const rowArr = [idx + 1, item.manufacturer, item.cableType, item.armoring, item.coreType, item.coreCount];
        depos.forEach(d => {
          const st = item.depoStats[d] || { seg: 0, length: 0 };
          depoTotals[d].seg += st.seg;
          depoTotals[d].length += st.length;
          rowArr.push(st.seg, st.length);
        });
        rowArr.push(item.totalSeg, item.totalLength);
        aoaData.push(rowArr);
      });

      const totalRow = ['', `TOTAL ${statusTitle.toUpperCase()}`, '', '', '', ''];
      depos.forEach(d => totalRow.push(depoTotals[d].seg, depoTotals[d].length));
      totalRow.push(grandSeg, grandLen);
      aoaData.push(totalRow);

      sheetName = `Rekap Kabel ${statusTitle}`;
      fileName = `rekap_stok_kabel_${statusKey}_${dateSuffix}.xlsx`;
      rowCount = visibleRows.length;
    } else if (recapType === 'kits_part_depo') {
      const searchInput = document.getElementById('kits-recap-search');
      const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      const { rows = [], depos = [] } = AppState.recapCache.kitsPart;
      const visibleRows = q
        ? rows.filter(r =>
            r.partNumber.toLowerCase().includes(q) ||
            r.itemName.toLowerCase().includes(q) ||
            r.typeLabel.toLowerCase().includes(q)
          )
        : rows;

      if (visibleRows.length === 0) {
        Utils.showToast('Tidak ada data rekapitulasi untuk diekspor');
        return;
      }

      aoaData.push(['No', 'Part Number', 'Item Name', 'Type', ...depos, 'Total Unit']);
      const depoTotals = {};
      depos.forEach(d => { depoTotals[d] = 0; });
      let grandTotal = 0;

      visibleRows.forEach((item, idx) => {
        grandTotal += item.totalQty;
        const rowArr = [idx + 1, item.partNumber, item.itemName, item.typeLabel];
        depos.forEach(d => {
          const val = item.depoQty[d] || 0;
          depoTotals[d] += val;
          rowArr.push(val);
        });
        rowArr.push(item.totalQty);
        aoaData.push(rowArr);
      });

      aoaData.push(['', 'TOTAL KESELURUHAN', '', '', ...depos.map(d => depoTotals[d]), grandTotal]);
      sheetName = 'Rekap Stok Kit per Depo';
      fileName = `rekap_stok_kit_per_depo_${dateSuffix}.xlsx`;
      rowCount = visibleRows.length;
    } else if (recapType === 'kits_avail') {
      const searchInput = document.getElementById('kits-avail-search');
      const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      const rows = AppState.recapCache.kitsAvail.rows || [];
      const visibleRows = q
        ? rows.filter(r =>
            r.partNumber.toLowerCase().includes(q) ||
            r.itemName.toLowerCase().includes(q) ||
            r.type.toLowerCase().includes(q) ||
            r.resumeStock.toLowerCase().includes(q) ||
            r.prioritas.toLowerCase().includes(q)
          )
        : rows;

      if (visibleRows.length === 0) {
        Utils.showToast('Tidak ada data ketersediaan stok kit untuk diekspor');
        return;
      }

      aoaData.push([
        'No',
        'Part Number',
        'Item Name',
        'Type',
        'Min. Spare',
        'Stock Batam',
        'Stock Makassar',
        'Total Stock',
        'Resume Stock',
        '% Stock',
        'Usulan Penambahan',
        'Prioritas'
      ]);

      let sumMin = 0, sumBatam = 0, sumMakassar = 0, sumTotal = 0, sumUsulan = 0;
      visibleRows.forEach((item, idx) => {
        sumMin += item.minSpare;
        sumBatam += item.stockBatam;
        sumMakassar += item.stockMakassar;
        sumTotal += item.totalStock;
        sumUsulan += item.usulan;
        aoaData.push([
          idx + 1,
          item.partNumber,
          item.itemName,
          item.type,
          item.minSpare,
          item.stockBatam,
          item.stockMakassar,
          item.totalStock,
          item.resumeStock,
          Number(item.pctStock.toFixed(1)),
          item.usulan,
          item.prioritas
        ]);
      });

      const overallPct = sumMin > 0 ? Number(((sumTotal / sumMin) * 100).toFixed(1)) : 100;
      aoaData.push(['', 'TOTAL KESELURUHAN', '', '', sumMin, sumBatam, sumMakassar, sumTotal, '-', overallPct, sumUsulan, '-']);

      sheetName = 'Ketersediaan Stok Kit';
      fileName = `ketersediaan_usulan_stok_kit_${dateSuffix}.xlsx`;
      rowCount = visibleRows.length;
    }

    this.writeWorkbook(aoaData, sheetName, fileName, 42);
    Utils.showToast(`Berhasil mengunduh ${rowCount} baris rekap ke XLSX`);
  }
};