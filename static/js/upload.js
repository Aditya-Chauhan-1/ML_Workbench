/* ==========================================
   upload.js
   ML Dashboard
========================================== */

let uploadedFile = null;
let datasetInfo = null;
let datasetPreview = [];

const uploadSection = document.getElementById("uploadSection");

// ---------------------------
// Render Upload UI
// ---------------------------
function renderUploadSection() {

    uploadSection.innerHTML = `
    <div class="card border-0">
        <div class="card-body">
            <div class="section-title">
                <i class="fas fa-file-csv"></i>
                <div>
                    <h3 class="mb-0">Upload CSV dataset</h3>
                    <p class="text-muted mb-0">Drag a file in, or browse from your computer.</p>
                </div>
            </div>

            <div id="dropArea" class="drop-area">
                <i class="fas fa-cloud-upload-alt fa-4x mb-3"></i>
                <h5>Drag & drop CSV file</h5>
                <p class="text-muted">Only .csv files are supported</p>
                <input type="file" id="csvFile" accept=".csv" hidden>
                <button class="btn btn-primary" id="browseBtn">
                    <i class="fas fa-folder-open me-2"></i>
                    Browse file
                </button>
            </div>

            <div class="progress mt-4 d-none" id="uploadProgress">
                <div class="progress-bar progress-bar-striped progress-bar-animated" id="progressBar" style="width:0%">
                    0%
                </div>
            </div>

            <div class="sample-grid">
                <button type="button" class="sample-card iris" onclick="loadSample('classification')">
                    <i class="fas fa-leaf"></i>
                    <strong>Iris sample</strong>
                    <span>Classification • 150 rows</span>
                </button>
                <button type="button" class="sample-card diabetes" onclick="loadSample('regression')">
                    <i class="fas fa-heart-pulse"></i>
                    <strong>Diabetes sample</strong>
                    <span>Regression • medical scores</span>
                </button>
                <button type="button" class="sample-card clusters" onclick="loadSample('clustering')">
                    <i class="fas fa-circle-nodes"></i>
                    <strong>Clusters sample</strong>
                    <span>K-Means • 2D blobs</span>
                </button>
            </div>
            <div id="fileInfo" class="mt-4"></div>
        </div>
    </div>
    `;

    initializeUploadEvents();
}

// ---------------------------
// Events
// ---------------------------
function initializeUploadEvents() {

    const browseBtn = document.getElementById("browseBtn");
    const csvFile = document.getElementById("csvFile");
    const dropArea = document.getElementById("dropArea");

    browseBtn.addEventListener("click", () => {

        csvFile.click();

    });

    csvFile.addEventListener("change", (e) => {

        if (e.target.files.length) {

            processFile(e.target.files[0]);

        }

    });

    dropArea.addEventListener("dragover", (e) => {

        e.preventDefault();

        dropArea.classList.add("dragover");

    });

    dropArea.addEventListener("dragleave", () => {

        dropArea.classList.remove("dragover");

    });

    dropArea.addEventListener("drop", (e) => {

        e.preventDefault();

        dropArea.classList.remove("dragover");

        if (e.dataTransfer.files.length) {

            processFile(e.dataTransfer.files[0]);

        }

    });

}

// ---------------------------
// Validate File
// ---------------------------
function processFile(file) {

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {

        showToast("Please upload a CSV file.", "danger");

        return;

    }

    uploadedFile = file;

    showFileInformation(file);

    uploadDataset(file);

}

// ---------------------------
// File Information
// ---------------------------
function showFileInformation(file) {

    document.getElementById("fileInfo").innerHTML = `

        <div class="alert alert-success">

            <h5>

                <i class="fas fa-file-csv"></i>

                ${file.name}

            </h5>

            <hr>

            <p>

                <strong>Size :</strong>

                ${(file.size / 1024).toFixed(2)} KB

            </p>

            <button
                class="btn btn-danger btn-sm"
                onclick="resetUpload()">

                Remove File

            </button>

        </div>

    `;

}

// ---------------------------
// Upload Dataset
// ---------------------------
function uploadDataset(file) {

    const progress = document.getElementById("uploadProgress");
    const bar = document.getElementById("progressBar");

    progress.classList.remove("d-none");

    let value = 0;

    const animation = setInterval(() => {

        value += 5;

        bar.style.width = value + "%";

        bar.innerHTML = value + "%";

        if (value >= 95) {

            clearInterval(animation);

            sendDataset(file);

        }

    }, 60);

}

// ---------------------------
// Upload to Flask
// ---------------------------
function sendDataset(file) {

    const formData = new FormData();

    formData.append("file", file);

    fetch("/upload", {

        method: "POST",

        body: formData

    })

    .then(response => response.json())

    .then(data => {

        if (data.error) {

            showToast(data.error, "danger");

            return;

        }

        datasetInfo = data;
        datasetPreview = data.preview;
        updateDashboard(data);
        loadDatasetInfo();

        const bar = document.getElementById("progressBar");

        bar.style.width = "100%";
        bar.innerHTML = "100%";

        applyLoadedDataset(data, "Dataset Uploaded Successfully");

    })

    .catch(error => {

        console.error(error);

        showToast("Upload Failed", "danger");

    });

}
// ==========================================
// Load Dataset Information
// ==========================================

function loadDatasetInformation() {

    fetch("/dataset-info")
        .then(response => response.json())
        .then(info => {

            if (info.error) {
                showToast(info.error, "danger");
                return;
            }

            displayDatasetSummary(info);

            displayDatasetPreview();

            if (typeof setDatasetInfo === "function") {
                setDatasetInfo(info);
            } else {
                if (typeof updateChartDataset === "function") updateChartDataset(info);
                if (typeof populateTargetDropdown === "function") populateTargetDropdown(info.all_columns);
                if (typeof populateFeatureSelector === "function") populateFeatureSelector(info.all_columns);
            }

        })
        .catch(error => {

            console.error(error);

            showToast("Unable to load dataset information.", "danger");

        });

}

