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

        <h4 class="text-center mb-4">

            <i class="fas fa-brain"></i>

            ML Dashboard

        </h4>

        <a href="#dashboard">
            <i class="fas fa-home"></i>
            Dashboard
        </a>

        <a href="#uploadSection">
            <i class="fas fa-upload"></i>
            Upload Dataset
        </a>

        <a href="#algorithmSection">
            <i class="fas fa-robot"></i>
            Algorithms
        </a>

        <a href="#chartSection">
            <i class="fas fa-chart-line"></i>
            Charts
        </a>

        <a href="#resultSection">
            <i class="fas fa-square-poll-horizontal"></i>
            Results
        </a>

    `;

}


/* ==========================================
            DASHBOARD
========================================== */

function initializeDashboard() {

    const dashboard = document.getElementById("dashboard");

    dashboard.innerHTML = `

        <div class="row mt-4">

            <div class="col-md-3">

                <div class="dashboard-card">

                    <h6>Rows</h6>

                    <h2 id="rowsCard">0</h2>

                </div>

            </div>

            <div class="col-md-3">

                <div class="dashboard-card">

                    <h6>Columns</h6>

                    <h2 id="columnsCard">0</h2>

                </div>

            </div>

            <div class="col-md-3">

                <div class="dashboard-card">

                    <h6>Missing Values</h6>

                    <h2 id="missingCard">0</h2>

                </div>

            </div>

            <div class="col-md-3">

                <div class="dashboard-card">

                    <h6>Algorithms</h6>

                    <h2>7</h2>

                </div>

            </div>

        </div>

    `;

    const algorithmSection = document.getElementById("algorithmSection");
    if (algorithmSection) {
        algorithmSection.innerHTML = `
            <div class="card shadow border-0 rounded-4 mt-4">
                <div class="card-body">
                    <h3 class="mb-4">
                        <i class="fas fa-robot text-primary"></i>
                        Algorithms
                    </h3>
                    <ul class="nav nav-pills mb-4" id="algorithmCategoryTabs">
                        <li class="nav-item">
                            <button class="nav-link active" type="button" onclick="switchAlgorithmCategory('regression')">
                                Regression
                            </button>
                        </li>
                        <li class="nav-item">
                            <button class="nav-link" type="button" onclick="switchAlgorithmCategory('classification')">
                                Classification
                            </button>
                        </li>
                        <li class="nav-item">
                            <button class="nav-link" type="button" onclick="switchAlgorithmCategory('clustering')">
                                Clustering
                            </button>
                        </li>
                    </ul>
                    <div id="regressionSection"></div>
                    <div id="classificationSection" class="d-none"></div>
                    <div id="clusteringSection" class="d-none"></div>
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
        .find(btn => btn.textContent.trim().toLowerCase() === category);
    if (targetButton) targetButton.classList.add("active");

    const regressionSection = document.getElementById("regressionSection");
    const classificationSection = document.getElementById("classificationSection");
    const clusteringSection = document.getElementById("clusteringSection");

    if (regressionSection) regressionSection.classList.toggle("d-none", category !== "regression");
    if (classificationSection) classificationSection.classList.toggle("d-none", category !== "classification");
    if (clusteringSection) clusteringSection.classList.toggle("d-none", category !== "clustering");
}

function initializeTheme() {

    const button = document.getElementById("themeToggle");

    const body = document.body;

    if (!button) return;

    button.addEventListener("click", () => {

        body.classList.toggle("dark-mode");

        if (body.classList.contains("dark-mode")) {

            button.innerHTML =

                '<i class="fas fa-sun"></i>';

        }

        else {

            button.innerHTML =

                '<i class="fas fa-moon"></i>';

        }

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

function updateDashboardCards(data) {

    if (!data) return;

    document.getElementById("rowsCard").textContent =
        data.rows || 0;

    document.getElementById("columnsCard").textContent =
        data.columns.length || 0;

}


/* ==========================================
        GLOBAL VARIABLES
========================================== */

let uploadedDataset = null;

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