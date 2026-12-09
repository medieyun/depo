const DataModule = {
  detectSchema(headers, moduleKey) {
    const findCol = (patterns) => {
      for (const p of patterns) {
        const found = headers.find(h => h.toLowerCase().trim() === p);
        if (found) return found;
      }
      for (const p of patterns) {
        const found = headers.find(h => h.toLowerCase().includes(p));
        if (found) return found;
      }
      return '';
    };

    const dateCol = findCol(['tgl_transaksi', 'tgl transaksi', 'tanggal_transaksi', 'tgl', 'tanggal', 'date']) || headers[0];
    const approveCol = findCol(['tgl approve', 'tgl_approve', 'tanggal approve', 'tanggal_approve', 'approve_date', 'approved_date']);
    const woCol = findCol(['wo_number', 'wo number', 'no_wo', 'nomor_wo', 'work_order', 'wo']);
    const jenisCol = findCol(['jenis transaksi', 'jenis_transaksi', 'jenis', 'type_tx', 'direction']);
    const depoCol = findCol(['depo location', 'depo_location', 'lokasi depo', 'lokasi_depo', 'depo', 'warehouse', 'gudang', 'lokasi']);
    const mfgCol = findCol(['manufacturer', 'pabrik', 'merk', 'brand', 'vendor']);

    if (moduleKey === 'cable' || moduleKey === 'stock') {
      return {
        dateCol: moduleKey === 'stock' ? '' : dateCol,
        approveCol: moduleKey === 'stock' ? '' : approveCol,
        woCol: moduleKey === 'stock' ? '' : woCol,
        jenisCol: moduleKey === 'stock' ? '' : jenisCol,
        depoCol,
        mfgCol,
        qtyCol: findCol(['length (m)', 'length (mtr)', 'panjang (mtr)', 'panjang (m)', 'panjang', 'length', 'mtr']) || headers[headers.length - 1],
        cat1Col: findCol(['cable_type', 'cable type', 'tipe_kabel']) || 'cable_type',
        cat2Col: findCol(['armoring', 'armor']) || 'armoring',
        cat3Col: findCol(['core_type', 'core type', 'core']) || 'core_type',
        statusCol: findCol(['cable_status', 'status']) || 'cable_status',
        tankInnerCol: findCol(['tank_inner', 'inner']) || 'tank_inner',
        tankOuterCol: findCol(['tank_outer', 'outer']) || 'tank_outer',
        tankLevelCol: findCol(['tank_level', 'level']) || 'tank_level'
      };
    }

    const qtyCol = findCol(['qty', 'jumlah', 'quantity', 'volume', 'total', 'pcs', 'unit', 'set', 'stok', 'stock']);
    const unitCol = findCol(['satuan', 'uom', 'unit']);
    const partCol = findCol(['part_number', 'part_no', 'part number', 'part_num', 'partnum', 'part', 'kode_part', 'kode']);
    const itemNameCol = findCol(['item_name', 'item name', 'nama_item', 'nama_barang', 'nama_kit', 'kit_name', 'kits_name', 'material', 'deskripsi', 'description']);
    const statusCol = findCol(['status', 'kondisi', 'condition']);

    const excluded = new Set([dateCol, approveCol, woCol, jenisCol, depoCol, mfgCol, qtyCol, unitCol, partCol, itemNameCol, statusCol, 'id', 'no', 'keterangan', 'remarks', 'note', 'catatan', 'updated_at']);
    const descriptiveCols = headers.filter(h => {
      const low = h.toLowerCase();
      return !excluded.has(h) && !low.includes('ship') && !low.includes('project') && !low.includes('system') && !low.includes('serial');
    });

    const cat1Col = findCol(['kategori', 'category', 'jenis_kit', 'kits_type', 'kit_type', 'tipe', 'type', 'kelompok', 'group']) || descriptiveCols[0] || mfgCol;
    const cat2Col = findCol(['sub_kategori', 'armoring', 'cable_type', 'kabel', 'satuan', 'uom', 'spesifikasi', 'spec', 'model']) || descriptiveCols[1] || unitCol || cat1Col;
    const resolvedPartCol = partCol || headers.find(h => h.toLowerCase().includes('part')) || '';
    const cat3Col = resolvedPartCol || itemNameCol || descriptiveCols[0] || cat1Col;

    return {
      dateCol: moduleKey === 'kits_stock' ? '' : dateCol,
      approveCol: moduleKey === 'kits_stock' ? '' : approveCol,
      woCol: moduleKey === 'kits_stock' ? '' : woCol,
      jenisCol: moduleKey === 'kits_stock' ? '' : jenisCol,
      depoCol,
      mfgCol,
      qtyCol,
      cat1Col,
      cat2Col,
      cat3Col,
      itemNameCol: itemNameCol || descriptiveCols[0] || '',
      partCol: resolvedPartCol,
      statusCol
    };
  },

  parseCSVText(text, moduleKey) {
    const lines = String(text || '')
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .split('\n')
      .filter(line => line.trim() !== '');

    if (lines.length === 0) {
      return { headers: [], schema: this.detectSchema([], moduleKey), parsedRows: [] };
    }

    const firstLine = lines[0].replace(/^\uFEFF/, '');
    const delimiter = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ';' : ',';

    const parseCSVLine = (line) => {
      const result = [];
      let cur = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (inQuotes && line[i + 1] === '"') {
            cur += '"';
            i++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (ch === delimiter && !inQuotes) {
          result.push(cur.trim());
          cur = '';
        } else {
          cur += ch;
        }
      }
      result.push(cur.trim());
      return result.map(v => v.replace(/^"|"$/g, '').trim());
    };

    const headers = parseCSVLine(firstLine).filter(h => h !== '');
    const schema = this.detectSchema(headers, moduleKey);
    const parsedRows = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = parseCSVLine(lines[i]);
      if (cols.every(c => c === '')) continue;

      const rowObj = { _id: Date.now() + i };
      headers.forEach((h, idx) => {
        let val = cols[idx] !== undefined ? cols[idx] : '';

        if (schema.dateCol && h === schema.dateCol && val) {
          val = Utils.normalizeDateStr(val);
        }
        if (schema.approveCol && h === schema.approveCol && val) {
          val = Utils.normalizeDateStr(val);
        }
        if (schema.qtyCol && h === schema.qtyCol) {
          val = Utils.parseLocalizedNumber(val);
        }
        if (schema.jenisCol && h === schema.jenisCol && val) {
          const low = val.toLowerCase();
          if (low.includes('out') || low.includes('keluar')) val = 'outbound';
          else if (low.includes('in') || low.includes('masuk')) val = 'inbound';
        }
        if (schema.depoCol && h === schema.depoCol && val) {
          val = String(val).trim();
        }

        rowObj[h] = val;
      });

      if (moduleKey === 'cable' || moduleKey === 'kits') {
        const startDt = Utils.parseDateToUTC(rowObj[schema.dateCol]);
        const endDt = Utils.parseDateToUTC(rowObj[schema.approveCol]);
        if (startDt && endDt) {
          const diffDays = Math.round((endDt.getTime() - startDt.getTime()) / (1000 * 60 * 60 * 24));
          rowObj['Lama Order'] = diffDays >= 0 ? diffDays : '';
        } else {
          rowObj['Lama Order'] = '';
        }
      }

      parsedRows.push(rowObj);
    }

    if ((moduleKey === 'cable' || moduleKey === 'kits') && !headers.includes('Lama Order')) {
      const approveIdx = schema.approveCol ? headers.indexOf(schema.approveCol) : -1;
      if (approveIdx !== -1) {
        headers.splice(approveIdx + 1, 0, 'Lama Order');
      } else {
        headers.push('Lama Order');
      }
    }

    return { headers, schema, parsedRows };
  },

  async loadCSV(moduleKey, notify = false) {
    const mod = AppState.modules[moduleKey];
    mod.isLoading = true;
    if (AppState.activeModule === moduleKey) AppModule.renderAll();

    try {
      const cacheBusterUrl = `${mod.defaultFile}?t=${Date.now()}`;
      const response = await fetch(cacheBusterUrl, { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      const { headers, schema, parsedRows } = this.parseCSVText(text, moduleKey);

      if (parsedRows.length > 0) {
        mod.columns = headers;
        mod.schema = schema;
        mod.data = parsedRows;

        if (moduleKey === 'stock') {
          mod.sortKey = schema.tankLevelCol || schema.qtyCol || headers[0];
          mod.sortDirection = schema.tankLevelCol ? 'asc' : 'desc';
        } else if (moduleKey === 'kits_stock') {
          mod.sortKey = schema.depoCol || headers[0];
          mod.sortDirection = 'asc';
        } else {
          mod.sortKey = schema.dateCol || schema.qtyCol || headers[0];
        }

        mod.selectedYears = [];
        mod.selectedJenis = 'ALL';
        mod.selectedCore = 'ALL';
        if (moduleKey === 'stock') {
          const stCol = schema.statusCol;
          const defaultSpareVals = stCol
            ? Array.from(new Set(parsedRows.map(r => String(r[stCol] ?? '').trim()).filter(v => v.toLowerCase() === 'spare')))
            : [];
          mod.selectedStatuses = defaultSpareVals.length > 0 ? defaultSpareVals : [];
        } else {
          mod.selectedStatuses = [];
        }

        mod.selectedTankInner = 'ALL';
        mod.selectedTankOuter = 'ALL';
        mod.selectedItemNames = [];
        mod.selectedPartNums = [];
        mod.selectedDepos = [];
        mod.selectedMfg = 'ALL';
        mod.currentPage = 1;

        if (notify) {
          const labelJenis = mod.mode === 'inventory' ? 'baris stok' : 'transaksi';
          Utils.showToast(`Berhasil memuat ${parsedRows.length} ${labelJenis} dari ${mod.defaultFile.replace('./', '')}`);
        }
      }
    } catch (err) {
      if (notify) {
        Utils.showToast(`File ${mod.defaultFile.replace('./', '')} tidak ditemukan di direktori yang sama`);
      }
    } finally {
      mod.isLoading = false;
      if (moduleKey === 'stock') {
        ReviewKabelModule.renderTable();
      }
      if (moduleKey === 'kits_stock') {
        RecapModule.buildKitsAvailability(mod.data, mod.schema);
      }
      if (AppState.activeModule === moduleKey) {
        FilterModule.syncOptions();
        AppModule.renderAll();
      }
    }
  }
};