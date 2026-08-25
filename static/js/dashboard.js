/* ==========================================
   dashboard.js
   ML Dashboard
========================================== */

const dashboard = document.getElementById("dashboard");

// Store dashboard data
let dashboardData = {};

// ==========================================
// Render Dashboard
// ==========================================

function renderDashboard() {

    if (!dashboard) return;

    dashboard.innerHTML = `

    <div class="container-fluid mt-4">

        <div class="row g-4">

            <div class="col-md-3">

                <div class="dashboard-card text-center">

                    <i class="fas fa-table fa-3x text-primary mb-3"></i>

                    <h2 id="cardRows">0</h2>

                    <p>Total Rows</p>

                </div>

            </div>

            <div class="col-md-3">

                <div class="dashboard-card text-center">

                    <i class="fas fa-columns fa-3x text-success mb-3"></i>

                    <h2 id="cardColumns">0</h2>

                    <p>Total Columns</p>

                </div>

            </div>

            <div class="col-md-3">

                <div class="dashboard-card text-center">

                    <i class="fas fa-exclamation-circle fa-3x text-danger mb-3"></i>

                    <h2 id="cardMissing">0</h2>

                    <p>Missing Values</p>

                </div>

            </div>

            <div class="col-md-3">

                <div class="dashboard-card text-center">

                    <i class="fas fa-database fa-3x text-warning mb-3"></i>

                    <h2 id="cardNumeric">0</h2>

                    <p>Numeric Columns</p>

                </div>

            </div>

        </div>

        <div class="row mt-4">

            <div class="col-lg-6">

                <div class="card shadow border-0 rounded-4">

                    <div class="card-body">

                        <h4>

                            <i class="fas fa-list text-primary"></i>

                            Dataset Information

                        </h4>

                        <hr>

                        <div id="datasetInformation">

                            Upload a CSV file to view dataset details.

                        </div>

                    </div>

                </div>

            </div>

            <div class="col-lg-6">

                <div class="card shadow border-0 rounded-4">

                    <div class="card-body">

                        <h4>

                            <i class="fas fa-chart-bar text-success"></i>

                            Column Summary

                        </h4>

                        <hr>

                        <div id="columnSummary">

                            Waiting for dataset...

                        </div>

                    </div>

                </div>

            </div>

        </div>

    </div>

    `;

}

// ==========================================
// Update Dashboard Cards
// ==========================================

function updateDashboard(info) {

    dashboardData = info;

    const rowIds = ["cardRows", "rowsCard"];
    const colIds = ["cardColumns", "columnsCard"];
    const missingIds = ["cardMissing", "missingCard"];

    rowIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerText = info.rows || 0;
    });

    colIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerText = info.columns || 0;
    });

    missingIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerText = info.missing_values || 0;
    });

}

// ==========================================
// Load Dataset Information
// ==========================================

function loadDatasetInfo() {

    fetch("/dataset-info")

    .then(response => response.json())

    .then(info => {

        if (info.error) {
            return;
        }

        const cardNumeric = document.getElementById("cardNumeric");
        if (cardNumeric) cardNumeric.innerText = info.numeric_columns.length;

        showDatasetInformation(info);
        showColumnSummary(info);

    })

    .catch(error => {

        console.error(error);

    });

}

// ==========================================
// Dataset Information
// ==========================================

function showDatasetInformation(info) {

    let html = "";

    html += `
        <p>

            <strong>Numeric Columns :</strong>

            ${info.numeric_columns.length}

        </p>

        <p>

            <strong>Categorical Columns :</strong>

            ${info.categorical_columns.length}

        </p>

        <p>

            <strong>Total Features :</strong>

            ${info.all_columns.length}

        </p>

    `;

    const datasetInformation = document.getElementById("datasetInformation");
    if (datasetInformation) datasetInformation.innerHTML = html;

}

// ==========================================
// Column Summary
// ==========================================

function showColumnSummary(info) {

    let html = "";

    html += `
        <h6 class="text-primary">

            Numeric Columns

        </h6>

        <ul class="list-group mb-3">
    `;

    info.numeric_columns.forEach(col => {

        html += `

        <li class="list-group-item">

            ${col}

        </li>

        `;

    });

    html += `

        </ul>

        <h6 class="text-success">

            Categorical Columns

        </h6>

        <ul class="list-group">

    `;

    info.categorical_columns.forEach(col => {

        html += `

        <li class="list-group-item">

            ${col}

        </li>

        `;

    });

    html += `

        </ul>

    `;

    const columnSummary = document.getElementById("columnSummary");
    if (columnSummary) columnSummary.innerHTML = html;

}

// ==========================================
// Reset Dashboard
// ==========================================

function resetDashboard() {

    dashboardData = {};

    const cardRows = document.getElementById("cardRows");
    const cardColumns = document.getElementById("cardColumns");
    const cardMissing = document.getElementById("cardMissing");
    const cardNumeric = document.getElementById("cardNumeric");

    if (cardRows) cardRows.innerText = 0;
    if (cardColumns) cardColumns.innerText = 0;
    if (cardMissing) cardMissing.innerText = 0;
    if (cardNumeric) cardNumeric.innerText = 0;

    const datasetInformation = document.getElementById("datasetInformation");
    if (datasetInformation) datasetInformation.innerHTML = "Upload a CSV file.";

    const columnSummary = document.getElementById("columnSummary");
    if (columnSummary) columnSummary.innerHTML = "Waiting for dataset.";

}

// ==========================================
// Get Dashboard Data
// ==========================================

function getDashboardData() {

    return dashboardData;

}

// ==========================================
// Initialize
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    renderDashboard();

});
