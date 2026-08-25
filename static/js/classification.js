let classificationColumns = [];
let currentClassificationAlgo = "logistic";

const CLASSIFICATION_TITLES = {
    logistic: "Logistic Regression",
    knn: "K-Nearest Neighbors",
    naive: "Naive Bayes",
    decision: "Decision Tree",
    random_forest: "Random Forest",
    svm: "Support Vector Machine"
};

function renderClassificationModule() {
    const container = document.getElementById("classificationSection");
    if (!container) return;

    container.innerHTML = `
    <div>
        <ul class="nav nav-tabs flex-wrap" id="classificationTabs">
            <li class="nav-item"><button class="nav-link active" data-algo="logistic" onclick="switchClassificationTab('logistic')">Logistic Regression</button></li>
            <li class="nav-item"><button class="nav-link" data-algo="knn" onclick="switchClassificationTab('knn')">KNN</button></li>
            <li class="nav-item"><button class="nav-link" data-algo="naive" onclick="switchClassificationTab('naive')">Naive Bayes</button></li>
            <li class="nav-item"><button class="nav-link" data-algo="decision" onclick="switchClassificationTab('decision')">Decision Tree</button></li>
            <li class="nav-item"><button class="nav-link" data-algo="random_forest" onclick="switchClassificationTab('random_forest')">Random Forest</button></li>
            <li class="nav-item"><button class="nav-link" data-algo="svm" onclick="switchClassificationTab('svm')">SVM</button></li>
        </ul>
        <div class="mt-4" id="classificationContent">
            <div class="row g-3">
                <div class="col-md-4">
                    <label class="form-label">Target Column</label>
                    <select id="classificationTarget" class="form-select"></select>
                </div>
                <div class="col-md-3 d-none" id="classificationExtraCol">
                    <label class="form-label">K Value</label>
                    <input id="knnK" type="number" min="1" value="3" class="form-control" />
                </div>
                <div class="col-md-8" id="classificationFeatureCol">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <label class="form-label mb-0">Feature Columns</label>
                        <div>
                            <button type="button" class="btn btn-outline-primary btn-sm" onclick="toggleClassificationFeatures(true)">Select all</button>
                            <button type="button" class="btn btn-outline-primary btn-sm" onclick="toggleClassificationFeatures(false)">Clear</button>
                        </div>
                    </div>
                    <div id="classificationFeatures" class="border rounded p-3" style="height:180px;overflow:auto;"></div>
                </div>
            </div>
            <div class="mt-4">
                <button class="btn btn-primary" id="classificationTrainBtn" onclick="runClassification('logistic')">
                    <i class="fas fa-play"></i>
                    Train Logistic Regression
                </button>
            </div>
            <div id="classificationResult" class="mt-4"></div>
        </div>
    </div>
    `;

    const targetSelect = document.getElementById("classificationTarget");
    if (targetSelect) {
        targetSelect.addEventListener("change", () => populateClassificationColumns(mlDatasetInfo));
    }

    populateClassificationColumns(mlDatasetInfo);
}

function switchClassificationTab(type) {
    currentClassificationAlgo = type;
    document.querySelectorAll("#classificationTabs .nav-link").forEach(btn => {
        btn.classList.toggle("active", btn.getAttribute("data-algo") === type);
    });

    const extraCol = document.getElementById("classificationExtraCol");
    const featureCol = document.getElementById("classificationFeatureCol");
    const trainBtn = document.getElementById("classificationTrainBtn");
    const title = CLASSIFICATION_TITLES[type] || type;

    if (extraCol) extraCol.classList.toggle("d-none", type !== "knn");
    if (featureCol) featureCol.className = type === "knn" ? "col-md-5" : "col-md-8";
    if (trainBtn) {
        trainBtn.setAttribute("onclick", `runClassification('${type}')`);
        trainBtn.innerHTML = `<i class="fas fa-play"></i> Train ${title}`;
    }

    populateClassificationColumns(mlDatasetInfo);
}

