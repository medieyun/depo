const AppModule = {
  updateThemeAndLabels() {
    const modKey = AppState.activeModule;
    const isStock = modKey === 'stock';
    const isKitsStock = modKey === 'kits_stock';
    const isInventory = isStock || isKitsStock;

    const kpiGrid = document.getElementById('kpi-cards-grid');
    const kpiWoCard = document.getElementById('kpi-wo-card');
    if (kpiGrid && kpiWoCard) {
      kpiGrid.className = isInventory
        ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'
        : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4';
      kpiWoCard.classList.toggle('hidden', isInventory);
    }

    const themeConfigs = {
      cable: {
        btnCls: 'bg-sky-600 text-white shadow-xs',
        accentText: 'text-sky-600',
        iconBox: 'bg-sky-500/20 border border-sky-400/30 p-2.5 rounded-xl text-sky-400 transition-colors',
        icon: 'fa-solid fa-anchor text-xl',
        accent: 'text-sky-400',
        badgeCls: 'text-[10px] font-semibold uppercase tracking-wider bg-sky-500/20 text-sky-300 border border-sky-500/30 px-2 py-0.5 rounded-full',
        badgeText: 'Transaksi Kabel',
        subtitle: 'Data Analitik Transaksi Kabel Laut',
        navTableLabel: 'Tabel Transaksi',
        tabBg: 'bg-sky-600',
        tableTitle: 'Rincian Transaksi Kabel Laut',
        tableSub: 'Menampilkan seluruh kolom termasuk ship_name, project_name, dan system'
      },
      kits: {
        btnCls: 'bg-indigo-600 text-white shadow-xs',
        accentText: 'text-indigo-600',
        iconBox: 'bg-indigo-500/20 border border-indigo-400/30 p-2.5 rounded-xl text-indigo-400 transition-colors',
        icon: 'fa-solid fa-toolbox text-xl',
        accent: 'text-indigo-400',
        badgeCls: 'text-[10px] font-semibold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full',
        badgeText: 'Transaksi Kit',
        subtitle: 'Data Anlitik Transaksi Jointing Kit',
        navTableLabel: 'Tabel Transaksi',
        tabBg: 'bg-indigo-600',
        tableTitle: 'Rincian Transaksi Kits Kabel Laut',
        tableSub: 'Menampilkan seluruh kolom data dari v_kits_transaction.csv secara dinamis'
      },
      stock: {
        btnCls: 'bg-teal-600 text-white shadow-xs',
        accentText: 'text-teal-600',
        iconBox: 'bg-teal-500/20 border border-teal-400/30 p-2.5 rounded-xl text-teal-400 transition-colors',
        icon: 'fa-solid fa-warehouse text-xl',
        accent: 'text-teal-400',
        badgeCls: 'text-[10px] font-semibold uppercase tracking-wider bg-teal-500/20 text-teal-300 border border-teal-500/30 px-2 py-0.5 rounded-full',
        badgeText: 'Stok Kabel',
        subtitle: 'Data Inventory Kabel Laut',
        navTableLabel: 'Tabel Stok',
        tabBg: 'bg-teal-600',
        tableTitle: 'Daftar Inventaris Stok Kabel Laut',
        tableSub: 'Menampilkan seluruh kolom dari v_list_cable.csv termasuk label_id dan system'
      },
      kits_stock: {
        btnCls: 'bg-emerald-600 text-white shadow-xs',
        accentText: 'text-emerald-600',
        iconBox: 'bg-emerald-500/20 border border-emerald-400/30 p-2.5 rounded-xl text-emerald-400 transition-colors',
        icon: 'fa-solid fa-boxes-stacked text-xl',
        accent: 'text-emerald-400',
        badgeCls: 'text-[10px] font-semibold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full',
        badgeText: 'Stok Kit',
        subtitle: 'Data Inventory Jointing Kit',
        navTableLabel: 'Tabel Stok',
        tabBg: 'bg-emerald-600',
        tableTitle: 'Daftar Inventaris Stok Kits & Jointing',
        tableSub: 'Menampilkan seluruh kolom data inventaris dari v_list_kits.csv'
      }
    };

    const cfg = themeConfigs[modKey];
    ['cable', 'kits', 'stock', 'kits_stock'].forEach(key => {
      const btn = document.getElementById(`mod-btn-${key}`);
      if (!btn) return;
      btn.className = key === modKey
        ? `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${cfg.btnCls}`
        : 'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition text-slate-400 hover:text-white whitespace-nowrap';
    });

    document.getElementById('brand-icon-box').className = cfg.iconBox;
    document.getElementById('brand-icon').className = cfg.icon;
    document.getElementById('brand-accent').className = cfg.accent;
    document.getElementById('brand-accent').textContent = 'Depo SKKL';
    document.getElementById('brand-badge').className = cfg.badgeCls;
    document.getElementById('brand-badge').textContent = cfg.badgeText;
    document.getElementById('brand-subtitle').textContent = cfg.subtitle;
    document.getElementById('nav-table-label').textContent = cfg.navTableLabel;

    const yearWrapper = document.getElementById('year-dropdown-wrapper');
    const secondaryGrid = document.getElementById('secondary-filters-grid');
    const jenisWrapper = document.getElementById('filter-jenis-wrapper');
    const mfgWrapper = document.getElementById('filter-mfg-wrapper');
    const coreWrapper = document.getElementById('filter-core-wrapper');
    const statusWrapper = document.getElementById('filter-status-wrapper');
    const tankInnerWrapper = document.getElementById('filter-tankinner-wrapper');
    const tankOuterWrapper = document.getElementById('filter-tankouter-wrapper');
    const itemNameWrapper = document.getElementById('filter-itemname-wrapper');
    const partNumWrapper = document.getElementById('filter-partnum-wrapper');
    const { cat1Col, cat2Col } = AppState.getCurrentModule().schema;

    yearWrapper.classList.remove('hidden');
    mfgWrapper.classList.remove('hidden');

    if (isStock) {
      const cat1Label = cat1Col ? Utils.formatHeaderLabel(cat1Col) : 'Cable Type';
      const cat2Label = cat2Col ? Utils.formatHeaderLabel(cat2Col) : 'Armoring';
      jenisWrapper.classList.remove('hidden');
      document.getElementById('primary-filter-header').innerHTML = `<i class="fa-solid fa-filter ${cfg.accentText}"></i><span>Filter ${cat1Label}</span>`;
      document.getElementById('popover-filter-title').textContent = `Pilih ${cat1Label}`;
      document.getElementById('btn-select-all-years').textContent = 'Semua Tipe';
      document.getElementById('label-filter-dim1').textContent = cat2Label;
      secondaryGrid.className = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-2.5';
      coreWrapper.classList.remove('hidden');
      statusWrapper.classList.remove('hidden');
      tankInnerWrapper.classList.remove('hidden');
      tankOuterWrapper.classList.remove('hidden');
      itemNameWrapper.classList.add('hidden');
      partNumWrapper.classList.add('hidden');
    } else if (isKitsStock) {
      const cat1Label = cat1Col ? Utils.formatHeaderLabel(cat1Col) : 'Kategori Kits';
      jenisWrapper.classList.add('hidden');
      document.getElementById('primary-filter-header').innerHTML = `<i class="fa-solid fa-filter ${cfg.accentText}"></i><span>Filter ${cat1Label}</span>`;
      document.getElementById('popover-filter-title').textContent = `Pilih ${cat1Label}`;
      document.getElementById('btn-select-all-years').textContent = 'Semua Kategori';
      secondaryGrid.className = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5';
      coreWrapper.classList.add('hidden');
      statusWrapper.classList.add('hidden');
      tankInnerWrapper.classList.add('hidden');
      tankOuterWrapper.classList.add('hidden');
      itemNameWrapper.classList.remove('hidden');
      partNumWrapper.classList.remove('hidden');
    } else {
      jenisWrapper.classList.remove('hidden');
      document.getElementById('primary-filter-header').innerHTML = `<i class="fa-regular fa-calendar ${cfg.accentText}"></i><span>Filter Tahun (tgl_transaksi)</span>`;
      document.getElementById('popover-filter-title').textContent = 'Pilih Tahun (Multiple)';
      document.getElementById('btn-select-all-years').textContent = 'Semua Tahun';
      document.getElementById('label-filter-dim1').textContent = 'Jenis Transaksi';
      secondaryGrid.className = 'grid grid-cols-1 sm:grid-cols-4 gap-2.5';
      coreWrapper.classList.add('hidden');
      statusWrapper.classList.add('hidden');
      tankInnerWrapper.classList.add('hidden');
      tankOuterWrapper.classList.add('hidden');
      itemNameWrapper.classList.add('hidden');
      partNumWrapper.classList.add('hidden');
    }

    document.getElementById('btn-select-all-years').className = `${cfg.accentText} hover:underline`;
    const selectAllDeposBtn = document.getElementById('btn-select-all-depos');
    if (selectAllDeposBtn) selectAllDeposBtn.className = `${cfg.accentText} hover:underline`;

    const reviewKabelTabBtn = document.getElementById('tab-btn-review_kabel');
    if (reviewKabelTabBtn) reviewKabelTabBtn.classList.toggle('hidden', !isStock);
    if (!isStock && AppState.activeTab === 'review_kabel') AppState.activeTab = 'dashboard';

    const reviewKitTabBtn = document.getElementById('tab-btn-review_kit');
    if (reviewKitTabBtn) reviewKitTabBtn.classList.toggle('hidden', !isKitsStock);
    if (!isKitsStock && AppState.activeTab === 'review_kit') AppState.activeTab = 'dashboard';

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.remove('bg-sky-600', 'bg-indigo-600', 'bg-teal-600', 'bg-emerald-600', 'text-white', 'shadow-sm');
      btn.classList.add('text-slate-300', 'hover:text-white', 'hover:bg-slate-700/60');
    });
    const activeBtn = document.getElementById(`tab-btn-${AppState.activeTab}`);
    if (activeBtn) {
      activeBtn.classList.remove('text-slate-300', 'hover:text-white', 'hover:bg-slate-700/60');
      activeBtn.classList.add(cfg.tabBg, 'text-white', 'shadow-sm');
    }

    const fileName = AppState.getCurrentModule().defaultFile.replace('./', '');
    document.getElementById('loading-title').textContent = `Memuat ${fileName}...`;
    document.getElementById('empty-title').textContent = isInventory ? 'Belum Ada Data Stok' : 'Belum Ada Data Transaksi';
    document.getElementById('empty-desc').innerHTML = `Pastikan file <code class="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 font-semibold">${fileName}</code> berada di direktori yang sama.`;
    document.getElementById('empty-reload-label').textContent = `Muat ${fileName}`;
    document.getElementById('table-title').textContent = cfg.tableTitle;
    document.getElementById('table-sub').textContent = cfg.tableSub;
  },

  switchModule(moduleKey) {
    if (!AppState.modules[moduleKey] || AppState.activeModule === moduleKey) return;
    AppState.activeModule = moduleKey;
    FilterModule.closeAllDropdowns();
    const searchInput = document.getElementById('table-search-input');
    if (searchInput) searchInput.value = AppState.getCurrentModule().searchQuery || '';
    const rowsSelect = document.getElementById('rows-per-page');
    if (rowsSelect) rowsSelect.value = String(AppState.getCurrentModule().rowsPerPage || 15);

    FilterModule.syncOptions();
    this.switchTab('dashboard');

    const filteredCount = AppState.getCurrentModule().data.length > 0 ? FilterModule.getFilteredData().length : 0;
    const navCountEl = document.getElementById('nav-tx-count');
    if (navCountEl) navCountEl.textContent = filteredCount;
  },

  switchTab(tabName) {
    AppState.activeTab = tabName;
    ['dashboard', 'explorer', 'review_kabel', 'review_kit'].forEach(t => {
      const viewEl = document.getElementById(`view-${t}`);
      if (viewEl) viewEl.classList.toggle('hidden', t !== tabName);
    });

    const filterBarEl = document.getElementById('global-filter-bar');
    if (filterBarEl) {
      filterBarEl.classList.toggle('hidden', tabName === 'review_kabel' || tabName === 'review_kit');
    }

    this.updateThemeAndLabels();
    if (tabName === 'dashboard') {
      this.renderDashboard();
    } else if (tabName === 'explorer') {
      this.renderTable();
    } else if (tabName === 'review_kabel') {
      ReviewKabelModule.renderTable();
    } else if (tabName === 'review_kit') {
      RecapModule.buildKitsAvailability(AppState.modules.kits_stock.data, AppState.modules.kits_stock.schema);
    }
  },

  renderDashboard() {
    const mod = AppState.getCurrentModule();
    const isCable = AppState.activeModule === 'cable';
    const isStock = AppState.activeModule === 'stock';
    const isKitsStock = AppState.activeModule === 'kits_stock';
    const isInventory = mod.mode === 'inventory';
    const { dateCol, approveCol, woCol, jenisCol, depoCol, mfgCol, qtyCol, cat1Col, cat2Col, cat3Col, itemNameCol, partCol, statusCol, tankInnerCol, tankOuterCol } = mod.schema;

    const loadingEl = document.getElementById('dashboard-loading');
    const emptyEl = document.getElementById('dashboard-empty');
    const contentEl = document.getElementById('dashboard-content');

    if (mod.isLoading && mod.data.length === 0) {
      loadingEl.classList.remove('hidden');
      emptyEl.classList.add('hidden');
      contentEl.classList.add('hidden');
      return;
    }

    loadingEl.classList.add('hidden');

    if (mod.data.length === 0) {
      emptyEl.classList.remove('hidden');
      contentEl.classList.add('hidden');
      return;
    }

    emptyEl.classList.add('hidden');
    contentEl.classList.remove('hidden');

    const filteredData = FilterModule.getFilteredData();
    const cat1Label = cat1Col ? Utils.formatHeaderLabel(cat1Col) : 'Kategori';
    const cat2Label = cat2Col ? Utils.formatHeaderLabel(cat2Col) : 'Sub-Kategori';

    if (isInventory) {
      const unitMain = isStock ? 'm' : 'unit';
      const unitSub = isStock ? 'km' : 'item';
      const decimals = isStock ? 2 : 0;
      const primaryColor = isStock ? '#0d9488' : '#10b981';
      const secondaryColor = isStock ? '#0284c7' : '#6366f1';

      let totalQty = 0;
      const mfgSet = new Set();
      const cat1Set = new Set();
      const cableTypeSet = new Set();
      const kitTypeSet = new Set();
      const activeCableTypeCol = isStock
        ? (mod.columns.find(c => c.toLowerCase().trim() === 'cable_type' || c.toLowerCase().trim() === 'cable type') || cat1Col)
        : '';
      const activeKitTypeCol = isKitsStock
        ? (mod.columns.find(c => c.toLowerCase().trim() === 'type') || cat1Col)
        : '';
      const primaryMap = {};
      const mfgMap = {};
      const cat1Map = {};
      const cat2Map = {};
      const cat3Map = {};
      const depoMap = {};

      filteredData.forEach(row => {
        const val = qtyCol ? (Number(row[qtyCol]) || 0) : 1;
        totalQty += val;

        const mfg = (mfgCol && row[mfgCol]) ? row[mfgCol] : 'Lainnya';
        const c1 = (cat1Col && row[cat1Col]) ? row[cat1Col] : 'Umum';
        const c2 = (cat2Col && row[cat2Col]) ? row[cat2Col] : 'Standar';
        const c3 = isKitsStock
          ? ((partCol && row[partCol]) ? row[partCol] : ((itemNameCol && row[itemNameCol]) ? row[itemNameCol] : 'Item'))
          : ((cat3Col && row[cat3Col]) ? row[cat3Col] : 'Standar');
        const depo = (depoCol && row[depoCol]) ? row[depoCol] : 'Depo Utama';

        if (mfgCol && row[mfgCol]) mfgSet.add(row[mfgCol]);
        if (cat1Col && row[cat1Col]) cat1Set.add(row[cat1Col]);
        if (isStock && activeCableTypeCol && row[activeCableTypeCol]) {
          const ctVal = String(row[activeCableTypeCol]).trim();
          if (ctVal && ctVal !== '-') cableTypeSet.add(ctVal);
        }
        if (isKitsStock && activeKitTypeCol && row[activeKitTypeCol]) {
          const ktVal = String(row[activeKitTypeCol]).trim();
          if (ktVal && ktVal !== '-') kitTypeSet.add(ktVal);
        }

        const chartVal = isStock ? (val / 1000) : val;
        primaryMap[c1] = (primaryMap[c1] || 0) + chartVal;
        mfgMap[mfg] = (mfgMap[mfg] || 0) + chartVal;
        cat1Map[c1] = (cat1Map[c1] || 0) + chartVal;
        cat2Map[c2] = (cat2Map[c2] || 0) + chartVal;
        cat3Map[c3] = (cat3Map[c3] || 0) + chartVal;

        if (!depoMap[depo]) depoMap[depo] = { total: 0, count: 0, thirdVal: 0 };
        depoMap[depo].total += val;
        depoMap[depo].count += 1;
      });

      const activeDepos = Object.keys(depoMap).sort();
      const topDepoName = activeDepos.sort((a, b) => depoMap[b].total - depoMap[a].total)[0] || '-';
      const topDepoVal = topDepoName !== '-' ? depoMap[topDepoName].total : 0;
      const latestUpdatedStr = Utils.getLatestUpdatedAt(mod);

      document.getElementById('period-icon').className = `fa-solid fa-warehouse ${isStock ? 'text-teal-600' : 'text-emerald-600'} text-sm`;
      document.getElementById('period-label').textContent = isStock ? 'Ringkasan Inventaris Kabel Terfilter:' : 'Ringkasan Inventaris Kits Terfilter:';
      document.getElementById('period-badges').innerHTML = `
        <div class="bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/80">
          <span class="text-slate-500">Total Baris Stok: </span>
          <strong class="text-slate-800">${Utils.formatNum(filteredData.length)} ${isStock ? 'Segmen / Roll' : 'Item'}</strong>
        </div>
        <div class="bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/80">
          <span class="text-slate-500">Lokasi Depo Aktif: </span>
          <strong class="text-slate-800">${activeDepos.length} Depo</strong>
        </div>
        <div class="bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/80">
          <span class="text-slate-500">Terakhir Diperbarui: </span>
          <strong class="text-slate-800">${latestUpdatedStr}</strong>
        </div>
      `;

      document.getElementById('kpi-inbound-title').textContent = isStock ? 'Total Panjang Stok' : 'Total Unit Stok';
      document.getElementById('kpi-inbound-val').textContent = `${Utils.formatNum(totalQty)} ${unitMain}`;
      document.getElementById('kpi-inbound-sub').textContent = isStock
        ? `${Utils.formatNum(totalQty / 1000, 2)} km (${filteredData.length} segmen)`
        : `${filteredData.length} baris inventaris`;
      document.getElementById('kpi-inbound-icon').className = `fa-solid ${isStock ? 'fa-ruler-horizontal' : 'fa-cubes'} text-base`;

      document.getElementById('kpi-outbound-title').textContent = isStock ? 'Total Segmen / Roll' : 'Varian Kategori';
      document.getElementById('kpi-outbound-val').textContent = isStock
        ? `${Utils.formatNum(filteredData.length)} Roll`
        : `${Utils.formatNum(cat1Set.size)} ${cat1Label}`;
      document.getElementById('kpi-outbound-sub').textContent = isStock
        ? `Rata-rata ${Utils.formatNum(filteredData.length ? totalQty / filteredData.length : 0, 1)} m/roll`
        : `Dari ${mfgSet.size} pabrikan`;
      document.getElementById('kpi-outbound-icon').className = 'fa-solid fa-tags text-base';

      document.getElementById('kpi-net-title').textContent = isStock ? 'Variasi Cable Type' : 'Variasi Type Kit';
      document.getElementById('kpi-net-val').textContent = isStock
        ? `${Utils.formatNum(cableTypeSet.size)} Tipe`
        : `${Utils.formatNum(kitTypeSet.size)} Type`;
      document.getElementById('kpi-net-sub').textContent = isStock
        ? `Dari ${Utils.formatNum(filteredData.length)} segmen kabel`
        : `Dari ${Utils.formatNum(filteredData.length)} baris item kit`;
      document.getElementById('kpi-net-icon').className = 'fa-solid fa-layer-group text-base';

      document.getElementById('kpi-tx-title').textContent = 'Jumlah Pabrikan';
      document.getElementById('kpi-total-tx').textContent = `${Utils.formatNum(mfgSet.size)} Mfg`;
      document.getElementById('kpi-avg-sub').textContent = `${activeDepos.length} lokasi depo terdaftar`;

      const primaryList = Object.entries(primaryMap).sort((a, b) => b[1] - a[1]);
      const mfgList = Object.entries(mfgMap).sort((a, b) => b[1] - a[1]);
      const cat1List = Object.entries(cat1Map).sort((a, b) => b[1] - a[1]);
      const cat2List = Object.entries(cat2Map).sort((a, b) => b[1] - a[1]);
      const cat3List = Object.entries(cat3Map).sort((a, b) => b[1] - a[1]).slice(0, 12);

      document.getElementById('chart-trend-title').textContent = `Stok berdasarkan ${cat1Label}`;
      document.getElementById('chart-trend-sub').textContent = isStock ? 'Total panjang kabel (km) per tipe kabel' : `Total unit stok per ${cat1Label}`;
      document.getElementById('badge-trend-year').textContent = mod.selectedYears.length === 0 ? `Semua ${cat1Label}` : `${mod.selectedYears.length} Dipilih`;
      document.getElementById('badge-trend-year').className = isStock
        ? 'text-xs font-semibold px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 border border-teal-200'
        : 'text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200';

      document.getElementById('chart-mfg-title').textContent = 'Stok per Manufacturer';
      document.getElementById('chart-mfg-sub').textContent = isStock ? 'Total panjang stok (km) per pabrikan' : 'Total unit stok per pabrikan';

      document.getElementById('chart-cat1-title').textContent = `Proporsi ${cat1Label}`;
      document.getElementById('chart-cat1-sub').textContent = isStock ? 'Distribusi panjang stok (km)' : `Distribusi unit stok per ${cat1Label}`;

      document.getElementById('chart-cat2-title').textContent = isStock ? 'Distribusi Armoring' : `Distribusi ${cat2Label}`;
      document.getElementById('chart-cat2-sub').textContent = isStock ? 'Total stok (km) berdasarkan pelindung kabel' : `Total unit stok berdasarkan ${cat2Label}`;

      const kitsPartLabel = partCol ? Utils.formatHeaderLabel(partCol) : 'Part Number';
      document.getElementById('chart-cat3-title').textContent = isStock ? 'Distribusi Core Type' : `Top 12 ${kitsPartLabel} Stok Terbanyak`;
      document.getElementById('chart-cat3-sub').textContent = isStock ? 'Total stok (km) per jenis core serat optik' : `Item stok terbanyak berdasarkan ${kitsPartLabel}`;

      // Data okupansi tank (Stok Kabel) & rack (Stok Kit)
      const tankOccupancyCard = document.getElementById('tank-occupancy-card');
      let tankByDepo = [];
      if (isStock) {
        if (tankOccupancyCard) tankOccupancyCard.classList.remove('hidden');
        const activeDepoCol = mod.columns.find(c => c.toLowerCase().trim() === 'depo location') || depoCol;
        const activeInnerCol = mod.columns.find(c => c.toLowerCase().trim() === 'tank_inner') || tankInnerCol;
        const activeOuterCol = mod.columns.find(c => c.toLowerCase().trim() === 'tank_outer') || tankOuterCol;
        const depoTankMap = new Map();

        filteredData.forEach(row => {
          const depoName = activeDepoCol ? String(row[activeDepoCol] ?? '').trim() : '';
          if (!depoName) return;

          const lenM = qtyCol ? (Number(row[qtyCol]) || 0) : 0;
          const rawInner = activeInnerCol ? String(row[activeInnerCol] ?? '').trim() : '';
          const rawOuter = activeOuterCol ? String(row[activeOuterCol] ?? '').trim() : '';

          const isValidSlot = (v) => v !== '' && v !== '-' && v.toLowerCase() !== 'null' && v.toLowerCase() !== 'none' && v.toLowerCase() !== 'nan';
          const hasInner = isValidSlot(rawInner);
          const hasOuter = isValidSlot(rawOuter);
          if (!hasInner && !hasOuter) return;

          if (!depoTankMap.has(depoName)) {
            depoTankMap.set(depoName, new Map());
          }
          const tMap = depoTankMap.get(depoName);

          const ensureTankEntry = (tankVal) => {
            const key = String(tankVal).trim();
            if (!tMap.has(key)) {
              const label = /^tank/i.test(key) ? key : `Tank ${key}`;
              tMap.set(key, {
                tankKey: key,
                tankLabel: label,
                innerM: 0,
                outerM: 0,
                innerSeg: 0,
                outerSeg: 0,
                totalM: 0
              });
            }
            return tMap.get(key);
          };

          if (hasInner && hasOuter && rawInner.toLowerCase() === rawOuter.toLowerCase()) {
            const entry = ensureTankEntry(rawInner);
            entry.innerM += lenM;
            entry.innerSeg += 1;
            entry.totalM += lenM;
          } else {
            if (hasInner) {
              const entry = ensureTankEntry(rawInner);
              entry.innerM += lenM;
              entry.innerSeg += 1;
              entry.totalM += lenM;
            }
            if (hasOuter) {
              const entry = ensureTankEntry(rawOuter);
              entry.outerM += lenM;
              entry.outerSeg += 1;
              entry.totalM += lenM;
            }
          }
        });

        let totalTanksAllDepos = 0;
        tankByDepo = Array.from(depoTankMap.entries())
          .sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true, sensitivity: 'base' }))
          .map(([depoName, tMap]) => {
            const tanks = Array.from(tMap.values()).sort((a, b) =>
              a.tankKey.localeCompare(b.tankKey, undefined, { numeric: true, sensitivity: 'base' })
            );
            totalTanksAllDepos += tanks.length;
            const totalM = tanks.reduce((acc, t) => acc + t.totalM, 0);
            return { depoName, tanks, totalM };
          });

        const badgeTankEl = document.getElementById('badge-tank-count');
        if (badgeTankEl) {
          badgeTankEl.textContent = `${tankByDepo.length} Depo • ${totalTanksAllDepos} Tank`;
        }
      } else if (tankOccupancyCard) {
        tankOccupancyCard.classList.add('hidden');
      }

      const rackOccupancyCard = document.getElementById('rack-occupancy-card');
      let rackByDepo = [];
      if (isKitsStock) {
        if (rackOccupancyCard) rackOccupancyCard.classList.remove('hidden');
        const activeDepoCol = mod.columns.find(c => c.toLowerCase().trim() === 'depo location') || depoCol;
        const rackCol = mod.columns.find(c => {
          const low = c.toLowerCase().trim();
          return low === 'rack' || low === 'rack_no' || low === 'rack_number' || low === 'no_rack' || low === 'rak' || low === 'position' || low === 'posisi' || low === 'bin' || low === 'shelf';
        }) || mod.columns.find(c => {
          const low = c.toLowerCase();
          return low.includes('rack') || low.includes('rak') || low.includes('position') || low.includes('posisi');
        }) || '';
        const weightCol = mod.columns.find(c => {
          const low = c.toLowerCase().trim();
          return low === 'weight (kg)' || low === 'weight(kg)' || low === 'weight' || low === 'berat (kg)' || low === 'berat' || low === 'total_weight' || low === 'total weight';
        }) || mod.columns.find(c => {
          const low = c.toLowerCase();
          return low.includes('weight') || low.includes('berat') || low.includes('(kg)');
        }) || '';

        const depoRackMap = new Map();
        const isValidRack = (v) => v !== '' && v !== '-' && v.toLowerCase() !== 'null' && v.toLowerCase() !== 'none' && v.toLowerCase() !== 'nan';

        filteredData.forEach(row => {
          const depoName = activeDepoCol ? String(row[activeDepoCol] ?? '').trim() : '';
          if (!depoName) return;

          const rawRack = rackCol ? String(row[rackCol] ?? '').trim() : '';
          if (!isValidRack(rawRack)) return;

          const qtyVal = qtyCol ? (Number(row[qtyCol]) || 0) : 1;
          const weightVal = weightCol ? Utils.parseLocalizedNumber(row[weightCol]) : 0;

          if (!depoRackMap.has(depoName)) {
            depoRackMap.set(depoName, new Map());
          }
          const rMap = depoRackMap.get(depoName);
          if (!rMap.has(rawRack)) {
            const label = /^(rack|rak|pos)/i.test(rawRack) ? rawRack : `Rack ${rawRack}`;
            rMap.set(rawRack, {
              rackKey: rawRack,
              rackLabel: label,
              qty: 0,
              weightKg: 0,
              itemCount: 0
            });
          }
          const entry = rMap.get(rawRack);
          entry.qty += qtyVal;
          entry.weightKg += weightVal;
          entry.itemCount += 1;
        });

        let totalRacksAllDepos = 0;
        rackByDepo = Array.from(depoRackMap.entries())
          .sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true, sensitivity: 'base' }))
          .map(([depoName, rMap]) => {
            const racks = Array.from(rMap.values()).sort((a, b) =>
              a.rackKey.localeCompare(b.rackKey, undefined, { numeric: true, sensitivity: 'base' })
            );
            totalRacksAllDepos += racks.length;
            const totalQtyDepo = racks.reduce((acc, r) => acc + r.qty, 0);
            const totalWeightKg = racks.reduce((acc, r) => acc + r.weightKg, 0);
            return { depoName, racks, totalQty: totalQtyDepo, totalWeightKg };
          });

        const badgeRackEl = document.getElementById('badge-rack-count');
        if (badgeRackEl) {
          badgeRackEl.textContent = `${rackByDepo.length} Depo • ${totalRacksAllDepos} Rack`;
        }
      } else if (rackOccupancyCard) {
        rackOccupancyCard.classList.add('hidden');
      }

      ChartModule.renderInventory({
        primaryList,
        mfgList,
        cat1List,
        cat2List,
        cat3List,
        tankByDepo,
        rackByDepo,
        unitLabel: unitSub,
        decimals,
        primaryColor,
        secondaryColor
      });

      document.getElementById('depo-section-title').textContent = 'Distribusi Stok per Lokasi Depo';
      document.getElementById('depo-section-sub').textContent = 'Total inventaris yang tersimpan di masing-masing gudang depo';

      const depoGrid = document.getElementById('depo-summary-grid');
      depoGrid.innerHTML = '';
      Object.entries(depoMap).sort((a, b) => b[1].total - a[1].total).forEach(([depoName, stats]) => {
        const sharePct = totalQty > 0 ? ((stats.total / totalQty) * 100).toFixed(1) : 0;
        const badgeCls = isStock
          ? 'bg-teal-100/80 text-teal-700 border-teal-200/80'
          : 'bg-emerald-100/80 text-emerald-700 border-emerald-200/80';
        const barCls = isStock ? 'bg-teal-500' : 'bg-emerald-500';
        const mainDisplay = isStock
          ? `${Utils.formatNum(stats.total / 1000, 2)} km`
          : `${Utils.formatNum(stats.total)} unit`;
        const subDisplay = isStock
          ? `${Utils.formatNum(stats.total)} m (${stats.count} segmen)`
          : `${stats.count} baris item`;

        const card = document.createElement('div');
        card.className = 'p-4 rounded-xl bg-slate-50/70 border border-slate-200/70 flex flex-col justify-between gap-3';
        card.innerHTML = `
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <div class="p-2 rounded-lg border ${badgeCls}">
                <i class="fa-solid fa-warehouse text-xs"></i>
              </div>
              <div>
                <h3 class="text-sm font-bold text-slate-800">${depoName}</h3>
                <p class="text-[11px] text-slate-500">${subDisplay}</p>
              </div>
            </div>
            <div class="text-right">
              <span class="text-xs font-bold text-slate-800">${mainDisplay}</span>
              <p class="text-[11px] font-semibold ${isStock ? 'text-teal-600' : 'text-emerald-600'}">${sharePct}% dari total</p>
            </div>
          </div>
          <div class="w-full h-2.5 bg-slate-200/80 rounded-full overflow-hidden">
            <div class="${barCls} h-full rounded-full" style="width: ${sharePct}%"></div>
          </div>
        `;
        depoGrid.appendChild(card);
      });

      document.getElementById('cable-tx-spec-recap-card').classList.add('hidden');
      document.getElementById('kits-tx-part-recap-card').classList.add('hidden');

      const cableSpareRecapCard = document.getElementById('cable-spare-depo-recap-card');
      const cableRemainingRecapCard = document.getElementById('cable-remaining-depo-recap-card');
      const cableScrapRecapCard = document.getElementById('cable-scrap-depo-recap-card');
      const kitsRecapCard = document.getElementById('kits-part-depo-recap-card');

      if (isStock) {
        if (cableSpareRecapCard) cableSpareRecapCard.classList.remove('hidden');
        if (cableRemainingRecapCard) cableRemainingRecapCard.classList.remove('hidden');
        if (cableScrapRecapCard) cableScrapRecapCard.classList.remove('hidden');
        if (kitsRecapCard) kitsRecapCard.classList.add('hidden');
        RecapModule.buildCableStatus('spare', filteredData, { depoCol, mfgCol, qtyCol, cat1Col, cat2Col, cat3Col, statusCol });
        RecapModule.buildCableStatus('remaining', filteredData, { depoCol, mfgCol, qtyCol, cat1Col, cat2Col, cat3Col, statusCol });
        RecapModule.buildCableStatus('scrap', filteredData, { depoCol, mfgCol, qtyCol, cat1Col, cat2Col, cat3Col, statusCol });
      } else if (isKitsStock) {
        if (cableSpareRecapCard) cableSpareRecapCard.classList.add('hidden');
        if (cableRemainingRecapCard) cableRemainingRecapCard.classList.add('hidden');
        if (cableScrapRecapCard) cableScrapRecapCard.classList.add('hidden');
        if (kitsRecapCard) kitsRecapCard.classList.remove('hidden');
        RecapModule.buildKitsPart(filteredData, { depoCol, qtyCol, cat1Col, cat2Col, itemNameCol, partCol });
      }
      return;
    }

    // MODE TRANSAKSI
    document.getElementById('tank-occupancy-card').classList.add('hidden');
    document.getElementById('rack-occupancy-card').classList.add('hidden');
    document.getElementById('cable-spare-depo-recap-card').classList.add('hidden');
    document.getElementById('cable-remaining-depo-recap-card').classList.add('hidden');
    document.getElementById('cable-scrap-depo-recap-card').classList.add('hidden');
    document.getElementById('kits-part-depo-recap-card').classList.add('hidden');

    const cableTxSpecRecapCard = document.getElementById('cable-tx-spec-recap-card');
    const kitsTxPartRecapCard = document.getElementById('kits-tx-part-recap-card');
    if (isCable) {
      if (cableTxSpecRecapCard) cableTxSpecRecapCard.classList.remove('hidden');
      if (kitsTxPartRecapCard) kitsTxPartRecapCard.classList.add('hidden');
      RecapModule.buildCableTx(filteredData, { jenisCol, mfgCol, qtyCol, cat1Col, cat2Col, cat3Col });
    } else {
      if (cableTxSpecRecapCard) cableTxSpecRecapCard.classList.add('hidden');
      if (kitsTxPartRecapCard) kitsTxPartRecapCard.classList.remove('hidden');
      RecapModule.buildKitsTx(filteredData, { jenisCol, qtyCol, cat1Col, cat2Col, itemNameCol, partCol });
    }

    let inVal = 0, outVal = 0, inCount = 0, outCount = 0;
    const mfgMap = {};
    const cat1Map = {};
    const cat2Map = {};
    const cat3Map = {};
    const depoMap = {};
    const timeMap = {};

    const validDates = filteredData.map(r => r[dateCol]).filter(Boolean).sort();
    const minDate = validDates.length > 0 ? validDates[0] : null;
    const maxDate = validDates.length > 0 ? validDates[validDates.length - 1] : null;
    const latestUpdatedTx = Utils.getLatestUpdatedAt(mod);

    document.getElementById('period-icon').className = `fa-regular fa-calendar-check ${isCable ? 'text-sky-600' : 'text-indigo-600'} text-sm`;
    document.getElementById('period-label').textContent = 'Periode Data Terfilter:';
    document.getElementById('period-badges').innerHTML = `
      <div class="bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/80">
        <span class="text-slate-500">Tanggal Awal Transaksi: </span>
        <strong class="text-slate-800">${Utils.formatDateID(minDate)}</strong>
      </div>
      <div class="bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/80">
        <span class="text-slate-500">Tanggal Akhir Transaksi: </span>
        <strong class="text-slate-800">${Utils.formatDateID(maxDate)}</strong>
      </div>
      <div class="bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/80">
        <span class="text-slate-500">Terakhir Diperbarui: </span>
        <strong class="text-slate-800">${latestUpdatedTx}</strong>
      </div>
    `;

    filteredData.forEach(row => {
      const val = qtyCol ? (Number(row[qtyCol]) || 0) : 1;
      const jenis = jenisCol ? String(row[jenisCol]).toLowerCase() : 'inbound';
      const isIn = !jenis.includes('out');

      if (isIn) {
        inVal += val;
        inCount++;
      } else {
        outVal += val;
        outCount++;
      }

      const mfg = (mfgCol && row[mfgCol]) ? row[mfgCol] : 'Lainnya';
      const c1 = (cat1Col && row[cat1Col]) ? row[cat1Col] : 'Umum';
      const c2 = (cat2Col && row[cat2Col]) ? row[cat2Col] : 'Standar';
      const c3 = (cat3Col && row[cat3Col]) ? row[cat3Col] : 'Item';
      const depo = (depoCol && row[depoCol]) ? row[depoCol] : 'Depo Utama';

      if (!mfgMap[mfg]) mfgMap[mfg] = { inbound: 0, outbound: 0 };
      if (isIn) mfgMap[mfg].inbound += val;
      else mfgMap[mfg].outbound += val;

      cat1Map[c1] = (cat1Map[c1] || 0) + val;

      if (!cat2Map[c2]) cat2Map[c2] = { inbound: 0, outbound: 0 };
      if (isIn) cat2Map[c2].inbound += val;
      else cat2Map[c2].outbound += val;

      if (!cat3Map[c3]) cat3Map[c3] = { inbound: 0, outbound: 0 };
      if (isIn) cat3Map[c3].inbound += val;
      else cat3Map[c3].outbound += val;

      if (!depoMap[depo]) depoMap[depo] = { inbound: 0, outbound: 0, count: 0 };
      if (isIn) depoMap[depo].inbound += val;
      else depoMap[depo].outbound += val;
      depoMap[depo].count++;

      const rawDate = row[dateCol] || '';
      const timeKey = mod.selectedYears.length === 1 ? rawDate.slice(0, 7) : rawDate.slice(0, 4);
      if (timeKey) {
        if (!timeMap[timeKey]) timeMap[timeKey] = { inbound: 0, outbound: 0 };
        if (isIn) timeMap[timeKey].inbound += val;
        else timeMap[timeKey].outbound += val;
      }
    });

    const netVal = inVal - outVal;
    const totalCount = filteredData.length;
    const avgVal = totalCount > 0 ? (inVal + outVal) / totalCount : 0;
    const unitMain = isCable ? 'm' : 'unit';
    const unitChart = isCable ? 'km' : 'unit';
    const decimals = isCable ? 2 : 0;

    document.getElementById('kpi-inbound-title').textContent = 'Total Inbound';
    document.getElementById('kpi-inbound-val').textContent = `${Utils.formatNum(inVal)} ${unitMain}`;
    document.getElementById('kpi-inbound-sub').textContent = isCable
      ? `${Utils.formatNum(inVal / 1000, 2)} km (${inCount} tx)`
      : `${inCount} transaksi masuk`;
    document.getElementById('kpi-inbound-icon').className = 'fa-solid fa-arrow-down-left text-base';

    document.getElementById('kpi-outbound-title').textContent = 'Total Outbound';
    document.getElementById('kpi-outbound-val').textContent = `${Utils.formatNum(outVal)} ${unitMain}`;
    document.getElementById('kpi-outbound-sub').textContent = isCable
      ? `${Utils.formatNum(outVal / 1000, 2)} km (${outCount} tx)`
      : `${outCount} transaksi keluar`;
    document.getElementById('kpi-outbound-icon').className = 'fa-solid fa-arrow-up-right text-base';

    document.getElementById('kpi-net-title').textContent = 'Net Flow (Selisih)';
    document.getElementById('kpi-net-val').textContent = `${netVal >= 0 ? '+' : ''}${Utils.formatNum(netVal)} ${unitMain}`;
    document.getElementById('kpi-net-sub').textContent = isCable
      ? `${netVal >= 0 ? '+' : ''}${Utils.formatNum(netVal / 1000, 2)} km`
      : `Selisih masuk & keluar`;
    document.getElementById('kpi-net-icon').className = 'fa-solid fa-scale-balanced text-base';

    document.getElementById('kpi-tx-title').textContent = 'Total Transaksi';
    document.getElementById('kpi-total-tx').textContent = Utils.formatNum(totalCount);
    document.getElementById('kpi-avg-sub').textContent = `Rata-rata: ${Utils.formatNum(avgVal, 1)} ${unitMain}/tx`;

    const woStats = Utils.computeWOCompletionStats(filteredData, dateCol, approveCol, woCol);
    const kpiWoValEl = document.getElementById('kpi-wo-val');
    const kpiWoSubEl = document.getElementById('kpi-wo-sub');
    if (kpiWoValEl && kpiWoSubEl) {
      if (woStats) {
        kpiWoValEl.textContent = `${Utils.formatNum(woStats.avgDays, 1)} Hari`;
        kpiWoSubEl.textContent = `${Utils.formatNum(woStats.woCount)} WO (${Utils.formatNum(woStats.rowCount)} item)`;
      } else {
        kpiWoValEl.textContent = '-';
        kpiWoSubEl.textContent = 'Data Tgl Approve belum tersedia';
      }
    }

    document.getElementById('chart-trend-title').textContent = 'Tren Volume Inbound vs Outbound';
    document.getElementById('chart-trend-sub').textContent = isCable
      ? 'Panjang kabel (km) berdasarkan waktu transaksi'
      : 'Jumlah unit kits berdasarkan waktu transaksi';

    const sortedYears = [...mod.selectedYears].sort();
    const badgeEl = document.getElementById('badge-trend-year');
    badgeEl.textContent = sortedYears.length === 0 ? 'Semua Tahun' : sortedYears.join(', ');
    badgeEl.className = isCable
      ? 'text-xs font-semibold px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 border border-sky-200'
      : 'text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200';

    const scaleFactor = isCable ? 1000 : 1;
    const sortedTimeKeys = Object.keys(timeMap).sort();
    const trendLabels = sortedTimeKeys.map(k => {
      if (k.length === 7) {
        const [y, m] = k.split('-');
        return `${AppConfig.MONTH_NAMES[parseInt(m, 10) - 1] || m} ${y}`;
      }
      return k;
    });
    const trendIn = sortedTimeKeys.map(k => Number((timeMap[k].inbound / scaleFactor).toFixed(decimals)));
    const trendOut = sortedTimeKeys.map(k => Number((timeMap[k].outbound / scaleFactor).toFixed(decimals)));

    document.getElementById('chart-mfg-title').textContent = 'Volume per Manufacturer';
    document.getElementById('chart-mfg-sub').textContent = `Perbandingan ${unitChart} Inbound & Outbound per pabrikan`;

    const mfgList = Object.entries(mfgMap)
      .map(([name, val]) => ({ name, inbound: val.inbound / scaleFactor, outbound: val.outbound / scaleFactor }))
      .sort((a, b) => (b.inbound + b.outbound) - (a.inbound + a.outbound));

    document.getElementById('chart-cat1-title').textContent = isCable ? 'Proporsi Cable Type' : `Proporsi ${cat1Label}`;
    document.getElementById('chart-cat1-sub').textContent = isCable ? 'Total panjang kabel (km) per tipe kabel' : `Total unit transaksi per ${cat1Label}`;

    const cat1List = Object.entries(cat1Map)
      .map(([k, v]) => [k, v / scaleFactor])
      .sort((a, b) => b[1] - a[1]);

    document.getElementById('chart-cat2-title').textContent = isCable ? 'Distribusi Armoring' : `Distribusi ${cat2Label}`;
    document.getElementById('chart-cat2-sub').textContent = `Perbandingan Inbound & Outbound (${unitChart})`;

    const cat2List = Object.entries(cat2Map)
      .map(([name, val]) => ({ name, inbound: val.inbound / scaleFactor, outbound: val.outbound / scaleFactor }))
      .sort((a, b) => (b.inbound + b.outbound) - (a.inbound + a.outbound));

    document.getElementById('chart-cat3-title').textContent = isCable ? 'Distribusi Core Type' : `Top 12 ${Utils.formatHeaderLabel(cat3Col)} Transaksi`;
    document.getElementById('chart-cat3-sub').textContent = isCable
      ? 'Perbandingan Inbound & Outbound (km) per jenis core serat optik'
      : `Perbandingan Inbound & Outbound (unit) item terbanyak`;

    const cat3List = Object.entries(cat3Map)
      .map(([name, val]) => ({ name, inbound: val.inbound / scaleFactor, outbound: val.outbound / scaleFactor }))
      .sort((a, b) => (b.inbound + b.outbound) - (a.inbound + a.outbound))
      .slice(0, 12);

    ChartModule.renderTransaction({
      trendLabels,
      trendIn,
      trendOut,
      mfgList,
      cat1List,
      cat2List,
      cat3List,
      unitChart,
      decimals
    });

    document.getElementById('depo-section-title').textContent = 'Ringkasan Aktivitas per Lokasi Depo';
    document.getElementById('depo-section-sub').textContent = 'Proporsi volume masuk dan keluar di masing-masing depo';

    const depoGrid = document.getElementById('depo-summary-grid');
    depoGrid.innerHTML = '';
    Object.entries(depoMap).forEach(([depoName, stats]) => {
      const tot = stats.inbound + stats.outbound;
      const inPct = tot > 0 ? ((stats.inbound / tot) * 100).toFixed(1) : 0;
      const outPct = tot > 0 ? ((stats.outbound / tot) * 100).toFixed(1) : 0;

      const card = document.createElement('div');
      card.className = 'p-4 rounded-xl bg-slate-50/70 border border-slate-200/70 flex flex-col justify-between gap-3';
      card.innerHTML = `
        <div class="flex items-start justify-between gap-2">
          <div class="flex items-center gap-2.5">
            <div class="p-2 rounded-lg border ${isCable ? 'bg-sky-100/80 text-sky-700 border-sky-200/80' : 'bg-indigo-100/80 text-indigo-700 border-indigo-200/80'}">
              <i class="fa-solid fa-warehouse text-xs"></i>
            </div>
            <div>
              <h3 class="text-sm font-bold text-slate-800">${depoName}</h3>
              <p class="text-[11px] text-slate-500">${stats.count} transaksi tercatat</p>
            </div>
          </div>
          <span class="text-xs font-bold text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
            Total: ${isCable ? Utils.formatNum(tot / 1000, 2) + ' km' : Utils.formatNum(tot) + ' unit'}
          </span>
        </div>

        <div class="space-y-1.5">
          <div class="flex justify-between text-xs font-medium">
            <span class="text-emerald-700">Inbound: <strong>${isCable ? Utils.formatNum(stats.inbound / 1000, 2) + ' km' : Utils.formatNum(stats.inbound) + ' unit'}</strong> (${inPct}%)</span>
            <span class="text-amber-700">Outbound: <strong>${isCable ? Utils.formatNum(stats.outbound / 1000, 2) + ' km' : Utils.formatNum(stats.outbound) + ' unit'}</strong> (${outPct}%)</span>
          </div>
          <div class="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden flex">
            <div class="bg-emerald-500 h-full" style="width: ${inPct}%"></div>
            <div class="bg-amber-500 h-full" style="width: ${outPct}%"></div>
          </div>
        </div>
      `;
      depoGrid.appendChild(card);
    });
  },

  renderTable() {
    const mod = AppState.getCurrentModule();
    const isCable = AppState.activeModule === 'cable';
    const isStock = AppState.activeModule === 'stock';
    const isKitsStock = AppState.activeModule === 'kits_stock';
    const isCableFamily = isCable || isStock;
    const isInventory = mod.mode === 'inventory';
    const { dateCol, jenisCol, qtyCol, statusCol } = mod.schema;

    const thead = document.getElementById('table-head');
    const tbody = document.getElementById('table-body');
    const tfoot = document.getElementById('table-foot');
    if (!thead || !tbody) return;

    if (mod.isLoading && mod.data.length === 0) {
      thead.innerHTML = '';
      tbody.innerHTML = `
        <tr>
          <td class="py-12 text-center text-slate-400">
            <i class="fa-solid fa-arrows-rotate text-2xl mb-2 block text-sky-500 animate-spin"></i>
            <p class="text-sm font-medium text-slate-600">Memuat data ${mod.defaultFile.replace('./', '')}...</p>
          </td>
        </tr>
      `;
      if (tfoot) tfoot.innerHTML = '';
      return;
    }

    const filtered = FilterModule.getFilteredData();
    const q = (mod.searchQuery || '').trim().toLowerCase();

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

    const totalItems = sortedRows.length;
    const totalPages = mod.rowsPerPage === -1 ? 1 : Math.max(1, Math.ceil(totalItems / mod.rowsPerPage));
    if (mod.currentPage > totalPages) mod.currentPage = totalPages;

    const startIdx = mod.rowsPerPage === -1 ? 0 : (mod.currentPage - 1) * mod.rowsPerPage;
    const endIdx = mod.rowsPerPage === -1 ? totalItems : Math.min(startIdx + mod.rowsPerPage, totalItems);
    const pageRows = sortedRows.slice(startIdx, endIdx);

    if (mod.columns.length === 0) {
      thead.innerHTML = '';
    } else {
      thead.innerHTML = `
        <tr class="bg-slate-50 border-b border-slate-200 font-semibold uppercase tracking-wider text-slate-500">
          ${mod.columns.map(col => {
            const isRight = (qtyCol && col === qtyCol) || col === 'Lama Order';
            const isCenter = (jenisCol && col === jenisCol) || (isInventory && statusCol && col === statusCol) || col === 'tank_level';
            const isActiveSort = mod.sortKey === col;
            const sortIcon = isActiveSort
              ? (mod.sortDirection === 'asc' ? '<i class="fa-solid fa-sort-up ml-1 text-sky-600"></i>' : '<i class="fa-solid fa-sort-down ml-1 text-sky-600"></i>')
              : '<i class="fa-solid fa-sort ml-1 opacity-30"></i>';
            return `
              <th
                data-sort-col="${Utils.escapeHtml(col)}"
                class="sortable-th cursor-pointer hover:bg-slate-100 transition select-none ${isRight ? 'text-right' : isCenter ? 'text-center' : ''}"
              >
                <div class="inline-flex items-center ${isRight ? 'justify-end' : isCenter ? 'justify-center' : ''}">
                  <span>${Utils.escapeHtml(Utils.formatHeaderLabel(col))}</span>
                  ${sortIcon}
                </div>
              </th>
            `;
          }).join('')}
        </tr>
      `;

      thead.querySelectorAll('.sortable-th').forEach(th => {
        th.addEventListener('click', () => {
          const col = th.getAttribute('data-sort-col');
          if (mod.sortKey === col) {
            mod.sortDirection = mod.sortDirection === 'asc' ? 'desc' : 'asc';
          } else {
            mod.sortKey = col;
            mod.sortDirection = (qtyCol && col === qtyCol) || (dateCol && col === dateCol) ? 'desc' : 'asc';
          }
          this.renderTable();
        });
      });
    }

    tbody.innerHTML = '';

    if (pageRows.length === 0) {
      const colSpan = Math.max(1, mod.columns.length);
      tbody.innerHTML = `
        <tr>
          <td colspan="${colSpan}" class="py-12 text-center text-slate-400">
            <i class="fa-solid fa-folder-open text-2xl mb-2 block text-slate-300"></i>
            <p class="text-sm font-medium text-slate-600">Tidak ada data yang cocok dengan filter atau pencarian</p>
          </td>
        </tr>
      `;
      if (tfoot) tfoot.innerHTML = '';
    } else {
      pageRows.forEach(row => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50/90 transition-colors';

        tr.innerHTML = mod.columns.map(col => {
          const val = row[col];
          const colLow = String(col || '').toLowerCase();

          if (jenisCol && col === jenisCol) {
            const isIn = !String(val ?? '').toLowerCase().includes('out');
            return `
              <td class="text-center nowrap-col">
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                  isIn
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }">
                  <i class="fa-solid ${isIn ? 'fa-arrow-down' : 'fa-arrow-up'} text-[9px]"></i>
                  ${isIn ? 'INBOUND' : 'OUTBOUND'}
                </span>
              </td>
            `;
          }

          if (isInventory && statusCol && col === statusCol && val) {
            const low = String(val).toLowerCase();
            let stCls = 'bg-slate-100 text-slate-700 border-slate-200';
            if (low.includes('avail') || low.includes('ready') || low.includes('good') || low.includes('baik') || low.includes('spare')) {
              stCls = 'bg-emerald-50 text-emerald-700 border-emerald-200';
            } else if (low.includes('book') || low.includes('reserv') || low.includes('hold') || low.includes('remain')) {
              stCls = 'bg-amber-50 text-amber-700 border-amber-200';
            } else if (low.includes('damag') || low.includes('rusak') || low.includes('scrap')) {
              stCls = 'bg-rose-50 text-rose-700 border-rose-200';
            }
            return `
              <td class="text-center nowrap-col">
                <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${stCls}">
                  ${Utils.escapeHtml(val)}
                </span>
              </td>
            `;
          }

          if (qtyCol && col === qtyCol) {
            const num = Number(val) || 0;
            const accentCls = isCable ? 'text-sky-700' : isStock ? 'text-teal-700' : isKitsStock ? 'text-emerald-700' : 'text-indigo-700';
            return `
              <td class="text-right font-mono font-bold num-cell ${accentCls}">
                ${Utils.formatNum(num)}
              </td>
            `;
          }

          if (col === 'Lama Order') {
            if (val === '' || val === null || val === undefined || isNaN(Number(val))) {
              return `<td class="text-right text-slate-400 num-cell">-</td>`;
            }
            const days = Number(val);
            const badgeColor = days <= 3
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : days <= 7
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-rose-50 text-rose-700 border-rose-200';
            return `
              <td class="text-right num-cell">
                <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${badgeColor}">
                  ${Utils.formatNum(days)} hari
                </span>
              </td>
            `;
          }

          if ((dateCol && col === dateCol) || (mod.schema.approveCol && col === mod.schema.approveCol)) {
            return `<td class="text-slate-600 nowrap-col">${Utils.formatDateID(val)}</td>`;
          }

          if (colLow.includes('cable_type') || colLow.includes('kategori') || colLow === 'type') {
            return `
              <td>
                <span class="bg-slate-100 text-slate-700 text-[10px] font-semibold px-1.5 py-0.5 rounded">
                  ${val ? Utils.escapeHtml(val) : '-'}
                </span>
              </td>
            `;
          }

          if (colLow.includes('label_id') || colLow.includes('part')) {
            return `<td class="font-semibold text-slate-800">${val ? Utils.escapeHtml(val) : '-'}</td>`;
          }

          if (colLow.includes('ship') || colLow.includes('project') || colLow.includes('system')) {
            return `<td class="text-slate-600" title="${Utils.escapeHtml(val || '')}">${val ? Utils.escapeHtml(val) : '-'}</td>`;
          }

          if (col === 'tank_level') {
            return `<td class="text-center font-mono font-semibold text-slate-700 num-cell">${val !== '' && val !== null && val !== undefined ? Utils.escapeHtml(val) : '-'}</td>`;
          }

          return `<td class="text-slate-700">${val !== '' && val !== null && val !== undefined ? Utils.escapeHtml(val) : '-'}</td>`;
        }).join('');

        tbody.appendChild(tr);
      });

      if (tfoot) {
        if (qtyCol && mod.columns.includes(qtyCol)) {
          const totalSumAllPages = sortedRows.reduce((acc, r) => acc + (Number(r[qtyCol]) || 0), 0);
          const totalSumCurrentPage = pageRows.reduce((acc, r) => acc + (Number(r[qtyCol]) || 0), 0);
          const qtyIdx = mod.columns.indexOf(qtyCol);
          const unitLabel = isCableFamily ? 'm' : 'unit';
          const kmInfo = isCableFamily ? ` (${Utils.formatNum(totalSumAllPages / 1000, 2)} km)` : '';
          const totalAccentCls = isCable ? 'text-sky-800' : isStock ? 'text-teal-800' : isKitsStock ? 'text-emerald-800' : 'text-indigo-800';

          tfoot.innerHTML = `
            <tr class="bg-slate-100/95 border-t-2 border-slate-300 font-bold text-slate-800">
              ${mod.columns.map((col, idx) => {
                if (idx === 0) {
                  return `
                    <td colspan="${Math.max(1, qtyIdx)}" class="uppercase tracking-wider text-slate-600">
                      Total ${Utils.escapeHtml(Utils.formatHeaderLabel(qtyCol))} (${Utils.formatNum(totalItems)} baris terfilter)${kmInfo}
                      ${mod.rowsPerPage !== -1 && totalItems > pageRows.length ? `<span class="block font-normal text-slate-500 mt-0.5">Halaman ini: ${Utils.formatNum(totalSumCurrentPage)} ${unitLabel}</span>` : ''}
                    </td>
                  `;
                }
                if (idx < qtyIdx) return '';
                if (idx === qtyIdx) {
                  return `
                    <td class="text-right font-mono font-bold num-cell ${totalAccentCls}">
                      ${Utils.formatNum(totalSumAllPages)} ${unitLabel}
                    </td>
                  `;
                }
                return `<td></td>`;
              }).join('')}
            </tr>
          `;
        } else {
          tfoot.innerHTML = '';
        }
      }
    }

    const displayStart = totalItems === 0 ? 0 : startIdx + 1;
    document.getElementById('table-pagination-info').innerHTML = `
      Menampilkan <strong>${displayStart} - ${endIdx}</strong> dari <strong>${totalItems}</strong> ${isInventory ? 'baris stok' : 'transaksi'}
    `;
    document.getElementById('page-indicator').textContent = `${mod.currentPage} / ${totalPages}`;
    document.getElementById('btn-prev-page').disabled = mod.currentPage <= 1;
    document.getElementById('btn-next-page').disabled = mod.currentPage >= totalPages;
  },

  renderAll() {
    const mod = AppState.getCurrentModule();
    const filteredCount = mod.data.length > 0 ? FilterModule.getFilteredData().length : 0;
    document.getElementById('nav-tx-count').textContent = filteredCount;

    if (AppState.activeTab === 'dashboard') {
      this.renderDashboard();
    } else if (AppState.activeTab === 'explorer') {
      this.renderTable();
    } else if (AppState.activeTab === 'review_kabel') {
      ReviewKabelModule.renderTable();
    } else if (AppState.activeTab === 'review_kit') {
      RecapModule.buildKitsAvailability(AppState.modules.kits_stock.data, AppState.modules.kits_stock.schema);
    }
  },

  bindEvents() {
    document.addEventListener('click', (e) => {
      const dropdownPairs = [
        { wrapperId: 'year-dropdown-wrapper', menuId: 'year-dropdown-menu' },
        { wrapperId: 'filter-depo-wrapper', menuId: 'depo-dropdown-menu' },
        { wrapperId: 'filter-status-wrapper', menuId: 'status-dropdown-menu' },
        { wrapperId: 'filter-itemname-wrapper', menuId: 'itemname-dropdown-menu' },
        { wrapperId: 'filter-partnum-wrapper', menuId: 'partnum-dropdown-menu' }
      ];
      dropdownPairs.forEach(({ wrapperId, menuId }) => {
        const wrapper = document.getElementById(wrapperId);
        const menu = document.getElementById(menuId);
        if (wrapper && menu && !wrapper.contains(e.target)) {
          menu.classList.add('hidden');
        }
      });
    });

    document.getElementById('filter-jenis').addEventListener('change', (e) => {
      const mod = AppState.getCurrentModule();
      mod.selectedJenis = e.target.value;
      mod.currentPage = 1;
      this.renderAll();
    });

    document.getElementById('filter-core').addEventListener('change', (e) => {
      const mod = AppState.getCurrentModule();
      mod.selectedCore = e.target.value;
      mod.currentPage = 1;
      this.renderAll();
    });

    document.getElementById('filter-tankinner').addEventListener('change', (e) => {
      const mod = AppState.getCurrentModule();
      mod.selectedTankInner = e.target.value;
      mod.currentPage = 1;
      this.renderAll();
    });

    document.getElementById('filter-tankouter').addEventListener('change', (e) => {
      const mod = AppState.getCurrentModule();
      mod.selectedTankOuter = e.target.value;
      mod.currentPage = 1;
      this.renderAll();
    });

    document.getElementById('filter-mfg').addEventListener('change', (e) => {
      const mod = AppState.getCurrentModule();
      mod.selectedMfg = e.target.value;
      mod.currentPage = 1;
      this.renderAll();
    });

    document.getElementById('btn-reset-filters').addEventListener('click', () => {
      const mod = AppState.getCurrentModule();
      mod.selectedYears = [];
      mod.selectedJenis = 'ALL';
      mod.selectedCore = 'ALL';
      if (AppState.activeModule === 'stock') {
        const stCol = mod.schema.statusCol;
        const defaultSpareVals = stCol
          ? Array.from(new Set(mod.data.map(r => String(r[stCol] ?? '').trim()).filter(v => v.toLowerCase() === 'spare')))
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
      mod.searchQuery = '';
      mod.currentPage = 1;

      const itemSearchInput = document.getElementById('itemname-search-input');
      if (itemSearchInput) itemSearchInput.value = '';
      const partSearchInput = document.getElementById('partnum-search-input');
      if (partSearchInput) partSearchInput.value = '';

      document.getElementById('filter-jenis').value = 'ALL';
      document.getElementById('filter-core').value = 'ALL';
      document.getElementById('filter-tankinner').value = 'ALL';
      document.getElementById('filter-tankouter').value = 'ALL';
      document.getElementById('filter-mfg').value = 'ALL';
      document.getElementById('table-search-input').value = '';
      FilterModule.closeAllDropdowns();
      FilterModule.syncOptions();
      this.renderAll();
      Utils.showToast('Filter berhasil direset');
    });

    document.getElementById('table-search-input').addEventListener('input', (e) => {
      const mod = AppState.getCurrentModule();
      mod.searchQuery = e.target.value;
      mod.currentPage = 1;
      this.renderTable();
    });

    document.getElementById('rows-per-page').addEventListener('change', (e) => {
      const mod = AppState.getCurrentModule();
      mod.rowsPerPage = parseInt(e.target.value, 10);
      mod.currentPage = 1;
      this.renderTable();
    });

    document.getElementById('btn-prev-page').addEventListener('click', () => {
      const mod = AppState.getCurrentModule();
      if (mod.currentPage > 1) {
        mod.currentPage--;
        this.renderTable();
      }
    });

    document.getElementById('btn-next-page').addEventListener('click', () => {
      const mod = AppState.getCurrentModule();
      mod.currentPage++;
      this.renderTable();
    });

    document.getElementById('btn-export-csv').addEventListener('click', () => {
      ExportModule.downloadExplorerCSV();
    });

    document.getElementById('btn-export-xlsx').addEventListener('click', () => {
      ExportModule.downloadExplorerXLSX();
    });
  },

  async loadHTMLPartials() {
    const partials = [
      { file: './partials/header.html', targetId: 'mount-header' },
      { file: './partials/filter-bar.html', targetId: 'mount-filter-bar' },
      { file: './partials/view-dashboard.html', targetId: 'mount-view-dashboard' },
      { file: './partials/view-explorer.html', targetId: 'mount-view-explorer' },
      { file: './partials/view-review-kabel.html', targetId: 'mount-view-review-kabel' },
      { file: './partials/view-review-kit.html', targetId: 'mount-view-review-kit' },
      { file: './partials/footer.html', targetId: 'mount-footer' }
    ];

    await Promise.all(
      partials.map(async ({ file, targetId }) => {
        const target = document.getElementById(targetId);
        if (!target) return;
        const response = await fetch(`${file}?t=${Date.now()}`, { cache: 'no-store' });
        if (!response.ok) {
          throw new Error(`Gagal memuat partial ${file} (HTTP ${response.status})`);
        }
        const html = await response.text();
        target.outerHTML = html;
      })
    );
  },

  async init() {
    try {
      await this.loadHTMLPartials();
      this.bindEvents();
      this.updateThemeAndLabels();
      FilterModule.syncOptions();
      this.renderAll();

      DataModule.loadCSV('cable', false);
      DataModule.loadCSV('kits', false);
      DataModule.loadCSV('stock', false);
      DataModule.loadCSV('kits_stock', false);
      ReviewKabelModule.loadDefaultXLSX(false);
    } catch (err) {
      console.error('Kesalahan inisialisasi aplikasi:', err);
      const isFileProtocol = window.location.protocol === 'file:';
      const detailReason = isFileProtocol
        ? 'Anda membuka file langsung melalui protokol <code>file://</code> yang diblokir oleh kebijakan keamanan browser (CORS).'
        : `Detail teknis: <code>${Utils.escapeHtml(err.message || String(err))}</code>. Periksa apakah folder <code>partials/</code> lengkap dan sejajar dengan <code>index.html</code>.`;

      document.body.innerHTML = `
        <div class="min-h-screen flex items-center justify-center p-6 bg-slate-50">
          <div class="max-w-lg bg-white border border-rose-200 rounded-2xl p-6 shadow-sm text-center space-y-3">
            <h2 class="text-base font-bold text-rose-700">Gagal Memuat Komponen HTML</h2>
            <p class="text-xs text-slate-600 normal-case leading-relaxed">
              ${detailReason}
            </p>
            <p class="text-xs text-slate-500 normal-case bg-slate-50 p-3 rounded-xl border border-slate-200">
              Jalankan melalui web server lokal (VS Code <strong>Live Server</strong>, <code>npx serve .</code>, atau <code>python -m http.server</code>), lalu akses melalui <code>http://localhost:...</code>
            </p>
          </div>
        </div>
      `;
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  AppModule.init();
});