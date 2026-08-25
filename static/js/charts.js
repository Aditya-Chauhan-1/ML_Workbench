/* ==========================================
   charts.js
   ML Dashboard
========================================== */

let chartDatasetInfo = null;
let currentChartType = "bar";

function updateChartDataset(info) {
    chartDatasetInfo = info;
    populateChartSelectors(info);
    refreshChartForm();
    renderSelectedChart();
}

function renderChartsModule() {
    const container = document.getElementById("chartSection");
    if (!container) return;

    container.innerHTML = `
    <div class="card border-0">
        <div class="card-body">
            <div class="section-title">
                <i class="fas fa-chart-line"></i>
                <div>
                    <h3 class="mb-0">Data visualizations</h3>
                    <p class="text-muted mb-0">Explore the uploaded dataset with interactive Plotly charts.</p>
                </div>
            </div>

            <div class="row g-3 align-items-end">
                <div class="col-md-3">
                    <label class="form-label">Chart Type</label>
                    <select id="chartTypeSelect" class="form-select">
                        <option value="bar">Bar Chart</option>
                        <option value="barplot">Bar Plot</option>
                        <option value="histogram">Histogram</option>
                        <option value="scatter">Scatter Plot</option>
                        <option value="pie">Pie Chart</option>
                    </select>
                </div>
                <div class="col-md-3">
                    <label class="form-label">X-Axis</label>
                    <select id="chartXAxisSelect" class="form-select"></select>
                </div>
                <div class="col-md-3">
                    <label class="form-label">Y-Axis</label>
                    <select id="chartYAxisSelect" class="form-select"></select>
                </div>
                <div class="col-md-3">
                    <label class="form-label">&nbsp;</label>
                    <button class="btn btn-primary w-100" onclick="renderSelectedChart()">
                        <i class="fas fa-chart-area"></i>
                        Show Chart
                    </button>
                </div>
            </div>

            <div id="chartPlotArea" class="mt-4 chart-plot-area"></div>
            <div class="mt-3">
                <a href="/download-refined" class="btn btn-outline-primary btn-sm" download>
                    <i class="fas fa-download"></i>
                    Download Refined Data
                </a>
            </div>
        </div>
    </div>
    `;

    initializeChartControls();
}

function initializeChartControls() {
    fetch("/dataset-info")
        .then(response => response.json())
        .then(info => {
            chartDatasetInfo = info;
            populateChartSelectors(info);
            renderSelectedChart();
        })
        .catch(error => {
            console.error(error);
        });

    const chartTypeSelect = document.getElementById("chartTypeSelect");
    if (chartTypeSelect) {
        chartTypeSelect.addEventListener("change", () => {
            currentChartType = chartTypeSelect.value;
            refreshChartForm();
        });
    }
}

function populateChartSelectors(info) {
    const xAxis = document.getElementById("chartXAxisSelect");
    const yAxis = document.getElementById("chartYAxisSelect");
    if (!xAxis || !yAxis) return;

    const columns = Array.isArray(info.all_columns) ? info.all_columns : [];
    xAxis.innerHTML = columns.map(col => `<option value="${col}">${col}</option>`).join("");
    yAxis.innerHTML = columns.map(col => `<option value="${col}">${col}</option>`).join("");

    if (columns.length) {
        xAxis.value = columns[0];
        yAxis.value = columns[0];
    }
}

function refreshChartForm() {
    const xAxis = document.getElementById("chartXAxisSelect");
    const yAxis = document.getElementById("chartYAxisSelect");
    if (!xAxis || !yAxis) return;

    const numericCols = chartDatasetInfo && Array.isArray(chartDatasetInfo.numeric_columns)
        ? chartDatasetInfo.numeric_columns
        : [];

    if (currentChartType === "histogram") {
        yAxis.disabled = true;
        xAxis.innerHTML = numericCols.map(col => `<option value="${col}">${col}</option>`).join("");
    } else if (currentChartType === "scatter") {
        yAxis.disabled = false;
        xAxis.innerHTML = numericCols.map(col => `<option value="${col}">${col}</option>`).join("");
        yAxis.innerHTML = numericCols.map(col => `<option value="${col}">${col}</option>`).join("");
    } else if (currentChartType === "pie") {
        yAxis.disabled = true;
        xAxis.innerHTML = (chartDatasetInfo.all_columns || []).map(col => `<option value="${col}">${col}</option>`).join("");
    } else {
        yAxis.disabled = false;
        xAxis.innerHTML = (chartDatasetInfo.all_columns || []).map(col => `<option value="${col}">${col}</option>`).join("");
        yAxis.innerHTML = (chartDatasetInfo.numeric_columns || []).map(col => `<option value="${col}">${col}</option>`).join("");
    }
}

