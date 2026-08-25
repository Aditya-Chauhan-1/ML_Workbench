/* ==========================================
   clustering.js
   ML Dashboard
========================================== */

let clusteringColumns = [];

function renderClusteringModule() {
    const container = document.getElementById("clusteringSection");
    if (!container) return;

    container.innerHTML = `
    <div class="card shadow border-0 rounded-4 mt-4">
        <div class="card-body">
            <h3 class="mb-4">
                <i class="fas fa-project-diagram text-primary"></i>
                Clustering Algorithms
            </h3>
            <ul class="nav nav-tabs" id="clusteringTabs">
                <li class="nav-item">
                    <button class="nav-link active" onclick="switchClusteringTab('kmeans')">
                        K-Means
                    </button>
                </li>
            </ul>
            <div class="mt-4" id="clusteringContent"></div>
        </div>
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

function populateClusteringColumns() {
    fetch("/dataset-info")
        .then(response => response.json())
        .then(info => {
            if (info.error || !Array.isArray(info.numeric_columns)) {
                if (info.error) showToast(info.error, "warning");
                return;
            }

            clusteringColumns = info.numeric_columns;
            const featureBox = document.getElementById("clusteringFeatures");
            if (!featureBox) return;

            featureBox.innerHTML = clusteringColumns.map(col => `
                <div class="form-check">
                    <input class="form-check-input" type="checkbox" value="${col}">
                    <label class="form-check-label">${col}</label>
                </div>
            `).join("");
        })
        .catch(error => {
            console.error(error);
        });
}

function getSelectedClusteringFeatures() {
    const checked = document.querySelectorAll("#clusteringFeatures input:checked");
    return Array.from(checked).map(item => item.value);
}

function runClustering(algorithm) {
    const features = getSelectedClusteringFeatures();
    const params = {};

    if (features.length === 0) {
        showToast("Please select at least one feature.", "warning");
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

    container.innerHTML = `
    <div class="card shadow border-0 rounded-4">
        <div class="card-body">
            <h4 class="mb-4">K-Means Result</h4>
            <div class="row">
                <div class="col-md-4">
                    <div class="result-card">
                        <h3>${result.silhouette_score ? Number(result.silhouette_score).toFixed(4) : "N/A"}</h3>
                        <p>Silhouette Score</p>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="result-card">
                        <h3>${result.inertia ? Number(result.inertia).toFixed(4) : "N/A"}</h3>
                        <p>Inertia</p>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="result-card">
                        <h3>${result.clusters}</h3>
                        <p>Clusters</p>
                    </div>
                </div>
            </div>
            <hr>
            <div class="mt-3 mb-3">
                <a href="/download-refined" class="btn btn-outline-primary btn-sm" download>
                    <i class="fas fa-download"></i>
                    Download Refined Data
                </a>
            </div>
            <div id="kmeansDetails"></div>
        </div>
    </div>
    `;

    const details = document.getElementById("kmeansDetails");
    if (!details) return;

    details.innerHTML = `
        <h5>Cluster Centers</h5>
        <pre>${JSON.stringify(result.centers, null, 2)}</pre>
        <h5>Labels</h5>
        <p>${result.labels.slice(0, 50).join(", ")} ${result.labels.length > 50 ? '...': ''}</p>
    `;
}
