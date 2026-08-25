/*
===========================================
Machine Learning Dashboard
Main JavaScript Controller
===========================================
*/

document.addEventListener("DOMContentLoaded", () => {

    console.log("ML Dashboard Started");

    initializeSidebar();

    initializeDashboard();

    renderRegressionModule();
    renderClassificationModule();
    renderClusteringModule();
    renderChartsModule();

    initializeTheme();

});


/* ==========================================
            SIDEBAR
========================================== */

function initializeSidebar() {

    const sidebar = document.getElementById("sidebarMenu");

    sidebar.innerHTML = `
        <nav class="side-nav">
            <span class="nav-label">Studio</span>
            <a href="#dashboard" class="active">
                <i class="fas fa-grip"></i>
                Overview
            </a>
            <a href="#uploadSection">
                <i class="fas fa-cloud-arrow-up"></i>
                Upload
            </a>
            <span class="nav-label">Workspace</span>
            <a href="#algorithmSection">
                <i class="fas fa-microchip"></i>
                Algorithms
            </a>
            <a href="#chartSection">
                <i class="fas fa-chart-area"></i>
                Charts
            </a>
            <a href="#resultSection">
                <i class="fas fa-flask"></i>
                Results
            </a>
        </nav>
    `;

    sidebar.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            sidebar.querySelectorAll("a").forEach(item => item.classList.remove("active"));
            link.classList.add("active");
            document.getElementById("appSidebar")?.classList.remove("open");
        });
    });

    const toggle = document.getElementById("sidebarToggle");
    if (toggle) {
        toggle.addEventListener("click", () => {
            document.getElementById("appSidebar")?.classList.toggle("open");
        });
    }

}


/* ==========================================
            DASHBOARD
========================================== */

function initializeDashboard() {

    const dashboard = document.getElementById("dashboard");

    dashboard.innerHTML = `
        <section class="hero-card">
            <div>
                <div class="hero-kicker">
                    <i class="fas fa-wand-magic-sparkles"></i>
                    CSV in, models out
                </div>
                <h2>A studio for regression, classification, and clustering</h2>
                <p>Upload a dataset, clean it automatically, train 9 algorithms, and inspect metrics with interactive charts.</p>
                <div class="hero-steps">
                    <span>1. Upload CSV</span>
                    <span>2. Auto-preprocess</span>
                    <span>3. Train models</span>
                    <span>4. Visualize</span>
                </div>
            </div>
            <div class="hero-visual">
                <div class="mini-bars" aria-hidden="true">
                    <span></span><span></span><span></span><span></span><span></span>
                </div>
                <div class="empty-state">
                    <p>No dataset loaded yet. Start by dropping a CSV below.</p>
                </div>
            </div>
        </section>

        <div class="stat-grid">
            <div class="dashboard-card">
                <div class="stat-icon indigo"><i class="fas fa-table"></i></div>
                <h6>Rows</h6>
                <h2 id="rowsCard">0</h2>
            </div>
            <div class="dashboard-card">
                <div class="stat-icon cyan"><i class="fas fa-columns"></i></div>
                <h6>Columns</h6>
                <h2 id="columnsCard">0</h2>
            </div>
            <div class="dashboard-card">
                <div class="stat-icon rose"><i class="fas fa-triangle-exclamation"></i></div>
                <h6>Missing Values</h6>
                <h2 id="missingCard">0</h2>
            </div>
            <div class="dashboard-card">
                <div class="stat-icon violet"><i class="fas fa-microchip"></i></div>
                <h6>Algorithms</h6>
                    <h2>9</h2>
            </div>
        </div>

        <div class="row g-4 mt-1">
            <div class="col-lg-6">
                <div class="card border-0">
                    <div class="card-body">
                        <div class="section-title">
                            <i class="fas fa-circle-info"></i>
                            <h4 class="mb-0">Dataset information</h4>
                        </div>
                        <div id="datasetInformation">Upload a CSV file to view dataset details.</div>
                    </div>
                </div>
            </div>
            <div class="col-lg-6">
                <div class="card border-0">
                    <div class="card-body">
                        <div class="section-title">
                            <i class="fas fa-layer-group"></i>
                            <h4 class="mb-0">Column summary</h4>
                        </div>
                        <div id="columnSummary">Waiting for dataset...</div>
                    </div>
                </div>
            </div>
        </div>
    `;

    const algorithmSection = document.getElementById("algorithmSection");
    if (algorithmSection) {
        algorithmSection.innerHTML = `
            <div class="card border-0">
                <div class="card-body">
                    <div class="section-title">
                        <i class="fas fa-microchip"></i>
                        <div>
                            <h3 class="mb-0">Algorithms</h3>
                            <p class="text-muted mb-0">Pick a family, then train a model on your dataset.</p>
                        </div>
                    </div>
                    <ul class="nav nav-pills mb-4" id="algorithmCategoryTabs">
                        <li class="nav-item">
                            <button class="nav-link active" type="button" onclick="switchAlgorithmCategory('regression')">
                                <i class="fas fa-chart-line me-1"></i> Regression
                            </button>
                        </li>
                        <li class="nav-item">
                            <button class="nav-link" type="button" onclick="switchAlgorithmCategory('classification')">
                                <i class="fas fa-shield-halved me-1"></i> Classification
                            </button>
                        </li>
                        <li class="nav-item">
                            <button class="nav-link" type="button" onclick="switchAlgorithmCategory('clustering')">
                                <i class="fas fa-circle-nodes me-1"></i> Clustering
                            </button>
                        </li>
                    </ul>
                    <div class="mb-4">
                        <button class="btn btn-outline-primary" type="button" onclick="compareCurrentFamily()">
                            <i class="fas fa-scale-balanced"></i>
                            Compare all models
                        </button>
                    </div>
                    <div id="compareResult"></div>
                    <div id="regressionSection"></div>
                    <div id="classificationSection" class="d-none"></div>
                    <div id="clusteringSection" class="d-none"></div>
                </div>
            </div>
        `;
    }

    const resultSection = document.getElementById("resultSection");
    if (resultSection && !resultSection.innerHTML.trim()) {
        resultSection.innerHTML = `
            <div class="card border-0">
                <div class="card-body empty-state">
                    <i class="fas fa-flask"></i>
                    <h4>Results appear here after training</h4>
                    <p class="mb-0">Run any algorithm to see scores, predictions, and downloads.</p>
                </div>
            </div>
        `;
    }

}