function renderSelectedChart() {
    const plotArea = document.getElementById("chartPlotArea");
    if (!plotArea || !chartDatasetInfo) return;

    plotArea.style.height = "460px";
    plotArea.style.minHeight = "460px";

    const chartType = document.getElementById("chartTypeSelect")?.value || "bar";
    const xColumn = document.getElementById("chartXAxisSelect")?.value;
    const yColumn = document.getElementById("chartYAxisSelect")?.value;

    if (!xColumn) {
        plotArea.innerHTML = `<p class="text-muted">Upload a dataset to show charts.</p>`;
        return;
    }

    if (typeof Plotly === "undefined") {
        plotArea.innerHTML = `<p class="text-muted">Plotly is not available.</p>`;
        return;
    }

    const dataset = chartDatasetInfo.preview || [];
    if (!dataset.length) {
        plotArea.innerHTML = `<p class="text-muted">No sample rows available yet.</p>`;
        return;
    }

    if (chartType === "histogram") {
        drawHistogramChart(dataset, xColumn);
        return;
    }

    if (chartType === "scatter") {
        drawScatterChart(dataset, xColumn, yColumn);
        return;
    }

    if (chartType === "pie") {
        drawPieChart(dataset, xColumn);
        return;
    }

    drawBarChart(dataset, xColumn, yColumn, chartType === "barplot");
}

function drawBarChart(dataset, xColumn, yColumn, isBarPlot = false) {
    const xValues = dataset.map(row => row[xColumn]);
    const yValues = dataset.map(row => Number(row[yColumn] ?? 0));

    const grouped = {};
    xValues.forEach((value, index) => {
        const key = value ?? "Unknown";
        grouped[key] = (grouped[key] || 0) + yValues[index];
    });

    const trace = {
        x: Object.keys(grouped),
        y: Object.values(grouped),
        type: isBarPlot ? "bar" : "bar",
        name: `${yColumn} by ${xColumn}`,
        marker: { color: "#6366f1" }
    };

    const layout = {
        title: `${isBarPlot ? "Bar Plot" : "Bar Chart"} of ${yColumn} by ${xColumn}`,
        xaxis: { title: xColumn },
        yaxis: { title: yColumn },
        margin: { t: 60, r: 20, b: 40, l: 40 },
        autosize: true,
        height: 420
    };

    Plotly.newPlot("chartPlotArea", [trace], layout, { responsive: true, displayModeBar: false });
}

function drawHistogramChart(dataset, column) {
    const values = dataset.map(row => Number(row[column] ?? 0)).filter(value => !Number.isNaN(value));

    const trace = {
        x: values,
        type: "histogram",
        marker: { color: "#06b6d4" }
    };

    const layout = {
        title: `Histogram for ${column}`,
        xaxis: { title: column },
        yaxis: { title: "Frequency" },
        margin: { t: 60, r: 20, b: 40, l: 40 },
        autosize: true,
        height: 420
    };

    Plotly.newPlot("chartPlotArea", [trace], layout, { responsive: true, displayModeBar: false });
}

function drawScatterChart(dataset, xColumn, yColumn) {
    const xValues = dataset.map(row => Number(row[xColumn] ?? 0)).filter(value => !Number.isNaN(value));
    const yValues = dataset.map(row => Number(row[yColumn] ?? 0)).filter(value => !Number.isNaN(value));

    const trace = {
        x: xValues,
        y: yValues,
        mode: "markers",
        type: "scatter",
        name: `${yColumn} vs ${xColumn}`,
        marker: { color: "#8b5cf6" }
    };

    const layout = {
        title: `Scatter Plot for ${yColumn} vs ${xColumn}`,
        xaxis: { title: xColumn },
        yaxis: { title: yColumn },
        margin: { t: 60, r: 20, b: 40, l: 40 },
        autosize: true,
        height: 420
    };

    Plotly.newPlot("chartPlotArea", [trace], layout, { responsive: true, displayModeBar: false });
}

function drawPieChart(dataset, column) {
    const counts = {};
    dataset.forEach(row => {
        const key = row[column] ?? "Unknown";
        counts[key] = (counts[key] || 0) + 1;
    });

    const trace = {
        labels: Object.keys(counts),
        values: Object.values(counts),
        type: "pie",
        hole: 0.4
    };

    const layout = {
        title: `Pie Chart for ${column}`,
        margin: { t: 60, r: 20, b: 40, l: 20 },
        autosize: true,
        height: 420
    };

    Plotly.newPlot("chartPlotArea", [trace], layout, { responsive: true, displayModeBar: false });
}
