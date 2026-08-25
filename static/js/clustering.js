/* ==========================================
   clustering.js
   ML Dashboard
========================================== */

let clusteringColumns = [];

function renderClusteringModule() {
    const container = document.getElementById("clusteringSection");
    if (!container) return;

    container.innerHTML = `
    <div>
        <ul class="nav nav-tabs" id="clusteringTabs">
            <li class="nav-item">
                <button class="nav-link active" onclick="switchClusteringTab('kmeans')">
                    K-Means
                </button>
            </li>
        </ul>
        <div class="mt-4" id="clusteringContent"></div>
    </div>
    `;

    renderKmeansClustering();
}

function switchClusteringTab(type) {
    document.querySelectorAll("#clusteringTabs .nav-link").forEach(btn => btn.classList.remove("active"));
    const button = Array.from(document.querySelectorAll("#clusteringTabs .nav-link")).find(btn => btn.textContent.trim().toLowerCase().includes(type));
    if (button) button.classList.add("active");

    if (type === "kmeans") renderKmeansClustering();
}

function renderKmeansClustering() {
    document.getElementById("clusteringContent").innerHTML = `
    <div class="row">
        <div class="col-md-4">
            <label class="form-label">Number of Clusters</label>
            <input id="kmeansClusters" type="number" min="2" value="3" class="form-control" />
        </div>
        <div class="col-md-8">
            <label class="form-label">Feature Columns</label>
            <div id="clusteringFeatures" class="border rounded p-3" style="height:180px;overflow:auto;"></div>
        </div>
    </div>
    <div class="mt-4">
        <button class="btn btn-primary" onclick="runClustering('kmeans')">
            <i class="fas fa-play"></i>
            Run K-Means
        </button>
    </div>
    <div id="clusteringResult" class="mt-4"></div>
    `;

    populateClusteringColumns();
}

function populateClusteringColumns(info) {
    const apply = (dataset) => {
        if (!dataset) return;
        clusteringColumns = (dataset.numeric_columns && dataset.numeric_columns.length)
            ? dataset.numeric_columns
            : (dataset.all_columns || []);
        const featureBox = document.getElementById("clusteringFeatures");
        if (!featureBox) return;
        fillFeatureCheckboxes(featureBox, clusteringColumns);
    };

    info = info || mlDatasetInfo;
    if (info && (info.numeric_columns?.length || info.all_columns?.length)) {
        apply(info);
        return;
    }

    fetch("/dataset-info")
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                showToast(data.error, "warning");
                return;
            }
            mlDatasetInfo = data;
            apply(data);
        })
        .catch(error => console.error(error));
}

function getSelectedClusteringFeatures() {
    const checked = document.querySelectorAll("#clusteringFeatures input:checked");
    return Array.from(checked).map(item => item.value);
}

function runClustering(algorithm) {
    let features = getSelectedClusteringFeatures();
    const params = {};

    if (features.length === 0) {
        features = clusteringColumns.slice();
    }
    if (features.length === 0) {
        showToast("Please upload a dataset first.", "warning");
        return;
    }

    if (algorithm === "kmeans") {
        const nClustersEl = document.getElementById("kmeansClusters");
        params.n_clusters = nClustersEl ? Number(nClustersEl.value) : 3;
    }

    showLoader();
    fetch("/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ algorithm, target: null, features, params })
    })
        .then(response => response.json())
        .then(result => {
            hideLoader();
            if (result.error) {
                showToast(result.error, "danger");
                return;
            }
            displayClusteringResult(result);
        })
        .catch(error => {
            hideLoader();
            console.error(error);
            showToast("Unable to run clustering.", "danger");
        });
}

function displayClusteringResult(result) {
    const container = document.getElementById("clusteringResult");
    if (!container) return;

    const html = `
    <div class="card border-0">
        <div class="card-body">
            <h4 class="mb-4">K-Means Result</h4>
            <div class="stat-grid">
                <div class="result-card">
                    <h3>${result.silhouette_score !== undefined && result.silhouette_score !== null ? Number(result.silhouette_score).toFixed(4) : "N/A"}</h3>
                    <p>Silhouette Score</p>
                </div>
                <div class="result-card">
                    <h3>${result.inertia !== undefined && result.inertia !== null ? Number(result.inertia).toFixed(4) : "N/A"}</h3>
                    <p>Inertia</p>
                </div>
                <div class="result-card">
                    <h3>${result.clusters}</h3>
                    <p>Clusters</p>
                </div>
            </div>
            <div class="mt-3 mb-3">
                <a href="/download-refined" class="btn btn-outline-primary btn-sm" download>
                    <i class="fas fa-download"></i>
                    Download Refined Data
                </a>
            </div>
            <div id="kmeansChart" class="chart-plot-area mt-3"></div>
            <div id="kmeansDetails"></div>
        </div>
    </div>
    `;

    container.innerHTML = html;
    if (typeof publishResult === "function") publishResult(html);

    if (typeof Plotly !== "undefined" && result.plot_x && result.plot_x.length) {
        Plotly.newPlot("kmeansChart", [{
            x: result.plot_x,
            y: result.plot_y,
            mode: "markers",
            type: "scatter",
            marker: { color: result.labels, colorscale: "Viridis", size: 9 },
            text: result.labels.map(label => `Cluster ${label}`)
        }], {
            title: "Cluster scatter",
            xaxis: { title: "Feature 1" },
            yaxis: { title: "Feature 2" },
            height: 420,
            margin: { t: 50, r: 20, b: 40, l: 40 }
        }, { responsive: true, displayModeBar: false });
    }

    const details = document.getElementById("kmeansDetails");
    if (!details) return;

    details.innerHTML = `
        <h5 class="mt-3">Cluster Centers</h5>
        <pre>${JSON.stringify(result.centers, null, 2)}</pre>
        <h5>Labels</h5>
        <p>${result.labels.slice(0, 50).join(", ")} ${result.labels.length > 50 ? "...": ""}</p>
    `;
}
