/* ==========================================
   classification.js
   ML Dashboard
========================================== */

let classificationColumns = [];

function renderClassificationModule() {
    const container = document.getElementById("classificationSection");
    if (!container) return;

    container.innerHTML = `
    <div class="card shadow border-0 rounded-4 mt-4">
        <div class="card-body">
            <h3 class="mb-4">
                <i class="fas fa-shield-alt text-primary"></i>
                Classification Algorithms
            </h3>
            <ul class="nav nav-tabs" id="classificationTabs">
                <li class="nav-item">
                    <button class="nav-link active" onclick="switchClassificationTab('logistic')">
                        Logistic Regression
                    </button>
                </li>
                <li class="nav-item">
                    <button class="nav-link" onclick="switchClassificationTab('knn')">
                        KNN
                    </button>
                </li>
                <li class="nav-item">
                    <button class="nav-link" onclick="switchClassificationTab('naive')">
                        Naive Bayes
                    </button>
                </li>
                <li class="nav-item">
                    <button class="nav-link" onclick="switchClassificationTab('decision')">
                        Decision Tree
                    </button>
                </li>
            </ul>
            <div class="mt-4" id="classificationContent"></div>
        </div>
    </div>
    `;

    renderLogisticClassification();
}

function switchClassificationTab(type) {
    document.querySelectorAll("#classificationTabs .nav-link").forEach(btn => btn.classList.remove("active"));

    const tabs = {
        logistic: 0,
        knn: 1,
        naive: 2,
        decision: 3
    };

    const index = tabs[type] || 0;
    const tabButtons = document.querySelectorAll("#classificationTabs .nav-link");
    if (tabButtons[index]) tabButtons[index].classList.add("active");

    if (type === "logistic") renderLogisticClassification();
    else if (type === "knn") renderKnnClassification();
    else if (type === "naive") renderNaiveClassification();
    else if (type === "decision") renderDecisionClassification();
}

function renderLogisticClassification() {
    document.getElementById("classificationContent").innerHTML = `
    <div class="row">
        <div class="col-md-4">
            <label class="form-label">Target Column</label>
            <select id="classificationTarget" class="form-select"></select>
        </div>
        <div class="col-md-8">
            <label class="form-label">Feature Columns</label>
            <div id="classificationFeatures" class="border rounded p-3" style="height:180px;overflow:auto;"></div>
        </div>
    </div>
    <div class="mt-4">
        <button class="btn btn-primary" onclick="runClassification('logistic')">
            <i class="fas fa-play"></i>
            Train Logistic Regression
        </button>
    </div>
    <div id="classificationResult" class="mt-4"></div>
    `;

    populateClassificationColumns();
}

function renderKnnClassification() {
    document.getElementById("classificationContent").innerHTML = `
    <div class="row">
        <div class="col-md-3">
            <label class="form-label">Target Column</label>
            <select id="classificationTarget" class="form-select"></select>
        </div>
        <div class="col-md-3">
            <label class="form-label">K Value</label>
            <input id="knnK" type="number" min="1" value="3" class="form-control" />
        </div>
        <div class="col-md-6">
            <label class="form-label">Feature Columns</label>
            <div id="classificationFeatures" class="border rounded p-3" style="height:180px;overflow:auto;"></div>
        </div>
    </div>
    <div class="mt-4">
        <button class="btn btn-primary" onclick="runClassification('knn')">
            <i class="fas fa-play"></i>
            Train KNN
        </button>
    </div>
    <div id="classificationResult" class="mt-4"></div>
    `;

    populateClassificationColumns();
}

function renderNaiveClassification() {
    document.getElementById("classificationContent").innerHTML = `
    <div class="row">
        <div class="col-md-4">
            <label class="form-label">Target Column</label>
            <select id="classificationTarget" class="form-select"></select>
        </div>
        <div class="col-md-8">
            <label class="form-label">Feature Columns</label>
            <div id="classificationFeatures" class="border rounded p-3" style="height:180px;overflow:auto;"></div>
        </div>
    </div>
    <div class="mt-4">
        <button class="btn btn-primary" onclick="runClassification('naive')">
            <i class="fas fa-play"></i>
            Train Naive Bayes
        </button>
    </div>
    <div id="classificationResult" class="mt-4"></div>
    `;

    populateClassificationColumns();
}

function renderDecisionClassification() {
    document.getElementById("classificationContent").innerHTML = `
    <div class="row">
        <div class="col-md-4">
            <label class="form-label">Target Column</label>
            <select id="classificationTarget" class="form-select"></select>
        </div>
        <div class="col-md-8">
            <label class="form-label">Feature Columns</label>
            <div id="classificationFeatures" class="border rounded p-3" style="height:180px;overflow:auto;"></div>
        </div>
    </div>
    <div class="mt-4">
        <button class="btn btn-primary" onclick="runClassification('decision')">
            <i class="fas fa-play"></i>
            Train Decision Tree
        </button>
    </div>
    <div id="classificationResult" class="mt-4"></div>
    `;

    populateClassificationColumns();
}

