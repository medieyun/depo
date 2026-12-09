const ChartModule = {
  destroy(id) {
    if (AppState.chartInstances[id]) {
      AppState.chartInstances[id].destroy();
      delete AppState.chartInstances[id];
    }
  },

  destroyByPrefix(prefix) {
    Object.keys(AppState.chartInstances).forEach(key => {
      if (key.startsWith(prefix)) {
        AppState.chartInstances[key].destroy();
        delete AppState.chartInstances[key];
      }
    });
  },

  renderInventory({ primaryList, mfgList, cat1List, cat2List, cat3List, tankByDepo = [], rackByDepo = [], unitLabel, decimals, primaryColor, secondaryColor }) {
    const commonTooltip = {
      backgroundColor: '#0f172a',
      padding: 10,
      cornerRadius: 8,
      callbacks: {
        label: (ctx) => {
          const rawVal = Array.isArray(ctx.dataset.data) ? ctx.dataset.data[ctx.dataIndex] : undefined;
          const val = typeof rawVal === 'number'
            ? rawVal
            : (typeof ctx.parsed === 'number' ? ctx.parsed : (ctx.parsed?.y ?? ctx.parsed?.x ?? 0));
          return ` ${ctx.dataset.label || ctx.label}: ${Utils.formatNum(val, decimals)} ${unitLabel}`;
        }
      }
    };

    this.destroy('chartTrend');
    AppState.chartInstances['chartTrend'] = new Chart(document.getElementById('chartTrend'), {
      type: 'bar',
      data: {
        labels: primaryList.map(i => i[0]),
        datasets: [{
          label: `Total Stok (${unitLabel})`,
          data: primaryList.map(i => Number(i[1].toFixed(decimals))),
          backgroundColor: primaryColor,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: commonTooltip },
        scales: {
          y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { color: '#64748b' } },
          x: { grid: { display: false }, ticks: { color: '#64748b' } }
        }
      }
    });

    this.destroy('chartManufacturer');
    AppState.chartInstances['chartManufacturer'] = new Chart(document.getElementById('chartManufacturer'), {
      type: 'bar',
      data: {
        labels: mfgList.map(i => i[0]),
        datasets: [{
          label: `Stok (${unitLabel})`,
          data: mfgList.map(i => Number(i[1].toFixed(decimals))),
          backgroundColor: AppConfig.CHART_COLORS,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: commonTooltip },
        scales: {
          y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { color: '#64748b' } },
          x: { grid: { display: false }, ticks: { color: '#64748b' } }
        }
      }
    });

    this.destroy('chartCat1');
    AppState.chartInstances['chartCat1'] = new Chart(document.getElementById('chartCat1'), {
      type: 'doughnut',
      data: {
        labels: cat1List.map(i => i[0]),
        datasets: [{
          data: cat1List.map(i => Number(i[1].toFixed(decimals))),
          backgroundColor: AppConfig.CHART_COLORS,
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '58%',
        plugins: {
          legend: { position: 'bottom', labels: { usePointStyle: true, padding: 12, font: { size: 11 } } },
          tooltip: commonTooltip
        }
      }
    });

    this.destroy('chartCat2');
    AppState.chartInstances['chartCat2'] = new Chart(document.getElementById('chartCat2'), {
      type: 'bar',
      data: {
        labels: cat2List.map(i => i[0]),
        datasets: [{
          label: `Stok (${unitLabel})`,
          data: cat2List.map(i => Number(i[1].toFixed(decimals))),
          backgroundColor: secondaryColor,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: commonTooltip },
        scales: {
          y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { color: '#64748b' } },
          x: { grid: { display: false }, ticks: { color: '#64748b' } }
        }
      }
    });

    this.destroy('chartCat3');
    AppState.chartInstances['chartCat3'] = new Chart(document.getElementById('chartCat3'), {
      type: 'bar',
      data: {
        labels: cat3List.map(i => i[0]),
        datasets: [{
          label: `Stok (${unitLabel})`,
          data: cat3List.map(i => Number(i[1].toFixed(decimals))),
          backgroundColor: primaryColor,
          borderRadius: 6
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: commonTooltip },
        scales: {
          x: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { color: '#64748b' } },
          y: { grid: { display: false }, ticks: { color: '#334155', font: { size: 11, weight: '500' } } }
        }
      }
    });

    // Stacked Column Chart Okupansi Tank per Depo (Stok Kabel)
    this.destroyByPrefix('chartTankDepo_');
    const tankGridEl = document.getElementById('tank-depo-charts-grid');
    if (tankGridEl) {
      tankGridEl.innerHTML = '';
      if (AppState.activeModule === 'stock') {
        if (tankByDepo.length === 0) {
          tankGridEl.innerHTML = `
            <div class="lg:col-span-2 py-10 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
              Tidak ada data lokasi depo atau nomor tank yang tersedia pada filter saat ini.
            </div>
          `;
        } else {
          tankByDepo.forEach((depoGroup, idx) => {
            const canvasId = `chartTankDepo_${idx}`;
            const card = document.createElement('div');
            card.className = 'bg-slate-50/70 rounded-xl p-4 border border-slate-200/80 flex flex-col';
            card.innerHTML = `
              <div class="flex items-start justify-between gap-2 mb-3">
                <div class="flex items-center gap-2">
                  <div class="p-2 rounded-lg bg-teal-100/80 text-teal-700 border border-teal-200/80">
                    <i class="fa-solid fa-warehouse text-xs"></i>
                  </div>
                  <div>
                    <h3 class="text-sm font-bold text-slate-800">${depoGroup.depoName}</h3>
                    <p class="text-[11px] text-slate-500">${depoGroup.tanks.length} Tank • Total: ${Utils.formatNum(depoGroup.totalM, 0)} m (${Utils.formatNum(depoGroup.totalM / 1000, 2)} km)</p>
                  </div>
                </div>
              </div>
              <div class="relative h-72 w-full">
                <canvas id="${canvasId}"></canvas>
              </div>
            `;
            tankGridEl.appendChild(card);

            AppState.chartInstances[canvasId] = new Chart(document.getElementById(canvasId), {
              type: 'bar',
              data: {
                labels: depoGroup.tanks.map(t => t.tankLabel),
                datasets: [
                  {
                    label: 'Tank Inner (m)',
                    data: depoGroup.tanks.map(t => Math.round(t.innerM)),
                    backgroundColor: '#0284c7',
                    borderRadius: { topLeft: 0, topRight: 0, bottomLeft: 4, bottomRight: 4 },
                    stack: 'tankStack'
                  },
                  {
                    label: 'Tank Outer (m)',
                    data: depoGroup.tanks.map(t => Math.round(t.outerM)),
                    backgroundColor: '#0d9488',
                    borderRadius: { topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 },
                    stack: 'tankStack'
                  }
                ]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                  legend: { position: 'top', labels: { usePointStyle: true, padding: 14, font: { size: 11 } } },
                  tooltip: {
                    backgroundColor: '#0f172a',
                    padding: 10,
                    cornerRadius: 8,
                    callbacks: {
                      label: (ctx) => {
                        const item = depoGroup.tanks[ctx.dataIndex];
                        const valM = ctx.parsed.y || 0;
                        const segCount = ctx.datasetIndex === 0 ? item.innerSeg : item.outerSeg;
                        return ` ${ctx.dataset.label}: ${Utils.formatNum(valM, 0)} m (${Utils.formatNum(valM / 1000, 2)} km • ${segCount} segmen)`;
                      },
                      footer: (items) => {
                        if (!items.length) return '';
                        const item = depoGroup.tanks[items[0].dataIndex];
                        return `Total ${item.tankLabel}: ${Utils.formatNum(item.totalM, 0)} m (${Utils.formatNum(item.totalM / 1000, 2)} km)`;
                      }
                    }
                  }
                },
                scales: {
                  x: {
                    stacked: true,
                    grid: { display: false },
                    ticks: { color: '#334155', font: { size: 11, weight: '600' } }
                  },
                  y: {
                    stacked: true,
                    beginAtZero: true,
                    grid: { color: '#e2e8f0' },
                    ticks: {
                      color: '#64748b',
                      callback: (v) => `${Utils.formatNum(v, 0)} m`
                    }
                  }
                }
              }
            });
          });
        }
      }
    }

    // Grouped Bar Chart Okupansi Rack per Depo (Stok Kit)
    this.destroyByPrefix('chartRackDepo_');
    const rackGridEl = document.getElementById('rack-depo-charts-grid');
    if (rackGridEl) {
      rackGridEl.innerHTML = '';
      if (AppState.activeModule === 'kits_stock') {
        if (rackByDepo.length === 0) {
          rackGridEl.innerHTML = `
            <div class="lg:col-span-2 py-10 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
              Tidak ada data lokasi depo atau posisi rack yang tersedia pada filter saat ini.
            </div>
          `;
        } else {
          rackByDepo.forEach((depoGroup, idx) => {
            const canvasId = `chartRackDepo_${idx}`;
            const card = document.createElement('div');
            card.className = 'bg-slate-50/70 rounded-xl p-4 border border-slate-200/80 flex flex-col';
            card.innerHTML = `
              <div class="flex items-start justify-between gap-2 mb-3">
                <div class="flex items-center gap-2">
                  <div class="p-2 rounded-lg bg-emerald-100/80 text-emerald-700 border border-emerald-200/80">
                    <i class="fa-solid fa-boxes-stacked text-xs"></i>
                  </div>
                  <div>
                    <h3 class="text-sm font-bold text-slate-800">${depoGroup.depoName}</h3>
                    <p class="text-[11px] text-slate-500">${depoGroup.racks.length} Rack • Total: ${Utils.formatNum(depoGroup.totalQty, 0)} unit (${Utils.formatNum(depoGroup.totalWeightKg, 2)} kg)</p>
                  </div>
                </div>
              </div>
              <div class="relative h-72 w-full">
                <canvas id="${canvasId}"></canvas>
              </div>
            `;
            rackGridEl.appendChild(card);

            AppState.chartInstances[canvasId] = new Chart(document.getElementById(canvasId), {
              type: 'bar',
              data: {
                labels: depoGroup.racks.map(r => r.rackLabel),
                datasets: [
                  {
                    label: 'Quantity (unit)',
                    data: depoGroup.racks.map(r => Math.round(r.qty)),
                    backgroundColor: '#10b981',
                    borderRadius: 5,
                    yAxisID: 'yQty'
                  },
                  {
                    label: 'Weight (KG)',
                    data: depoGroup.racks.map(r => Number(r.weightKg.toFixed(2))),
                    backgroundColor: '#6366f1',
                    borderRadius: 5,
                    yAxisID: 'yWeight'
                  }
                ]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                  legend: { position: 'top', labels: { usePointStyle: true, padding: 14, font: { size: 11 } } },
                  tooltip: {
                    backgroundColor: '#0f172a',
                    padding: 10,
                    cornerRadius: 8,
                    callbacks: {
                      label: (ctx) => {
                        const val = ctx.parsed.y || 0;
                        return ctx.datasetIndex === 0
                          ? ` Quantity: ${Utils.formatNum(val, 0)} unit`
                          : ` Weight: ${Utils.formatNum(val, 2)} kg`;
                      },
                      footer: (items) => {
                        if (!items.length) return '';
                        const rackItem = depoGroup.racks[items[0].dataIndex];
                        return `Jumlah Baris Item: ${Utils.formatNum(rackItem.itemCount)} baris`;
                      }
                    }
                  }
                },
                scales: {
                  x: {
                    grid: { display: false },
                    ticks: { color: '#334155', font: { size: 11, weight: '600' } }
                  },
                  yQty: {
                    type: 'linear',
                    position: 'left',
                    beginAtZero: true,
                    grid: { color: '#e2e8f0' },
                    title: {
                      display: true,
                      text: 'Quantity (unit)',
                      color: '#059669',
                      font: { size: 10, weight: '600' }
                    },
                    ticks: {
                      color: '#059669',
                      callback: (v) => Utils.formatNum(v, 0)
                    }
                  },
                  yWeight: {
                    type: 'linear',
                    position: 'right',
                    beginAtZero: true,
                    grid: { drawOnChartArea: false },
                    title: {
                      display: true,
                      text: 'Weight (KG)',
                      color: '#4f46e5',
                      font: { size: 10, weight: '600' }
                    },
                    ticks: {
                      color: '#4f46e5',
                      callback: (v) => `${Utils.formatNum(v, 0)} kg`
                    }
                  }
                }
              }
            });
          });
        }
      }
    }
  },

  renderTransaction({ trendLabels, trendIn, trendOut, mfgList, cat1List, cat2List, cat3List, unitChart, decimals }) {
    const commonTooltip = {
      backgroundColor: '#0f172a',
      padding: 10,
      cornerRadius: 8,
      callbacks: {
        label: (ctx) => {
          const rawVal = Array.isArray(ctx.dataset.data) ? ctx.dataset.data[ctx.dataIndex] : undefined;
          const val = typeof rawVal === 'number'
            ? rawVal
            : (typeof ctx.parsed === 'number' ? ctx.parsed : (ctx.parsed?.y ?? ctx.parsed?.x ?? 0));
          return ` ${ctx.dataset.label || ctx.label}: ${Utils.formatNum(val, decimals)} ${unitChart}`;
        }
      }
    };

    this.destroy('chartTrend');
    AppState.chartInstances['chartTrend'] = new Chart(document.getElementById('chartTrend'), {
      type: 'line',
      data: {
        labels: trendLabels,
        datasets: [
          {
            label: `Inbound (${unitChart})`,
            data: trendIn,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            borderWidth: 2.5,
            fill: true,
            tension: 0.35,
            pointRadius: 3
          },
          {
            label: `Outbound (${unitChart})`,
            data: trendOut,
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245, 158, 11, 0.12)',
            borderWidth: 2.5,
            fill: true,
            tension: 0.35,
            pointRadius: 3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', labels: { usePointStyle: true, padding: 16, font: { size: 11 } } },
          tooltip: commonTooltip
        },
        scales: {
          y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { color: '#64748b' } },
          x: { grid: { display: false }, ticks: { color: '#64748b' } }
        }
      }
    });

    this.destroy('chartManufacturer');
    AppState.chartInstances['chartManufacturer'] = new Chart(document.getElementById('chartManufacturer'), {
      type: 'bar',
      data: {
        labels: mfgList.map(m => m.name),
        datasets: [
          {
            label: 'Inbound',
            data: mfgList.map(m => Number(m.inbound.toFixed(decimals))),
            backgroundColor: '#10b981',
            borderRadius: 6
          },
          {
            label: 'Outbound',
            data: mfgList.map(m => Number(m.outbound.toFixed(decimals))),
            backgroundColor: '#f59e0b',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { usePointStyle: true, padding: 14, font: { size: 11 } } },
          tooltip: commonTooltip
        },
        scales: {
          y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { color: '#64748b' } },
          x: { grid: { display: false }, ticks: { color: '#64748b' } }
        }
      }
    });

    this.destroy('chartCat1');
    AppState.chartInstances['chartCat1'] = new Chart(document.getElementById('chartCat1'), {
      type: 'doughnut',
      data: {
        labels: cat1List.map(c => c[0]),
        datasets: [{
          data: cat1List.map(c => Number(c[1].toFixed(decimals))),
          backgroundColor: AppConfig.CHART_COLORS,
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '58%',
        plugins: {
          legend: { position: 'bottom', labels: { usePointStyle: true, padding: 12, font: { size: 11 } } },
          tooltip: commonTooltip
        }
      }
    });

    this.destroy('chartCat2');
    AppState.chartInstances['chartCat2'] = new Chart(document.getElementById('chartCat2'), {
      type: 'bar',
      data: {
        labels: cat2List.map(a => a.name),
        datasets: [
          {
            label: 'Inbound',
            data: cat2List.map(a => Number(a.inbound.toFixed(decimals))),
            backgroundColor: '#10b981',
            borderRadius: 6
          },
          {
            label: 'Outbound',
            data: cat2List.map(a => Number(a.outbound.toFixed(decimals))),
            backgroundColor: '#f59e0b',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { usePointStyle: true, padding: 14, font: { size: 11 } } },
          tooltip: commonTooltip
        },
        scales: {
          y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { color: '#64748b' } },
          x: { grid: { display: false }, ticks: { color: '#64748b' } }
        }
      }
    });

    this.destroy('chartCat3');
    AppState.chartInstances['chartCat3'] = new Chart(document.getElementById('chartCat3'), {
      type: 'bar',
      data: {
        labels: cat3List.map(c => c.name),
        datasets: [
          {
            label: 'Inbound',
            data: cat3List.map(c => Number(c.inbound.toFixed(decimals))),
            backgroundColor: '#10b981',
            borderRadius: 6
          },
          {
            label: 'Outbound',
            data: cat3List.map(c => Number(c.outbound.toFixed(decimals))),
            backgroundColor: '#f59e0b',
            borderRadius: 6
          }
        ]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { usePointStyle: true, padding: 14, font: { size: 11 } } },
          tooltip: commonTooltip
        },
        scales: {
          x: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { color: '#64748b' } },
          y: { grid: { display: false }, ticks: { color: '#334155', font: { size: 11, weight: '500' } } }
        }
      }
    });
  }
};