/* ==========================================
            DARK MODE
========================================== */

function switchAlgorithmCategory(category) {
    document.querySelectorAll("#algorithmCategoryTabs .nav-link").forEach(btn => {
        btn.classList.remove("active");
    });

    const targetButton = Array.from(document.querySelectorAll("#algorithmCategoryTabs .nav-link"))
        .find(btn => btn.textContent.toLowerCase().includes(category));
    if (targetButton) targetButton.classList.add("active");

    const regressionSection = document.getElementById("regressionSection");
    const classificationSection = document.getElementById("classificationSection");
    const clusteringSection = document.getElementById("clusteringSection");

    if (regressionSection) regressionSection.classList.toggle("d-none", category !== "regression");
    if (classificationSection) classificationSection.classList.toggle("d-none", category !== "classification");
    if (clusteringSection) clusteringSection.classList.toggle("d-none", category !== "clustering");
}

function compareCurrentFamily() {
    const classificationVisible = !document.getElementById("classificationSection")?.classList.contains("d-none");
    const task = classificationVisible ? "classification" : "regression";
    const clusteringVisible = !document.getElementById("clusteringSection")?.classList.contains("d-none");
    if (clusteringVisible) {
        showToast("Compare is available for Regression and Classification.", "warning");
        return;
    }

    const target = classificationVisible
        ? document.getElementById("classificationTarget")?.value
        : document.getElementById("targetColumn")?.value;
    const features = classificationVisible
        ? (typeof getSelectedClassificationFeatures === "function" ? getSelectedClassificationFeatures() : [])
        : (typeof getSelectedRegressionFeatures === "function" ? getSelectedRegressionFeatures("featureColumns") : []);

    if (!target) {
        showToast("Please upload a dataset and choose a target column.", "warning");
        return;
    }

    showLoader();
    fetch("/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task, target, features, params: {} })
    })
        .then(response => response.json())
        .then(result => {
            hideLoader();
            if (result.error) {
                showToast(result.error, "danger");
                return;
            }
            displayCompareResult(result);
        })
        .catch(error => {
            hideLoader();
            console.error(error);
            showToast("Unable to compare models.", "danger");
        });
}

function displayCompareResult(result) {
    const container = document.getElementById("compareResult");
    if (!container) return;
    const isClass = result.task === "classification";
    const headers = isClass
        ? ["Algorithm", "Accuracy", "Precision", "Recall", "F1", "ROC AUC"]
        : ["Algorithm", "R²", "MAE", "MSE", "RMSE"];
    const fmt = (value, pct) => {
        if (value === undefined || value === null) return "N/A";
        const num = Number(value);
        return pct ? (num * 100).toFixed(2) + "%" : num.toFixed(4);
    };
    const names = {
        logistic: "Logistic Regression",
        knn: "KNN",
        naive: "Naive Bayes",
        decision: "Decision Tree",
        random_forest: "Random Forest",
        svm: "SVM",
        linear: "Linear Regression",
        polynomial: "Polynomial Regression"
    };

    let html = `
        <div class="table-responsive mb-4">
            <table class="table table-bordered table-hover">
                <thead><tr>${headers.map(h => `<th>${h}</th>`).join("")}</tr></thead>
                <tbody>
    `;
    (result.models || []).forEach(row => {
        if (row.error) {
            html += `<tr><td>${names[row.algorithm] || row.algorithm}</td><td colspan="${headers.length - 1}">${row.error}</td></tr>`;
            return;
        }
        if (isClass) {
            html += `<tr>
                <td>${names[row.algorithm] || row.algorithm}</td>
                <td>${fmt(row.accuracy, true)}</td>
                <td>${fmt(row.precision, true)}</td>
                <td>${fmt(row.recall, true)}</td>
                <td>${fmt(row.f1, true)}</td>
                <td>${fmt(row.roc_auc, false)}</td>
            </tr>`;
        } else {
            html += `<tr>
                <td>${names[row.algorithm] || row.algorithm}</td>
                <td>${fmt(row.r2, false)}</td>
                <td>${fmt(row.mae, false)}</td>
                <td>${fmt(row.mse, false)}</td>
                <td>${fmt(row.rmse, false)}</td>
            </tr>`;
        }
    });
    html += `</tbody></table></div>`;
    container.innerHTML = html;
    if (typeof publishResult === "function") publishResult(html);
}

