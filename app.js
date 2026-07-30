/* Clinical Guard AI - Main Controller & Dashboard Logic (Large Dataset Optimized) */

document.addEventListener("DOMContentLoaded", () => {
  // Global Application State
  const state = {
    currentDatasetKey: "oncology",
    currentDataset: PRESET_DATASETS.oncology,
    userUploadedDataset: null,
    auditedRecords: [],
    auditLog: [],
    activeFilter: "ALL",
    searchQuery: "",
    selectedRecord: null,
    charts: {},
    pagination: {
      currentPage: 1,
      pageSize: 50
    }
  };

  // UI DOM Elements
  const btnExportClean = document.getElementById("btnExportClean");
  const presetChips = document.querySelectorAll(".preset-chip");

  // Drag & Drop Hero Elements
  const dropzoneBox = document.getElementById("dropzoneBox");
  const heroFileInput = document.getElementById("heroFileInput");
  const btnBrowseFiles = document.getElementById("btnBrowseFiles");
  const uploadStatusBanner = document.getElementById("uploadStatusBanner");
  const uploadStatusText = document.getElementById("uploadStatusText");
  const loadingModal = document.getElementById("loadingModal");
  const loadingStatusText = document.getElementById("loadingStatusText");

  // Tab Navigation Elements
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");

  // KPI Elements
  const kpiTotalRecords = document.getElementById("kpiTotalRecords");
  const kpiAnomalies = document.getElementById("kpiAnomalies");
  const kpiAnomalyPct = document.getElementById("kpiAnomalyPct");
  const kpiQualityScore = document.getElementById("kpiQualityScore");
  const kpiCriticalCount = document.getElementById("kpiCriticalCount");

  // Table & Pagination Elements
  const searchInput = document.getElementById("searchInput");
  const filterBadges = document.querySelectorAll(".filter-badge");
  const tableHeader = document.getElementById("tableHeader");
  const tableBody = document.getElementById("tableBody");
  const siteMatrixBody = document.getElementById("siteMatrixBody");
  const auditLogBody = document.getElementById("auditLogBody");
  const auditCount = document.getElementById("auditCount");

  const pageSizeSelect = document.getElementById("pageSizeSelect");
  const btnPrevPage = document.getElementById("btnPrevPage");
  const btnNextPage = document.getElementById("btnNextPage");
  const pageIndicator = document.getElementById("pageIndicator");
  const pagStart = document.getElementById("pagStart");
  const pagEnd = document.getElementById("pagEnd");
  const pagTotal = document.getElementById("pagTotal");

  // Side Drawer Elements
  const drawerOverlay = document.getElementById("drawerOverlay");
  const aiDrawer = document.getElementById("aiDrawer");
  const btnCloseDrawer = document.getElementById("btnCloseDrawer");
  const drawerSubjectId = document.getElementById("drawerSubjectId");
  const drawerSiteId = document.getElementById("drawerSiteId");
  const drawerRiskScore = document.getElementById("drawerRiskScore");
  const drawerSeverity = document.getElementById("drawerSeverity");
  const drawerConfidence = document.getElementById("drawerConfidence");
  const drawerExplanation = document.getElementById("drawerExplanation");
  const drawerFlagCount = document.getElementById("drawerFlagCount");
  const drawerFlagsList = document.getElementById("drawerFlagsList");
  const drawerRecommendation = document.getElementById("drawerRecommendation");
  const reviewerNotes = document.getElementById("reviewerNotes");
  const btnApproveRecord = document.getElementById("btnApproveRecord");
  const btnIssueDCF = document.getElementById("btnIssueDCF");

  // --- INITIALIZATION ---
  init();

  function init() {
    setupEventListeners();
    setupDragAndDrop();
    loadDataset(state.currentDatasetKey);
  }

  function setupEventListeners() {
    // Preset chips
    presetChips.forEach(chip => {
      chip.addEventListener("click", () => {
        presetChips.forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        const key = chip.getAttribute("data-preset");
        loadDataset(key);
      });
    });

    // Tab buttons
    tabBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const targetTab = btn.getAttribute("data-tab");
        tabBtns.forEach(b => b.classList.remove("active"));
        tabContents.forEach(c => c.style.display = "none");

        btn.classList.add("active");
        document.getElementById(targetTab).style.display = "block";
      });
    });

    // Search and Filters
    searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value.toLowerCase();
      state.pagination.currentPage = 1;
      renderDataGrid();
    });

    filterBadges.forEach(badge => {
      badge.addEventListener("click", () => {
        filterBadges.forEach(b => b.classList.remove("active"));
        badge.classList.add("active");
        state.activeFilter = badge.getAttribute("data-filter");
        state.pagination.currentPage = 1;
        renderDataGrid();
      });
    });

    // Pagination controls
    pageSizeSelect.addEventListener("change", (e) => {
      state.pagination.pageSize = parseInt(e.target.value, 10);
      state.pagination.currentPage = 1;
      renderDataGrid();
    });

    btnPrevPage.addEventListener("click", () => {
      if (state.pagination.currentPage > 1) {
        state.pagination.currentPage--;
        renderDataGrid();
      }
    });

    btnNextPage.addEventListener("click", () => {
      const maxPage = Math.ceil(getFilteredRecords().length / state.pagination.pageSize);
      if (state.pagination.currentPage < maxPage) {
        state.pagination.currentPage++;
        renderDataGrid();
      }
    });

    // Drawer Controls
    btnCloseDrawer.addEventListener("click", closeDrawer);
    drawerOverlay.addEventListener("click", closeDrawer);

    btnApproveRecord.addEventListener("click", () => handleResolution("APPROVED", "Accept Record (Verified)"));
    btnIssueDCF.addEventListener("click", () => handleResolution("DCF_ISSUED", "Issued Data Clarification Form (DCF)"));

    // Export Clean Data / Audit Report
    btnExportClean.addEventListener("click", exportAuditReport);
  }

  // --- DRAG & DROP AND FILE UPLOAD HANDLERS ---
  function setupDragAndDrop() {
    btnBrowseFiles.addEventListener("click", (e) => {
      e.stopPropagation();
      heroFileInput.click();
    });

    dropzoneBox.addEventListener("click", () => heroFileInput.click());

    heroFileInput.addEventListener("change", (e) => {
      if (e.target.files.length > 0) {
        processUploadedFile(e.target.files[0]);
      }
    });

    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
      dropzoneBox.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
      }, false);
    });

    ['dragenter', 'dragover'].forEach(eventName => {
      dropzoneBox.addEventListener(eventName, () => dropzoneBox.classList.add("dragover"), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
      dropzoneBox.addEventListener(eventName, () => dropzoneBox.classList.remove("dragover"), false);
    });

    dropzoneBox.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      const files = dt.files;
      if (files.length > 0) {
        processUploadedFile(files[0]);
      }
    });
  }

  function showLoading(msg) {
    loadingStatusText.textContent = msg || "Analyzing clinical dataset using AI...";
    loadingModal.classList.add("active");
  }

  function hideLoading() {
    loadingModal.classList.remove("active");
  }

  /**
   * Universal file processor (CSV, XLSX, XLS, JSON) - Large Dataset Ready
   */
  function processUploadedFile(file) {
    const fileName = file.name;
    const ext = fileName.split('.').pop().toLowerCase();

    showLoading(`Parsing file '${fileName}' (${(file.size / 1024 / 1024).toFixed(2)} MB)...`);

    setTimeout(() => {
      if (ext === 'csv') {
        Papa.parse(file, {
          header: true,
          skipEmptyLines: true,
          complete: function(results) {
            if (results.data && results.data.length > 0) {
              ingestUserData(fileName, results.data);
            } else {
              hideLoading();
              alert("Error: Empty or invalid CSV file.");
            }
          }
        });
      } else if (ext === 'xlsx' || ext === 'xls') {
        const reader = new FileReader();
        reader.onload = function(e) {
          try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            const json = XLSX.utils.sheet_to_json(worksheet);

            if (json && json.length > 0) {
              ingestUserData(fileName, json);
            } else {
              hideLoading();
              alert("Error: Empty Excel sheet.");
            }
          } catch (err) {
            hideLoading();
            alert("Error parsing Excel file: " + err.message);
          }
        };
        reader.readAsArrayBuffer(file);
      } else if (ext === 'json') {
        const reader = new FileReader();
        reader.onload = function(e) {
          try {
            const json = JSON.parse(e.target.result);
            const records = Array.isArray(json) ? json : (json.data || [json]);
            if (records && records.length > 0) {
              ingestUserData(fileName, records);
            } else {
              hideLoading();
              alert("Error: Invalid JSON structure.");
            }
          } catch (err) {
            hideLoading();
            alert("Error parsing JSON file: " + err.message);
          }
        };
        reader.readAsText(file);
      } else {
        hideLoading();
        alert("Unsupported file format. Upload CSV, Excel (.xlsx/.xls), or JSON.");
      }
    }, 50);
  }

  function ingestUserData(fileName, records) {
    showLoading(`Auditing ${records.length.toLocaleString()} subject records...`);

    setTimeout(() => {
      const columns = Object.keys(records[0]);
      const userDataset = {
        id: "userUpload",
        name: `Uploaded: ${fileName}`,
        description: `User dataset with ${records.length} records.`,
        columns: columns,
        data: records
      };

      state.userUploadedDataset = userDataset;
      state.currentDataset = userDataset;

      presetChips.forEach(c => c.classList.remove("active"));

      runAuditProcess();

      hideLoading();

      const anomalyCount = state.auditedRecords.filter(r => r.anomalies.length > 0).length;
      uploadStatusText.innerHTML = `Successfully analyzed <strong>${fileName}</strong> (${records.length.toLocaleString()} subjects, <strong style="color:#ef4444;">${anomalyCount.toLocaleString()} anomalies</strong> detected). Results loaded below!`;
      uploadStatusBanner.style.display = "flex";
    }, 100);
  }

  // --- CORE DATA PIPELINE & AUDIT RUNNER ---
  function loadDataset(key) {
    state.currentDatasetKey = key;
    state.currentDataset = PRESET_DATASETS[key] || PRESET_DATASETS.oncology;
    uploadStatusBanner.style.display = "none";
    state.pagination.currentPage = 1;
    runAuditProcess();
  }

  function runAuditProcess() {
    state.auditedRecords = window.anomalyEngine.auditDataset(state.currentDataset);

    updateKPIs();
    renderCharts();
    renderDataGrid();
    renderSiteMatrix();
    renderAuditLog();
  }

  // --- KPI COMPUTATION ---
  function updateKPIs() {
    const total = state.auditedRecords.length;
    const anomalies = state.auditedRecords.filter(r => r.anomalies.length > 0);
    const criticals = state.auditedRecords.filter(r => r.severity === "CRITICAL");

    kpiTotalRecords.textContent = total.toLocaleString();
    kpiAnomalies.textContent = anomalies.length.toLocaleString();

    const pct = total > 0 ? ((anomalies.length / total) * 100).toFixed(1) : 0;
    kpiAnomalyPct.textContent = `${pct}%`;

    const avgRisk = total > 0 ? state.auditedRecords.reduce((sum, r) => sum + r.riskScore, 0) / total : 0;
    const qualityScore = Math.max(0, Math.round(100 - avgRisk));
    
    kpiQualityScore.textContent = `${qualityScore}/100`;
    kpiQualityScore.style.color = qualityScore > 80 ? "#10b981" : (qualityScore > 60 ? "#eab308" : "#ef4444");

    kpiCriticalCount.textContent = criticals.length.toLocaleString();
  }

  // --- CHART.JS VISUALIZATIONS (Fast Aggregations) ---
  function renderCharts() {
    const records = state.auditedRecords;

    // 1. Severity Distribution Doughnut Chart
    const severityCounts = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0, CLEAN: 0 };
    for (let i = 0; i < records.length; i++) {
      severityCounts[records[i].severity] = (severityCounts[records[i].severity] || 0) + 1;
    }
    renderDoughnutChart("chartRiskSeverity", severityCounts);

    // 2. Anomaly Types Bar Chart
    const ruleCounts = {};
    for (let i = 0; i < records.length; i++) {
      const aList = records[i].anomalies;
      for (let j = 0; j < aList.length; j++) {
        const rName = aList[j].rule;
        ruleCounts[rName] = (ruleCounts[rName] || 0) + 1;
      }
    }
    renderBarChart("chartAnomalyTypes", ruleCounts);

    // 3. Outlier Biomarker Scatter Plot (Downsampled for speed)
    renderScatterChart("chartOutliers", records);

    // 4. Site Quality Bar Chart
    const siteCounts = {};
    for (let i = 0; i < records.length; i++) {
      const r = records[i];
      const site = r.data[r.siteField] || r.data.SiteID || "Site 01";
      if (!siteCounts[site]) siteCounts[site] = { total: 0, errors: 0 };
      siteCounts[site].total++;
      if (r.anomalies.length > 0) siteCounts[site].errors++;
    }
    renderSiteChart("chartSiteComparison", siteCounts);
  }

  function renderDoughnutChart(canvasId, counts) {
    if (state.charts[canvasId]) state.charts[canvasId].destroy();

    const ctx = document.getElementById(canvasId).getContext("2d");
    state.charts[canvasId] = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: ["Critical Risk", "High Risk", "Medium Risk", "Low Risk", "Clean Pass"],
        datasets: [{
          data: [counts.CRITICAL, counts.HIGH, counts.MEDIUM, counts.LOW, counts.CLEAN],
          backgroundColor: ["#ef4444", "#f97316", "#eab308", "#3b82f6", "#10b981"],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: "bottom", labels: { color: "#94a3b8", font: { size: 11 } } } },
        cutout: "70%"
      }
    });
  }

  function renderBarChart(canvasId, ruleCounts) {
    if (state.charts[canvasId]) state.charts[canvasId].destroy();

    const labels = Object.keys(ruleCounts).map(r => r.replace(/_/g, " "));
    const data = Object.values(ruleCounts);

    const ctx = document.getElementById(canvasId).getContext("2d");
    state.charts[canvasId] = new Chart(ctx, {
      type: "bar",
      data: {
        labels: labels.length > 0 ? labels : ["No Anomalies Flagged"],
        datasets: [{
          label: "Occurrences",
          data: data.length > 0 ? data : [0],
          backgroundColor: "rgba(139, 92, 246, 0.6)",
          borderColor: "#8b5cf6",
          borderWidth: 1,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: "#94a3b8", font: { size: 10 } }, grid: { display: false } },
          y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.05)" } }
        }
      }
    });
  }

  function renderScatterChart(canvasId, records) {
    if (state.charts[canvasId]) state.charts[canvasId].destroy();

    const normalPoints = [];
    const outlierPoints = [];

    // Max 300 points for fast rendering on large datasets
    const step = Math.max(1, Math.floor(records.length / 300));

    for (let i = 0; i < records.length; i += step) {
      const r = records[i];
      const numCols = Object.keys(r.data).filter(k => !isNaN(Number(r.data[k])));
      const xVal = numCols[0] ? Number(r.data[numCols[0]]) : 0;
      const yVal = numCols[1] ? Number(r.data[numCols[1]]) : 0;

      if (!isNaN(xVal) && !isNaN(yVal)) {
        const pt = { x: xVal, y: yVal, label: r.data[r.idField] || "Subj" };
        if (r.anomalies.some(a => a.rule.includes("OUTLIER") || a.severity === "CRITICAL")) {
          outlierPoints.push(pt);
        } else {
          normalPoints.push(pt);
        }
      }
    }

    const ctx = document.getElementById(canvasId).getContext("2d");
    state.charts[canvasId] = new Chart(ctx, {
      type: "scatter",
      data: {
        datasets: [
          { label: "Normal Subjects", data: normalPoints, backgroundColor: "rgba(59, 130, 246, 0.7)" },
          { label: "Outliers & High Risk", data: outlierPoints, backgroundColor: "#ef4444", radius: 6 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: "top", labels: { color: "#94a3b8" } } },
        scales: {
          x: { title: { display: true, text: "Primary Metric", color: "#94a3b8" }, ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.05)" } },
          y: { title: { display: true, text: "Secondary Metric", color: "#94a3b8" }, ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.05)" } }
        }
      }
    });
  }

  function renderSiteChart(canvasId, siteCounts) {
    if (state.charts[canvasId]) state.charts[canvasId].destroy();

    const sites = Object.keys(siteCounts);
    const errorRates = sites.map(s => ((siteCounts[s].errors / siteCounts[s].total) * 100).toFixed(1));

    const ctx = document.getElementById(canvasId).getContext("2d");
    state.charts[canvasId] = new Chart(ctx, {
      type: "bar",
      data: {
        labels: sites,
        datasets: [{
          label: "Error Rate (%)",
          data: errorRates,
          backgroundColor: "rgba(245, 158, 11, 0.6)",
          borderColor: "#f59e0b",
          borderWidth: 1,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: "#94a3b8" } },
          y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.05)" } }
        }
      }
    });
  }

  // --- GET FILTERED RECORDS FOR GRID & PAGINATION ---
  function getFilteredRecords() {
    return state.auditedRecords.filter(item => {
      if (state.activeFilter !== "ALL" && item.severity !== state.activeFilter) return false;

      if (state.searchQuery) {
        const dStr = JSON.stringify(item.data).toLowerCase();
        const aStr = item.anomalies.map(a => a.message).join(" ").toLowerCase();
        return dStr.includes(state.searchQuery) || aStr.includes(state.searchQuery);
      }
      return true;
    });
  }

  // --- FAST PAGINATED DATA GRID RENDERING ---
  function renderDataGrid() {
    if (state.auditedRecords.length === 0) return;

    const columns = state.currentDataset.columns || Object.keys(state.auditedRecords[0]?.data || {});
    
    tableHeader.innerHTML = `
      <th>Status</th>
      <th>Risk Score</th>
      <th>Severity</th>
      ${columns.map(c => `<th>${c}</th>`).join("")}
      <th>Action</th>
    `;

    const filtered = getFilteredRecords();
    const totalFiltered = filtered.length;
    const { currentPage, pageSize } = state.pagination;
    const maxPage = Math.max(1, Math.ceil(totalFiltered / pageSize));

    // Clamp current page
    if (state.pagination.currentPage > maxPage) state.pagination.currentPage = maxPage;

    const startIdx = (state.pagination.currentPage - 1) * pageSize;
    const endIdx = Math.min(startIdx + pageSize, totalFiltered);
    const pageRecords = filtered.slice(startIdx, endIdx);

    // Update Pagination Bar DOM
    pagStart.textContent = totalFiltered > 0 ? (startIdx + 1).toLocaleString() : 0;
    pagEnd.textContent = endIdx.toLocaleString();
    pagTotal.textContent = totalFiltered.toLocaleString();
    pageIndicator.textContent = `Page ${state.pagination.currentPage} of ${maxPage}`;

    btnPrevPage.disabled = state.pagination.currentPage <= 1;
    btnNextPage.disabled = state.pagination.currentPage >= maxPage;

    if (pageRecords.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="${columns.length + 4}" class="empty-state">
            <i class="fa-solid fa-folder-open"></i>
            <p>No clinical trial records match current filter criteria.</p>
          </td>
        </tr>
      `;
      return;
    }

    // Build Rows fast with O(1) cell lookup
    tableBody.innerHTML = pageRecords.map(item => {
      const rData = item.data;
      const anomalyMap = item.anomaliesByField;

      const statusBadge = item.status === "APPROVED" 
        ? `<span class="status-pill status-approved"><i class="fa-solid fa-check"></i> Approved</span>`
        : (item.status === "DCF_ISSUED" 
          ? `<span class="status-pill status-dcf"><i class="fa-solid fa-paper-plane"></i> DCF Issued</span>`
          : `<span class="status-pill status-pending">Pending</span>`);

      const riskBadgeClass = `badge-${item.severity.toLowerCase()}`;

      const cellElements = columns.map(col => {
        const val = rData[col] !== undefined ? rData[col] : "";
        const anomaly = anomalyMap[col];
        if (anomaly) {
          const cellClass = `cell-${(anomaly.severity || item.severity).toLowerCase()}`;
          return `<td><span class="cell-highlight ${cellClass}" title="${anomaly.message}"><i class="fa-solid fa-triangle-exclamation"></i> ${val}</span></td>`;
        }
        return `<td>${val}</td>`;
      }).join("");

      return `
        <tr class="${item.anomalies.length > 0 ? 'has-anomaly' : ''}" data-index="${item.recordIndex}">
          <td>${statusBadge}</td>
          <td><strong style="color: ${item.riskScore > 50 ? '#ef4444' : '#10b981'};">${item.riskScore}</strong></td>
          <td><span class="badge-risk ${riskBadgeClass}">${item.severity}</span></td>
          ${cellElements}
          <td>
            <button class="btn btn-secondary btn-sm-review" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;">
              <i class="fa-solid fa-magnifying-glass-chart"></i> Review AI
            </button>
          </td>
        </tr>
      `;
    }).join("");

    tableBody.querySelectorAll("tr").forEach(tr => {
      tr.addEventListener("click", () => {
        const idx = parseInt(tr.getAttribute("data-index"), 10);
        if (!isNaN(idx)) openDrawer(state.auditedRecords[idx]);
      });
    });
  }

  // --- SITE QUALITY MATRIX TAB ---
  function renderSiteMatrix() {
    const siteMap = {};
    for (let i = 0; i < state.auditedRecords.length; i++) {
      const r = state.auditedRecords[i];
      const site = r.data[r.siteField] || r.data.SiteID || "Site 01";
      if (!siteMap[site]) siteMap[site] = { total: 0, anomalies: 0, criticals: 0, rounded: 0 };
      siteMap[site].total++;
      if (r.anomalies.length > 0) siteMap[site].anomalies++;
      if (r.severity === "CRITICAL") siteMap[site].criticals++;
      if (r.anomalies.some(a => a.rule === "SUSPICIOUS_DIGIT_PATTERN")) siteMap[site].rounded++;
    }

    siteMatrixBody.innerHTML = Object.keys(siteMap).map(site => {
      const s = siteMap[site];
      const errorRate = ((s.anomalies / s.total) * 100).toFixed(1);
      const digitFlag = s.rounded > 0 ? `<span style="color: #f97316;"><i class="fa-solid fa-triangle-exclamation"></i> Suspicious Rounding (${s.rounded})</span>` : `<span style="color: #10b981;">Normal</span>`;
      const qualityRating = errorRate > 30 ? `<span style="color: #ef4444; font-weight:700;">High Risk (Action Required)</span>` : (errorRate > 10 ? `<span style="color: #f59e0b; font-weight:700;">Moderate</span>` : `<span style="color: #10b981; font-weight:700;">Excellent</span>`);

      return `
        <tr>
          <td><strong>${site}</strong></td>
          <td>${s.total.toLocaleString()}</td>
          <td><span style="color: ${s.anomalies > 0 ? '#ef4444' : '#10b981'}; font-weight:600;">${s.anomalies.toLocaleString()}</span></td>
          <td>${errorRate}%</td>
          <td>${digitFlag}</td>
          <td>${qualityRating}</td>
          <td>
            <button class="btn btn-secondary" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Initiated Site Quality Audit for ${site}')">
              <i class="fa-solid fa-file-invoice"></i> Audit Site
            </button>
          </td>
        </tr>
      `;
    }).join("");
  }

  // --- AUDIT LOG TAB ---
  function renderAuditLog() {
    auditCount.textContent = state.auditLog.length;

    if (state.auditLog.length === 0) {
      auditLogBody.innerHTML = `
        <tr>
          <td colspan="7" class="empty-state">
            <i class="fa-solid fa-clock-rotate-left"></i>
            <p>No clinical resolution actions logged yet. Select a record in the Data Explorer to approve or issue DCFs.</p>
          </td>
        </tr>
      `;
      return;
    }

    auditLogBody.innerHTML = state.auditLog.map(log => `
      <tr>
        <td style="color: var(--text-muted); font-size: 0.75rem;">${log.timestamp}</td>
        <td><strong>${log.subjectId}</strong></td>
        <td>${log.siteId}</td>
        <td><span class="status-pill ${log.action === 'APPROVED' ? 'status-approved' : 'status-dcf'}">${log.action}</span></td>
        <td>${log.notes || 'No reviewer note specified'}</td>
        <td>${log.prevRiskScore}</td>
        <td><span style="color: #10b981;"><i class="fa-solid fa-check-circle"></i> Logged</span></td>
      </tr>
    `).join("");
  }

  // --- AI SIDE DRAWER CONTROLLER ---
  function openDrawer(recordItem) {
    state.selectedRecord = recordItem;
    const rData = recordItem.data;
    const exp = recordItem.aiExplanation;

    drawerSubjectId.textContent = rData[recordItem.idField] || rData.SubjectID || "N/A";
    drawerSiteId.textContent = rData[recordItem.siteField] || rData.SiteID || "N/A";
    drawerRiskScore.textContent = `${recordItem.riskScore}/100`;
    drawerRiskScore.style.color = recordItem.riskScore > 50 ? "#ef4444" : "#10b981";
    drawerSeverity.textContent = recordItem.severity;

    drawerConfidence.textContent = `${exp.confidence}% AI Confidence`;
    drawerExplanation.textContent = exp.summary;

    drawerFlagCount.textContent = recordItem.anomalies.length;

    if (recordItem.anomalies.length === 0) {
      drawerFlagsList.innerHTML = `<div style="color: #10b981; font-size: 0.85rem;"><i class="fa-solid fa-circle-check"></i> No anomaly flags detected for this subject.</div>`;
    } else {
      drawerFlagsList.innerHTML = recordItem.anomalies.map(a => `
        <div style="background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.2); padding: 0.6rem; border-radius: 6px; font-size: 0.825rem;">
          <div style="font-weight: 700; color: #fca5a5; display: flex; justify-content: space-between;">
            <span><i class="fa-solid fa-flag"></i> ${a.field} (${a.rule})</span>
            <span style="font-size: 0.75rem;">+${a.score} Risk</span>
          </div>
          <p style="color: #e2e8f0; margin-top: 0.3rem;">${a.message}</p>
        </div>
      `).join("");
    }

    drawerRecommendation.textContent = exp.recommendedAction;
    reviewerNotes.value = "";

    drawerOverlay.classList.add("active");
    aiDrawer.classList.add("active");
  }

  function closeDrawer() {
    drawerOverlay.classList.remove("active");
    aiDrawer.classList.remove("active");
  }

  function handleResolution(actionType, defaultNote) {
    if (!state.selectedRecord) return;

    const item = state.selectedRecord;
    item.status = actionType;

    const noteText = reviewerNotes.value.trim() || defaultNote;

    state.auditLog.unshift({
      timestamp: new Date().toLocaleTimeString(),
      subjectId: item.data[item.idField] || item.data.SubjectID || "N/A",
      siteId: item.data[item.siteField] || item.data.SiteID || "N/A",
      action: actionType,
      notes: noteText,
      prevRiskScore: item.riskScore
    });

    closeDrawer();
    renderDataGrid();
    renderAuditLog();
  }

  // --- EXPORT CLEANED DATA & AUDIT REPORT ---
  function exportAuditReport() {
    showLoading("Generating CSV Audit Report...");

    setTimeout(() => {
      const exportData = state.auditedRecords.map(r => ({
        SubjectID: r.data[r.idField] || r.data.SubjectID,
        SiteID: r.data[r.siteField] || r.data.SiteID,
        RiskScore: r.riskScore,
        Severity: r.severity,
        Status: r.status,
        AnomalyCount: r.anomalies.length,
        AI_Diagnosis: r.aiExplanation.summary,
        RecommendedAction: r.aiExplanation.recommendedAction
      }));

      const csv = Papa.unparse(exportData);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `Clinical_Guard_Audit_Report_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      hideLoading();
    }, 50);
  }

});