function populateClassificationColumns(info) {
    info = info || mlDatasetInfo;
    const apply = (dataset) => {
        if (!dataset || !Array.isArray(dataset.all_columns)) return;
        classificationColumns = dataset.all_columns;
        const targetSelect = document.getElementById("classificationTarget");
        const featureBox = document.getElementById("classificationFeatures");
        if (!targetSelect || !featureBox) return;

        const uniqueCounts = dataset.unique_counts || {};
        const categorical = Array.isArray(dataset.categorical_columns) ? dataset.categorical_columns : [];
        const targetOptions = classificationColumns.filter(col => {
            const uniqueCount = uniqueCounts[col] ?? 0;
            return categorical.includes(col) || (uniqueCount >= 2 && uniqueCount <= 20);
        });
        const options = targetOptions.length ? targetOptions : classificationColumns;
        const previousTarget = targetSelect.value;
        targetSelect.innerHTML = options.map(col => `<option value="${col}">${col}</option>`).join("");
        if (previousTarget && options.includes(previousTarget)) {
            targetSelect.value = previousTarget;
        }

        fillFeatureCheckboxes(featureBox, classificationColumns, targetSelect.value);
    };

    if (info && Array.isArray(info.all_columns) && info.all_columns.length) {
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

function toggleClassificationFeatures(checked) {
    document.querySelectorAll("#classificationFeatures input[type='checkbox']").forEach(input => {
        input.checked = checked;
    });
}

function getSelectedClassificationFeatures() {
    const checked = document.querySelectorAll("#classificationFeatures input:checked");
    const selected = Array.from(checked).map(item => item.value);
    if (selected.length) return selected;
    const target = document.getElementById("classificationTarget")?.value;
    return (classificationColumns || []).filter(col => col !== target);
}

function runClassification(algorithm) {
    algorithm = algorithm || currentClassificationAlgo;
    const targetEl = document.getElementById("classificationTarget");
    const target = targetEl ? targetEl.value : "";
    const features = getSelectedClassificationFeatures();
    const params = {};

    if (!target) {
        showToast("Please select a target column.", "warning");
        return;
    }
    if (features.length === 0) {
        showToast("Please upload a dataset first.", "warning");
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

function metricValue(report, key) {
    if (!report || typeof report !== "object") return 0;
    if (report[key] !== undefined) return Number(report[key]);
    if (key === "f1" && report["f1-score"] !== undefined) return Number(report["f1-score"]);
    if (key === "f1-score" && report.f1 !== undefined) return Number(report.f1);
    return 0;
}

function displayClassificationResult(result, algorithm) {
    const container = document.getElementById("classificationResult");
    if (!container) return;

    const title = CLASSIFICATION_TITLES[algorithm] || algorithm;
    const pct = (value) => value !== undefined && value !== null ? (Number(value) * 100).toFixed(2) + "%" : "N/A";

    let html = `
    <div class="card border-0">
        <div class="card-body">
            <h4 class="mb-4">${title} Result</h4>
            <div class="stat-grid">
                <div class="result-card"><h3>${pct(result.accuracy)}</h3><p>Accuracy</p></div>
                <div class="result-card"><h3>${pct(result.precision)}</h3><p>Precision</p></div>
                <div class="result-card"><h3>${pct(result.recall)}</h3><p>Recall</p></div>
                <div class="result-card"><h3>${pct(result.f1)}</h3><p>F1 Score</p></div>
                ${result.roc_auc !== undefined && result.roc_auc !== null ? `<div class="result-card"><h3>${Number(result.roc_auc).toFixed(4)}</h3><p>ROC AUC</p></div>` : ""}
            </div>
            <div class="mt-3 mb-3">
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
    if (typeof publishResult === "function") publishResult(html);

    const metrics = document.getElementById("classificationMetrics");
    if (!metrics) return;
    let details = "";

    if (result.confusion_matrix && result.classes) {
        details += `<h5 class="mt-3">Confusion Matrix</h5><div class="table-responsive"><table class="table table-bordered"><thead><tr><th></th>${result.classes.map(cls => `<th>${cls}</th>`).join("")}</tr></thead><tbody>`;
        result.confusion_matrix.forEach((row, index) => {
            details += `<tr><th>${result.classes[index]}</th>${row.map(value => `<td>${value}</td>`).join("")}</tr>`;
        });
        details += `</tbody></table></div>`;
    }

    if (result.classification_report) {
        details += `<h5>Classification Report</h5><div class="table-responsive"><table class="table table-bordered"><thead><tr><th>Label</th><th>Precision</th><th>Recall</th><th>F1-score</th><th>Support</th></tr></thead><tbody>`;
        Object.entries(result.classification_report).forEach(([label, report]) => {
            if (typeof report === "object" && report && report.precision !== undefined) {
                details += `<tr>
                    <td>${label}</td>
                    <td>${metricValue(report, "precision").toFixed(4)}</td>
                    <td>${metricValue(report, "recall").toFixed(4)}</td>
                    <td>${metricValue(report, "f1-score").toFixed(4)}</td>
                    <td>${report.support}</td>
                </tr>`;
            }
        });
        details += `</tbody></table></div>`;
    }

    if (result.feature_importances) {
        details += `<h5>Feature Importances</h5><ul class="list-group mb-3">`;
        Object.entries(result.feature_importances).forEach(([name, value]) => {
            details += `<li class="list-group-item d-flex justify-content-between"><span>${name}</span><strong>${Number(value).toFixed(4)}</strong></li>`;
        });
        details += `</ul>`;
    }

    if (result.actual && result.predicted) {
        const limit = Math.min(result.actual.length, 20);
        details += `<h5>Predictions</h5><div class="table-responsive"><table class="table table-bordered table-hover"><thead><tr><th>Actual</th><th>Predicted</th></tr></thead><tbody>`;
        for (let i = 0; i < limit; i++) {
            details += `<tr><td>${result.actual[i]}</td><td>${result.predicted[i]}</td></tr>`;
        }
        details += `</tbody></table></div>`;
    }

    if (result.roc_fpr && result.roc_tpr) {
        details += `<h5>ROC Curve</h5><div id="rocChart" class="chart-plot-area" style="min-height:360px;height:360px;"></div>`;
    }

    metrics.innerHTML = details || `<p>No additional metrics available.</p>`;

    if (result.roc_fpr && result.roc_tpr && typeof Plotly !== "undefined") {
        Plotly.newPlot("rocChart", [{
            x: result.roc_fpr,
            y: result.roc_tpr,
            mode: "lines",
            name: "ROC",
            line: { color: "#6366f1", width: 3 }
        }, {
            x: [0, 1],
            y: [0, 1],
            mode: "lines",
            name: "Random",
            line: { dash: "dash", color: "#94a3b8" }
        }], {
            title: "ROC Curve",
            xaxis: { title: "False Positive Rate" },
            yaxis: { title: "True Positive Rate" },
            height: 340,
            margin: { t: 50, r: 20, b: 40, l: 50 }
        }, { responsive: true, displayModeBar: false });
    }
}

function populateTargetDropdown(columns) {
    const info = Object.assign({}, mlDatasetInfo, { all_columns: columns || [] });
    populateClassificationColumns(info);
}

function populateFeatureSelector(columns) {
    const featureBox = document.getElementById("classificationFeatures");
    const target = document.getElementById("classificationTarget")?.value;
    fillFeatureCheckboxes(featureBox, columns || classificationColumns, target);
}