function initializeTheme() {

    const button = document.getElementById("themeToggle");
    const body = document.body;
    if (!button) return;

    const apply = (dark) => {
        body.classList.toggle("dark-mode", dark);
        button.innerHTML = dark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    };

    apply(localStorage.getItem("ml-theme") === "dark");

    button.addEventListener("click", () => {
        const dark = !body.classList.contains("dark-mode");
        apply(dark);
        localStorage.setItem("ml-theme", dark ? "dark" : "light");
    });

}


/* ==========================================
            LOADER
========================================== */

function showLoader() {

    const loader = document.getElementById("loader");
    if (loader) {
        loader.classList.remove("d-none");
    }

}

function hideLoader() {

    const loader = document.getElementById("loader");
    if (loader) {
        loader.classList.add("d-none");
    }

}

/* ==========================================
            TOAST
========================================== */

function showToast(message, type = "success") {

    const oldToast = document.getElementById("mlToast");
    if (oldToast) {
        oldToast.remove();
    }

    const toast = document.createElement("div");
    toast.id = "mlToast";
    toast.className = `toast show position-fixed text-bg-${type}`;
    toast.style.top = "20px";
    toast.style.right = "20px";
    toast.style.zIndex = "99999";
    toast.style.minWidth = "280px";

    toast.innerHTML = `
        <div class="toast-header">
            <strong class="me-auto">ML Dashboard</strong>
            <button class="btn-close" onclick="this.parentElement.parentElement.remove()"></button>
        </div>
        <div class="toast-body">
            ${message}
        </div>
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
        if (toast) {
            toast.remove();
        }
    }, 3000);
}

function showMessage(message, success = true) {
    showToast(message, success ? "success" : "danger");
}


/* ==========================================
            CARD UPDATE
========================================== */

function publishResult(html) {
    const resultSection = document.getElementById("resultSection");
    if (!resultSection) return;
    resultSection.innerHTML = html;
}

function updateDashboardCards(data) {

    if (!data) return;

    const rowsCard = document.getElementById("rowsCard");
    const columnsCard = document.getElementById("columnsCard");
    const missingCard = document.getElementById("missingCard");

    if (rowsCard) rowsCard.textContent = data.rows || 0;
    if (columnsCard) columnsCard.textContent = Array.isArray(data.columns) ? data.columns.length : (data.columns || 0);
    if (missingCard) missingCard.textContent = data.missing_values || 0;

}


/* ==========================================
        GLOBAL VARIABLES
========================================== */

let uploadedDataset = null;
let mlDatasetInfo = {
    all_columns: [],
    numeric_columns: [],
    categorical_columns: [],
    unique_counts: {},
    preview: []
};

function setDatasetInfo(info) {
    if (!info || info.error) return;
    mlDatasetInfo = info;
    uploadedDataset = info;
    if (typeof populateClassificationColumns === "function") populateClassificationColumns(info);
    if (typeof populateRegressionColumns === "function") populateRegressionColumns(false, info);
    if (typeof populateClusteringColumns === "function") populateClusteringColumns(info);
    if (typeof updateChartDataset === "function") updateChartDataset(info);
}

function fillFeatureCheckboxes(container, columns, excludeValue) {
    if (!container) return;
    const selected = new Set(
        Array.from(container.querySelectorAll("input:checked")).map(input => input.value)
    );
    const hadSelection = selected.size > 0;
    const items = (columns || []).filter(col => col && col !== excludeValue);

    container.innerHTML = items.map(col => `
        <div class="form-check">
            <input class="form-check-input" type="checkbox" value="${col}" ${!hadSelection || selected.has(col) ? "checked" : ""}>
            <label class="form-check-label">${col}</label>
        </div>
    `).join("") || `<p class="text-muted mb-0">Upload a CSV to load feature columns.</p>`;
}

/* ==========================================
        API URLS
========================================== */

const API = {

    upload: "/upload",

    analyze: "/analyze",

    datasetInfo: "/dataset-info"

};


/* ==========================================
            END
========================================== */

console.log("app.js Loaded Successfully");