function populateClassificationColumns() {
    fetch("/dataset-info")
        .then(response => response.json())
        .then(info => {
            if (info.error || !Array.isArray(info.all_columns) || !Array.isArray(info.numeric_columns)) {
                if (info.error) showToast(info.error, "warning");
                return;
            }

            classificationColumns = info.all_columns;
            const targetSelect = document.getElementById("classificationTarget");
            const featureBox = document.getElementById("classificationFeatures");
            if (!targetSelect || !featureBox) return;

            const targetOptions = Array.isArray(info.categorical_columns) && info.categorical_columns.length
                ? info.categorical_columns
                : info.all_columns.filter(col => {
                    const uniqueCount = info.unique_counts?.[col] ?? 0;
                    return uniqueCount > 0 && uniqueCount <= 12;
                });

            targetSelect.innerHTML = "";
            targetOptions.forEach(col => {
                targetSelect.innerHTML += `<option value="${col}">${col}</option>`;
            });

            if (!targetOptions.length) {
                showToast("No suitable classification target was found. Please choose a class label column.", "warning");
            }

            featureBox.innerHTML = "";
            info.numeric_columns.forEach(col => {
                featureBox.innerHTML += `
                <div class="form-check">
                    <input class="form-check-input" type="checkbox" value="${col}">
                    <label class="form-check-label">${col}</label>
                </div>
                `;
            });
        })
        .catch(error => {
            console.error(error);
        });
}

function getSelectedClassificationFeatures() {
    const checked = document.querySelectorAll("#classificationFeatures input:checked");
    return Array.from(checked).map(item => item.value);
}

function runClassification(algorithm) {
    const targetEl = document.getElementById("classificationTarget");
    const target = targetEl ? targetEl.value : "";
    const features = getSelectedClassificationFeatures();
    const params = {};

    if (!target) {
        showToast("Please select a target column.", "warning");
        return;
    }
    if (features.length === 0) {
        showToast("Please select at least one feature.", "warning");
        return;
    }

    if (algorithm === "knn") {
        const k = document.getElementById("knnK");
        params.k = k ? Number(k.value) : 3;
    }

    showLoader();
    fetch("/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ algorithm, target, features, params })
    })
        .then(response => response.json())
        .then(result => {
            hideLoader();
            if (result.error) {
                showToast(result.error, "danger");
                return;
            }
            displayClassificationResult(result, algorithm);
        })
        .catch(error => {
            hideLoader();
            console.error(error);
            showToast("Unable to run classification.", "danger");
        });
}

function displayClassificationResult(result, algorithm) {
    const container = document.getElementById("classificationResult");
    if (!container) return;

    let html = `
    <div class="card shadow border-0 rounded-4">
        <div class="card-body">
            <h4 class="mb-4">${algorithm.replace(/^[a-z]/, s => s.toUpperCase())} Result</h4>
            <div class="row">
                <div class="col-md-4">
                    <div class="result-card">
                        <h3>${result.accuracy !== undefined && result.accuracy !== null ? (Number(result.accuracy) * 100).toFixed(2) + "%" : "N/A"}</h3>
                        <p>Accuracy</p>
                    </div>
                </div>
            </div>
            <hr>
            <div class="mt-3">
                <a href="/download-refined" class="btn btn-outline-primary btn-sm" download>
                    <i class="fas fa-download"></i>
                    Download Refined Data
                </a>
            </div>
            <div id="classificationMetrics"></div>
        </div>
    </div>
    `;

    container.innerHTML = html;
    const metrics = document.getElementById("classificationMetrics");

    if (!metrics) return;
    let details = "";

    if (result.confusion_matrix) {
        details += `<h5>Confusion Matrix</h5><div class="table-responsive"><table class="table table-bordered"><thead><tr><th></th>${result.classes.map(cls => `<th>${cls}</th>`).join("")}</tr></thead><tbody>`;
        result.confusion_matrix.forEach((row, index) => {
            details += `<tr><th>${result.classes[index]}</th>${row.map(value => `<td>${value}</td>`).join("")}</tr>`;
        });
        details += `</tbody></table></div>`;
    }

    if (result.classification_report) {
        details += `<h5>Classification Report</h5><div class="table-responsive"><table class="table table-bordered"><thead><tr><th>Label</th><th>Precision</th><th>Recall</th><th>F1-score</th><th>Support</th></tr></thead><tbody>`;
        Object.entries(result.classification_report).forEach(([label, report]) => {
            if (typeof report === 'object' && report.precision !== undefined) {
                details += `<tr><td>${label}</td><td>${report.precision.toFixed(4)}</td><td>${report.recall.toFixed(4)}</td><td>${report.f1_score.toFixed(4)}</td><td>${report.support}</td></tr>`;
            }
        });
        details += `</tbody></table></div>`;
    }

    if (!details) {
        details = `<p>No additional metrics available.</p>`;
    }

    metrics.innerHTML = details;
}

function populateTargetDropdown(columns) {
    const targetSelect = document.getElementById("classificationTarget");
    if (!targetSelect) return;
    targetSelect.innerHTML = columns.map(col => `<option value="${col}">${col}</option>`).join("");
}

function populateFeatureSelector(columns) {
    const featureBox = document.getElementById("classificationFeatures");
    if (!featureBox) return;
    featureBox.innerHTML = columns.map(col => `
        <div class="form-check">
            <input class="form-check-input" type="checkbox" value="${col}">
            <label class="form-check-label">${col}</label>
        </div>
    `).join("");
}