// ==========================================
// Dataset Summary
// ==========================================

function displayDatasetSummary(info) {

    const datasetSection = document.getElementById("datasetSection");

    datasetSection.innerHTML = `
    <div class="card border-0">
        <div class="card-body">
            <div class="section-title">
                <i class="fas fa-database"></i>
                <h3 class="mb-0">Dataset summary</h3>
            </div>
            <div class="stat-grid">
                <div class="result-card">
                    <h3>${datasetInfo.rows}</h3>
                    <p>Total Rows</p>
                </div>
                <div class="result-card">
                    <h3>${datasetInfo.columns}</h3>
                    <p>Total Columns</p>
                </div>
                <div class="result-card">
                    <h3>${datasetInfo.missing_values}</h3>
                    <p>Missing Values</p>
                </div>
                <div class="result-card">
                    <h3>${info.numeric_columns.length}</h3>
                    <p>Numeric Columns</p>
                </div>
            </div>
            <div class="row mt-4">
                <div class="col-md-6">
                    <h5>Numeric columns</h5>
                    <ul class="list-group">
                        ${info.numeric_columns.map(col => `<li class="list-group-item">${col}</li>`).join("")}
                    </ul>
                </div>
                <div class="col-md-6">
                    <h5>Categorical columns</h5>
                    <ul class="list-group">
                        ${info.categorical_columns.map(col => `<li class="list-group-item">${col}</li>`).join("")}
                    </ul>
                </div>
            </div>
        </div>
    </div>
    `;

}



// ==========================================
// Dataset Preview
// ==========================================

function displayDatasetPreview() {

    if (!datasetPreview || datasetPreview.length === 0) {

        return;

    }

    const datasetSection = document.getElementById("datasetSection");

    const columns = Object.keys(datasetPreview[0]);

    let table = `
    <div class="card border-0">
        <div class="card-body">
            <div class="section-title">
                <i class="fas fa-table"></i>
                <h3 class="mb-0">Dataset preview</h3>
            </div>
            <div class="table-responsive mt-3">
            <table class="table table-bordered table-hover">
                <thead>
                    <tr>
    `;

    columns.forEach(column => {

        table += `<th>${column}</th>`;

    });

    table += `

                    </tr>

                </thead>

                <tbody>

    `;

    datasetPreview.forEach(row => {

        table += "<tr>";

        columns.forEach(column => {

            table += `<td>${row[column]}</td>`;

        });

        table += "</tr>";

    });

    table += `

                </tbody>

            </table>

            </div>

        </div>

    </div>

    `;

    datasetSection.innerHTML += table;

}


// ==========================================
// Reset Upload
// ==========================================

function resetUpload() {

    uploadedFile = null;
    datasetInfo = null;
    datasetPreview = [];

    const fileInput = document.getElementById("csvFile");
    if (fileInput) fileInput.value = "";

    const fileInfo = document.getElementById("fileInfo");
    if (fileInfo) fileInfo.innerHTML = "";

    const progress = document.getElementById("uploadProgress");
    if (progress) progress.classList.add("d-none");

    const progressBar = document.getElementById("progressBar");

    if (progressBar) {

        progressBar.style.width = "0%";
        progressBar.innerHTML = "0%";

    }

    const datasetSection = document.getElementById("datasetSection");

    if (datasetSection) {

        datasetSection.innerHTML = "";

    }

    showToast("Upload Reset Successfully", "warning");

}

// ==========================================
// Toast Notification
// ==========================================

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

            <strong class="me-auto">

                ML Dashboard

            </strong>

            <button
                class="btn-close"
                onclick="this.parentElement.parentElement.remove()">
            </button>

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



// ==========================================
// Loader
// ==========================================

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

// ==========================================
// Get Dataset
// ==========================================

function getDatasetInfo() {

    return datasetInfo;

}

function getDatasetPreview() {

    return datasetPreview;

}

function applyLoadedDataset(data, message) {
    datasetInfo = data;
    datasetPreview = data.preview || [];
    updateDashboard(data);
    loadDatasetInfo();
    loadDatasetInformation();
    const hero = document.querySelector(".hero-card .empty-state p");
    if (hero) {
        hero.textContent = `Loaded ${data.rows || 0} rows × ${data.columns || 0} columns. Ready to train.`;
    }
    if (message) showToast(message, "success");
}

function loadSample(kind) {
    if (typeof showLoader === "function") showLoader();
    fetch("/sample/" + kind)
        .then(response => response.json())
        .then(data => {
            if (typeof hideLoader === "function") hideLoader();
            if (data.error) {
                showToast(data.error, "danger");
                return;
            }
            const names = {
                classification: "Iris classification sample",
                iris: "Iris classification sample",
                regression: "Diabetes regression sample",
                diabetes: "Diabetes regression sample",
                clustering: "Cluster sample",
                blobs: "Cluster sample"
            };
            const fileInfo = document.getElementById("fileInfo");
            if (fileInfo) {
                fileInfo.innerHTML = `
                    <div class="alert alert-success">
                        <h5><i class="fas fa-database"></i> ${names[kind] || "Sample dataset"}</h5>
                        <p class="mb-0">${data.rows} rows, ${data.columns} columns</p>
                    </div>
                `;
            }
            applyLoadedDataset(data, (names[kind] || "Sample") + " loaded");
        })
        .catch(error => {
            if (typeof hideLoader === "function") hideLoader();
            console.error(error);
            showToast("Unable to load sample dataset.", "danger");
        });
}

document.addEventListener("DOMContentLoaded", () => {

    renderUploadSection();

});