const FilterModule = {
  DROPDOWN_KEYS: ['year', 'depo', 'status', 'itemname', 'partnum'],

  closeAllDropdowns(exceptKey = '') {
    this.DROPDOWN_KEYS.forEach(key => {
      if (key === exceptKey) return;
      const menu = document.getElementById(`${key}-dropdown-menu`);
      if (menu) menu.classList.add('hidden');
    });
  },

  toggleDropdown(key) {
    this.closeAllDropdowns(key);
    const menu = document.getElementById(`${key}-dropdown-menu`);
    if (!menu) return;
    const isOpening = menu.classList.contains('hidden');
    menu.classList.toggle('hidden');
    if (isOpening && (key === 'itemname' || key === 'partnum')) {
      const searchInput = document.getElementById(`${key}-search-input`);
      if (searchInput) setTimeout(() => searchInput.focus(), 10);
    }
  },

  selectAll(key) {
    const mod = AppState.getCurrentModule();
    if (key === 'year') mod.selectedYears = [];
    else if (key === 'depo') mod.selectedDepos = [];
    else if (key === 'status') mod.selectedStatuses = [];
    else if (key === 'itemname') {
      mod.selectedItemNames = [];
      const input = document.getElementById('itemname-search-input');
      if (input) input.value = '';
    } else if (key === 'partnum') {
      mod.selectedPartNums = [];
      const input = document.getElementById('partnum-search-input');
      if (input) input.value = '';
    }
    mod.currentPage = 1;
    this.syncOptions();
    AppModule.renderAll();
  },

  renderCheckboxPopover({
    containerId,
    labelId,
    options,
    searchText = '',
    selectedValues,
    defaultText,
    singlePrefix,
    multiSuffix,
    activeBgClass,
    checkboxClass,
    onChangeValues
  }) {
    const container = document.getElementById(containerId);
    const labelEl = document.getElementById(labelId);
    if (!container || !labelEl) return;

    container.innerHTML = '';
    const sortedSel = [...selectedValues].sort();

    if (sortedSel.length === 0) {
      labelEl.textContent = defaultText;
    } else if (sortedSel.length <= 2) {
      labelEl.textContent = `${singlePrefix}${sortedSel.join(', ')}`;
    } else {
      labelEl.textContent = `${sortedSel.length} ${multiSuffix}`;
    }

    const normalizedSearch = String(searchText || '').trim().toLowerCase();
    const filteredOptions = normalizedSearch
      ? options.filter(opt => String(opt).toLowerCase().includes(normalizedSearch))
      : options;

    if (filteredOptions.length === 0) {
      const emptyMsg = options.length === 0
        ? 'Tidak ada data pilihan'
        : `Tidak ditemukan "${searchText.trim()}"`;
      container.innerHTML = `<div class="px-2.5 py-2 text-xs text-slate-400">${emptyMsg}</div>`;
      return;
    }

    filteredOptions.forEach(optVal => {
      const isChecked = selectedValues.includes(optVal);
      const safeVal = String(optVal).replace(/"/g, '&quot;');
      const label = document.createElement('label');
      label.className = `flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm cursor-pointer transition select-none ${
        isChecked ? activeBgClass : 'text-slate-700 hover:bg-slate-50'
      }`;
      label.innerHTML = `
        <input
          type="checkbox"
          value="${safeVal}"
          ${isChecked ? 'checked' : ''}
          class="w-4 h-4 rounded border-slate-300 ${checkboxClass} cursor-pointer shrink-0"
        />
        <span class="truncate" title="${safeVal}">${optVal}</span>
      `;
      const checkbox = label.querySelector('input');
      checkbox.addEventListener('change', () => {
        let next = checkbox.checked
          ? [...selectedValues, optVal]
          : selectedValues.filter(v => v !== optVal);
        if (checkbox.checked && next.length === options.length) next = [];
        onChangeValues(next);
      });
      container.appendChild(label);
    });
  },

  filterPopoverList(key, queryText) {
    if (AppState.activeModule !== 'kits_stock') return;
    const mod = AppState.getCurrentModule();
    const { cat3Col, itemNameCol, partCol } = mod.schema;

    if (key === 'itemname') {
      const activeItemCol = itemNameCol || cat3Col;
      const itemOptions = activeItemCol
        ? Array.from(new Set(mod.data.map(r => r[activeItemCol]).filter(Boolean))).sort()
        : [];
      this.renderCheckboxPopover({
        containerId: 'itemname-filter-container',
        labelId: 'itemname-dropdown-label',
        options: itemOptions,
        searchText: queryText,
        selectedValues: mod.selectedItemNames,
        defaultText: 'Semua Item Name',
        singlePrefix: '',
        multiSuffix: 'Item Dipilih',
        activeBgClass: 'bg-emerald-50 text-emerald-700 font-semibold',
        checkboxClass: 'text-emerald-600 focus:ring-emerald-500',
        onChangeValues: (nextVals) => {
          mod.selectedItemNames = nextVals;
          mod.currentPage = 1;
          this.syncOptions();
          AppModule.renderAll();
        }
      });
    } else if (key === 'partnum') {
      const activePartCol = partCol || cat3Col;
      const partOptions = activePartCol
        ? Array.from(new Set(mod.data.map(r => r[activePartCol]).filter(Boolean))).sort()
        : [];
      this.renderCheckboxPopover({
        containerId: 'partnum-filter-container',
        labelId: 'partnum-dropdown-label',
        options: partOptions,
        searchText: queryText,
        selectedValues: mod.selectedPartNums,
        defaultText: 'Semua Part Number',
        singlePrefix: '',
        multiSuffix: 'Part Dipilih',
        activeBgClass: 'bg-emerald-50 text-emerald-700 font-semibold',
        checkboxClass: 'text-emerald-600 focus:ring-emerald-500',
        onChangeValues: (nextVals) => {
          mod.selectedPartNums = nextVals;
          mod.currentPage = 1;
          this.syncOptions();
          AppModule.renderAll();
        }
      });
    }
  },

  syncOptions() {
    const mod = AppState.getCurrentModule();
    const isStock = AppState.activeModule === 'stock';
    const isKitsStock = AppState.activeModule === 'kits_stock';
    const isInventory = mod.mode === 'inventory';
    const {
      dateCol,
      depoCol,
      mfgCol,
      cat1Col,
      cat2Col,
      cat3Col,
      itemNameCol,
      partCol,
      statusCol,
      tankInnerCol,
      tankOuterCol
    } = mod.schema;

    const themeStyles = {
      cable: { bg: 'bg-sky-50 text-sky-700 font-semibold', cb: 'text-sky-600 focus:ring-sky-500' },
      kits: { bg: 'bg-indigo-50 text-indigo-700 font-semibold', cb: 'text-indigo-600 focus:ring-indigo-500' },
      stock: { bg: 'bg-teal-50 text-teal-700 font-semibold', cb: 'text-teal-600 focus:ring-teal-500' },
      kits_stock: { bg: 'bg-emerald-50 text-emerald-700 font-semibold', cb: 'text-emerald-600 focus:ring-emerald-500' }
    }[AppState.activeModule];

    const activeDepoCol = mod.columns.find(c => c.toLowerCase().trim() === 'depo location') || depoCol;
    const depos = activeDepoCol
      ? Array.from(new Set(
          mod.data
            .map(r => String(r[activeDepoCol] ?? '').trim())
            .filter(d => d !== '')
        )).sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }))
      : [];
    mod.selectedDepos = mod.selectedDepos.filter(v => depos.includes(v));
    this.renderCheckboxPopover({
      containerId: 'depo-filter-container',
      labelId: 'depo-dropdown-label',
      options: depos,
      selectedValues: mod.selectedDepos,
      defaultText: 'Semua Depo',
      singlePrefix: '',
      multiSuffix: 'Depo Dipilih',
      activeBgClass: themeStyles.bg,
      checkboxClass: themeStyles.cb,
      onChangeValues: (nextVals) => {
        mod.selectedDepos = nextVals;
        mod.currentPage = 1;
        this.syncOptions();
        AppModule.renderAll();
      }
    });

    const primaryOptions = isInventory
      ? (cat1Col ? Array.from(new Set(mod.data.map(r => r[cat1Col]).filter(Boolean))).sort() : [])
      : Array.from(new Set(mod.data.map(r => Utils.extractYear(r[dateCol])).filter(Boolean))).sort();

    mod.selectedYears = mod.selectedYears.filter(v => primaryOptions.includes(v));
    this.renderCheckboxPopover({
      containerId: 'year-filter-container',
      labelId: 'year-dropdown-label',
      options: primaryOptions,
      selectedValues: mod.selectedYears,
      defaultText: isStock ? 'Semua Tipe Kabel' : isKitsStock ? 'Semua Kategori' : 'Semua Tahun',
      singlePrefix: isInventory ? '' : 'Tahun: ',
      multiSuffix: isInventory ? 'Dipilih' : 'Tahun Dipilih',
      activeBgClass: themeStyles.bg,
      checkboxClass: themeStyles.cb,
      onChangeValues: (nextVals) => {
        mod.selectedYears = nextVals;
        mod.currentPage = 1;
        this.syncOptions();
        AppModule.renderAll();
      }
    });

    const jenisSelect = document.getElementById('filter-jenis');
    const coreSelect = document.getElementById('filter-core');
    const tankInnerSelect = document.getElementById('filter-tankinner');
    const tankOuterSelect = document.getElementById('filter-tankouter');

    if (isStock) {
      const dim1Options = cat2Col ? Array.from(new Set(mod.data.map(r => r[cat2Col]).filter(Boolean))).sort() : [];
      jenisSelect.innerHTML = `<option value="ALL">Semua ${cat2Col ? Utils.formatHeaderLabel(cat2Col) : 'Armoring'}</option>`;
      dim1Options.forEach(a => {
        const opt = document.createElement('option');
        opt.value = a;
        opt.textContent = a;
        jenisSelect.appendChild(opt);
      });
      jenisSelect.value = dim1Options.includes(mod.selectedJenis) ? mod.selectedJenis : 'ALL';

      const coreOptions = cat3Col ? Array.from(new Set(mod.data.map(r => r[cat3Col]).filter(Boolean))).sort() : [];
      coreSelect.innerHTML = '<option value="ALL">Semua Core Type</option>';
      coreOptions.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        coreSelect.appendChild(opt);
      });
      coreSelect.value = coreOptions.includes(mod.selectedCore) ? mod.selectedCore : 'ALL';

      const statusOptions = statusCol ? Array.from(new Set(mod.data.map(r => String(r[statusCol] ?? '').trim()).filter(Boolean))).sort() : [];
      if (!Array.isArray(mod.selectedStatuses)) mod.selectedStatuses = [];
      mod.selectedStatuses = mod.selectedStatuses.filter(v => statusOptions.includes(v));
      this.renderCheckboxPopover({
        containerId: 'status-filter-container',
        labelId: 'status-dropdown-label',
        options: statusOptions,
        selectedValues: mod.selectedStatuses,
        defaultText: 'Semua Status',
        singlePrefix: '',
        multiSuffix: 'Status Dipilih',
        activeBgClass: 'bg-teal-50 text-teal-700 font-semibold',
        checkboxClass: 'text-teal-600 focus:ring-teal-500',
        onChangeValues: (nextVals) => {
          mod.selectedStatuses = nextVals;
          mod.currentPage = 1;
          this.syncOptions();
          AppModule.renderAll();
        }
      });

      const tankInnerOptions = tankInnerCol
        ? Array.from(new Set(mod.data.map(r => r[tankInnerCol]).filter(v => v !== '' && v !== null && v !== undefined))).sort((a, b) => String(a).localeCompare(String(b), undefined, { numeric: true }))
        : [];
      tankInnerSelect.innerHTML = '<option value="ALL">Semua Tank Inner</option>';
      tankInnerOptions.forEach(ti => {
        const opt = document.createElement('option');
        opt.value = ti;
        opt.textContent = ti;
        tankInnerSelect.appendChild(opt);
      });
      tankInnerSelect.value = tankInnerOptions.includes(mod.selectedTankInner) ? mod.selectedTankInner : 'ALL';

      const tankOuterOptions = tankOuterCol
        ? Array.from(new Set(mod.data.map(r => r[tankOuterCol]).filter(v => v !== '' && v !== null && v !== undefined))).sort((a, b) => String(a).localeCompare(String(b), undefined, { numeric: true }))
        : [];
      tankOuterSelect.innerHTML = '<option value="ALL">Semua Tank Outer</option>';
      tankOuterOptions.forEach(to => {
        const opt = document.createElement('option');
        opt.value = to;
        opt.textContent = to;
        tankOuterSelect.appendChild(opt);
      });
      tankOuterSelect.value = tankOuterOptions.includes(mod.selectedTankOuter) ? mod.selectedTankOuter : 'ALL';
    } else if (isKitsStock) {
      mod.selectedJenis = 'ALL';
      const activeItemCol = itemNameCol || cat3Col;
      const itemOptions = activeItemCol ? Array.from(new Set(mod.data.map(r => r[activeItemCol]).filter(Boolean))).sort() : [];
      mod.selectedItemNames = mod.selectedItemNames.filter(v => itemOptions.includes(v));
      const itemSearchEl = document.getElementById('itemname-search-input');
      this.renderCheckboxPopover({
        containerId: 'itemname-filter-container',
        labelId: 'itemname-dropdown-label',
        options: itemOptions,
        searchText: itemSearchEl ? itemSearchEl.value : '',
        selectedValues: mod.selectedItemNames,
        defaultText: 'Semua Item Name',
        singlePrefix: '',
        multiSuffix: 'Item Dipilih',
        activeBgClass: 'bg-emerald-50 text-emerald-700 font-semibold',
        checkboxClass: 'text-emerald-600 focus:ring-emerald-500',
        onChangeValues: (nextVals) => {
          mod.selectedItemNames = nextVals;
          mod.currentPage = 1;
          this.syncOptions();
          AppModule.renderAll();
        }
      });

      const activePartCol = partCol || cat3Col;
      const partOptions = activePartCol ? Array.from(new Set(mod.data.map(r => r[activePartCol]).filter(Boolean))).sort() : [];
      mod.selectedPartNums = mod.selectedPartNums.filter(v => partOptions.includes(v));
      const partSearchEl = document.getElementById('partnum-search-input');
      this.renderCheckboxPopover({
        containerId: 'partnum-filter-container',
        labelId: 'partnum-dropdown-label',
        options: partOptions,
        searchText: partSearchEl ? partSearchEl.value : '',
        selectedValues: mod.selectedPartNums,
        defaultText: 'Semua Part Number',
        singlePrefix: '',
        multiSuffix: 'Part Dipilih',
        activeBgClass: 'bg-emerald-50 text-emerald-700 font-semibold',
        checkboxClass: 'text-emerald-600 focus:ring-emerald-500',
        onChangeValues: (nextVals) => {
          mod.selectedPartNums = nextVals;
          mod.currentPage = 1;
          this.syncOptions();
          AppModule.renderAll();
        }
      });
    } else {
      jenisSelect.innerHTML = `
        <option value="ALL">Semua Jenis</option>
        <option value="inbound">Inbound (Masuk)</option>
        <option value="outbound">Outbound (Keluar)</option>
      `;
      jenisSelect.value = mod.selectedJenis;
    }

    const mfgs = mfgCol ? Array.from(new Set(mod.data.map(r => r[mfgCol]).filter(Boolean))).sort() : [];
    const mfgSelect = document.getElementById('filter-mfg');
    mfgSelect.innerHTML = '<option value="ALL">Semua Pabrikan</option>';
    mfgs.forEach(m => {
      const opt = document.createElement('option');
      opt.value = m;
      opt.textContent = m;
      mfgSelect.appendChild(opt);
    });
    mfgSelect.value = mfgs.includes(mod.selectedMfg) ? mod.selectedMfg : 'ALL';
  },

  getFilteredData() {
    const mod = AppState.getCurrentModule();
    const { dateCol, jenisCol, depoCol, mfgCol, cat1Col, cat2Col, cat3Col, itemNameCol, partCol, statusCol, tankInnerCol, tankOuterCol } = mod.schema;
    const activeDepoCol = mod.columns.find(c => c.toLowerCase().trim() === 'depo location') || depoCol;

    return mod.data.filter(row => {
      if (mod.mode === 'inventory') {
        if (mod.selectedYears.length > 0 && cat1Col && !mod.selectedYears.includes(row[cat1Col])) return false;
        if (mod.selectedJenis !== 'ALL' && cat2Col && row[cat2Col] !== mod.selectedJenis) return false;
        if (AppState.activeModule === 'stock') {
          if (mod.selectedCore !== 'ALL' && cat3Col && row[cat3Col] !== mod.selectedCore) return false;
          if (Array.isArray(mod.selectedStatuses) && mod.selectedStatuses.length > 0 && statusCol && !mod.selectedStatuses.includes(String(row[statusCol] ?? '').trim())) return false;
          if (mod.selectedTankInner !== 'ALL' && tankInnerCol && String(row[tankInnerCol]) !== String(mod.selectedTankInner)) return false;
          if (mod.selectedTankOuter !== 'ALL' && tankOuterCol && String(row[tankOuterCol]) !== String(mod.selectedTankOuter)) return false;
        }
        if (AppState.activeModule === 'kits_stock') {
          const activeItemCol = itemNameCol || cat3Col;
          if (Array.isArray(mod.selectedItemNames) && mod.selectedItemNames.length > 0 && activeItemCol && !mod.selectedItemNames.includes(row[activeItemCol])) return false;
          const activePartCol = partCol || cat3Col;
          if (Array.isArray(mod.selectedPartNums) && mod.selectedPartNums.length > 0 && activePartCol && !mod.selectedPartNums.includes(row[activePartCol])) return false;
        }
      } else {
        const rowYear = dateCol ? Utils.extractYear(row[dateCol]) : null;
        if (mod.selectedYears.length > 0 && !mod.selectedYears.includes(rowYear)) return false;
        if (mod.selectedJenis !== 'ALL' && jenisCol && String(row[jenisCol] ?? '').toLowerCase() !== mod.selectedJenis) return false;
      }
      if (Array.isArray(mod.selectedDepos) && mod.selectedDepos.length > 0 && activeDepoCol && !mod.selectedDepos.includes(String(row[activeDepoCol] ?? '').trim())) return false;
      if (mod.selectedMfg !== 'ALL' && mfgCol && row[mfgCol] !== mod.selectedMfg) return false;
      return true;
    });
  }
};