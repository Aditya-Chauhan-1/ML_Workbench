/* ==========================================
   regression.js
   Part 1 - UI
========================================== */

let regressionColumns = [];
let selectedFeatures = [];
let selectedTarget = "";

// ==========================================
// Render Regression Module
// ==========================================

let currentRegressionAlgo = "linear";

function renderRegressionModule() {

    const container = document.getElementById("regressionSection");

    if (!container) return;

    container.innerHTML = `
    <div>
        <ul class="nav nav-tabs" id="regressionTabs">
            <li class="nav-item">
                <button class="nav-link active" data-algo="linear" onclick="switchRegressionTab('linear')">
                    Linear Regression
                </button>
            </li>
            <li class="nav-item">
                <button class="nav-link" data-algo="polynomial" onclick="switchRegressionTab('polynomial')">
                    Polynomial Regression
                </button>
            </li>
        </ul>
        <div class="mt-4" id="regressionContent">
            <div class="row g-3">
                <div class="col-md-4">
                    <label class="form-label">Target Column</label>
                    <select id="targetColumn" class="form-select"></select>
                </div>
                <div class="col-md-4 d-none" id="polyDegreeCol">
                    <label class="form-label">Polynomial Degree</label>
                    <select id="polyDegree" class="form-select">
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                        <option value="5">5</option>
                    </select>
                </div>
                <div class="col-md-8" id="regressionFeatureCol">
                    <label class="form-label">Feature Columns</label>
                    <div id="featureColumns" class="border rounded p-3" style="height:180px;overflow:auto;"></div>
                </div>
            </div>
            <div class="mt-4">
                <button class="btn btn-primary" id="regressionTrainBtn" onclick="runLinearRegression()">
                    <i class="fas fa-play"></i>
                    Train Linear Regression
                </button>
            </div>
            <div id="linearResult" class="mt-4"></div>
            <div id="polyResult" class="mt-4"></div>
        </div>
    </div>
    `;

    const targetSelect = document.getElementById("targetColumn");
    if (targetSelect) {
        targetSelect.addEventListener("change", () => populateRegressionColumns(false, mlDatasetInfo));
    }

    populateRegressionColumns(false, mlDatasetInfo);

}

function switchRegressionTab(type){

    currentRegressionAlgo = type;

    document.querySelectorAll("#regressionTabs .nav-link").forEach(btn => {
        btn.classList.toggle("active", btn.getAttribute("data-algo") === type);
    });

    const degreeCol = document.getElementById("polyDegreeCol");
    const featureCol = document.getElementById("regressionFeatureCol");
    const trainBtn = document.getElementById("regressionTrainBtn");

    if (degreeCol) degreeCol.classList.toggle("d-none", type !== "polynomial");
    if (featureCol) featureCol.className = type === "polynomial" ? "col-md-4" : "col-md-8";

    if (trainBtn) {
        if (type === "polynomial") {
            trainBtn.className = "btn btn-success";
            trainBtn.setAttribute("onclick", "runPolynomialRegression()");
            trainBtn.innerHTML = `<i class="fas fa-play"></i> Train Polynomial Regression`;
        } else {
            trainBtn.className = "btn btn-primary";
            trainBtn.setAttribute("onclick", "runLinearRegression()");
            trainBtn.innerHTML = `<i class="fas fa-play"></i> Train Linear Regression`;
        }
    }

    populateRegressionColumns(type === "polynomial", mlDatasetInfo);

}

// ==========================================
// Linear Regression UI
// ==========================================

function renderLinearRegression(){
    populateRegressionColumns(false, mlDatasetInfo);
    return;

    document.getElementById("regressionContent").innerHTML=`

    <div class="row">

        <div class="col-md-4">

            <label class="form-label">

                Target Column

            </label>

            <select
                id="targetColumn"
                class="form-select">

            </select>

        </div>

        <div class="col-md-8">

            <label class="form-label">

                Feature Columns

            </label>

            <div
                id="featureColumns"
                class="border rounded p-3"
                style="height:180px;overflow:auto;">

            </div>

        </div>

    </div>

    <div class="mt-4">

        <button
            class="btn btn-primary"
            onclick="runLinearRegression()">

            <i class="fas fa-play"></i>

            Train Linear Regression

        </button>

    </div>

    <div id="linearResult" class="mt-4"></div>

    `;

    populateRegressionColumns();

}

// ==========================================
// Polynomial Regression UI
// ==========================================

function renderPolynomialRegression(){
    populateRegressionColumns(true, mlDatasetInfo);
    return;

    document.getElementById("regressionContent").innerHTML=`

    <div class="row">

        <div class="col-md-4">

            <label class="form-label">

                Target Column

            </label>

            <select
                id="polyTarget"
                class="form-select">

            </select>

        </div>

        <div class="col-md-4">

            <label class="form-label">

                Polynomial Degree

            </label>

            <select
                id="polyDegree"
                class="form-select">

                <option value="2">2</option>

                <option value="3">3</option>

                <option value="4">4</option>

                <option value="5">5</option>

            </select>

        </div>

        <div class="col-md-4">

            <label class="form-label">

                Feature Columns

            </label>

            <div
                id="polyFeatures"
                class="border rounded p-3"
                style="height:180px;overflow:auto;">

            </div>

        </div>

    </div>

    <div class="mt-4">

        <button
            class="btn btn-success"
            onclick="runPolynomialRegression()">

            <i class="fas fa-play"></i>

            Train Polynomial Regression

        </button>

    </div>

    <div id="polyResult" class="mt-4"></div>

    `;

    populateRegressionColumns(true);

}

// ==========================================
// Populate Columns
// ==========================================

function populateRegressionColumns(polynomial=false, info){

    const apply = (dataset) => {
        if (!dataset) return;
        regressionColumns = Array.isArray(dataset.numeric_columns) && dataset.numeric_columns.length
            ? dataset.numeric_columns
            : (dataset.all_columns || []);

        const targetSelect = document.getElementById("targetColumn") || document.getElementById("polyTarget");
        const featureBox = document.getElementById("featureColumns") || document.getElementById("polyFeatures");
        if (!targetSelect || !featureBox) return;

        const previousTarget = targetSelect.value;
        targetSelect.innerHTML = regressionColumns.map(col => `<option value="${col}">${col}</option>`).join("");
        if (previousTarget && regressionColumns.includes(previousTarget)) {
            targetSelect.value = previousTarget;
        }

        fillFeatureCheckboxes(featureBox, regressionColumns, targetSelect.value);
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

// ==========================================
// Get Selected Features
// ==========================================

function getSelectedRegressionFeatures(containerId){

    const box = document.getElementById(containerId) || document.getElementById("featureColumns");
    const checked = box ? box.querySelectorAll("input:checked") : [];
    const features = Array.from(checked).map(item => item.value);
    if (features.length) return features;

    const target = document.getElementById("targetColumn")?.value || document.getElementById("polyTarget")?.value;
    return (regressionColumns || []).filter(col => col !== target);

}


/* ==========================================
   Part 2 - Linear Regression
========================================== */

function runPolynomialRegression() {

    const target = document.getElementById("polyTarget")?.value || document.getElementById("targetColumn")?.value;
    const features = getSelectedRegressionFeatures("polyFeatures");
    const degree = Number(document.getElementById("polyDegree")?.value || 2);

    if (!target) {
        showToast("Please select target column","warning");
        return;
    }

    if (features.length === 0) {
        showToast("Please upload a dataset first.","warning");
        return;
    }

    showLoader();

    fetch("/analyze", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
            algorithm:"polynomial",
            target:target,
            features:features,
            params:{ degree }
        })
    })
    .then(response=>response.json())
    .then(result=>{
        hideLoader();

        if(result.error){
            showToast(result.error,"danger");
            return;
        }

        displayPolynomialRegressionResult(result);
    })
    .catch(error=>{
        hideLoader();
        console.error(error);
        showToast("Unable to run Polynomial Regression.","danger");
    });

}

function runLinearRegression() {

    const target = document.getElementById("targetColumn")?.value;

    const features = getSelectedRegressionFeatures("featureColumns");

    if (!target) {

        showToast("Please select target column","warning");
        return;

    }

    if (features.length === 0) {

        showToast("Please upload a dataset first.","warning");
        return;

    }

    showLoader();

    fetch("/analyze",{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({

            algorithm:"linear",

            target:target,

            features:features,

            params:{}

        })

    })

    .then(response=>response.json())

    .then(result=>{

        hideLoader();

        if(result.error){

            showToast(result.error,"danger");
            return;

        }

        displayLinearRegressionResult(result);

    })

    .catch(error=>{

        hideLoader();

        console.error(error);

        showToast("Unable to run Linear Regression.","danger");

    });

}


/* ==========================================
   Display Results
========================================== */

function displayPolynomialRegressionResult(result){

    let html=`

    <div class="card shadow border-0 rounded-4">

        <div class="card-body">

            <h4 class="mb-4">

                Polynomial Regression Result

            </h4>

            <div class="stat-grid">

                <div class="result-card">

                    <h3>${Number(result.r2).toFixed(4)}</h3>

                    <p>R² Score</p>

                </div>

                <div class="result-card">

                    <h3>${Number(result.mae).toFixed(4)}</h3>

                    <p>MAE</p>

                </div>

                <div class="result-card">

                    <h3>${Number(result.mse).toFixed(4)}</h3>

                    <p>MSE</p>

                </div>

                <div class="result-card">

                    <h3>${Number(result.rmse).toFixed(4)}</h3>

                    <p>RMSE</p>

                </div>

            </div>

            <hr>

            <div class="mt-3 mb-3">
                <a href="/download-refined" class="btn btn-outline-primary btn-sm" download>
                    <i class="fas fa-download"></i>
                    Download Refined Data
                </a>
            </div>

            <div id="predictionTable"></div>

            <div id="regressionChart" class="mt-4"></div>

        </div>

    </div>

    `;

    document.getElementById("polyResult").innerHTML=html;
    if (typeof publishResult === "function") publishResult(html);

    if(result.actual && result.predicted){

        createPredictionTable(
            result.actual,
            result.predicted
        );

        drawRegressionChart(
            result.actual,
            result.predicted
        );

    }

}

function displayLinearRegressionResult(result){

    let html=`

    <div class="card shadow border-0 rounded-4">

        <div class="card-body">

            <h4 class="mb-4">

                Linear Regression Result

            </h4>

            <div class="stat-grid">

                <div class="result-card">

                    <h3>${Number(result.r2).toFixed(4)}</h3>

                    <p>R² Score</p>

                </div>

                <div class="result-card">

                    <h3>${Number(result.mae).toFixed(4)}</h3>

                    <p>MAE</p>

                </div>

                <div class="result-card">

                    <h3>${Number(result.mse).toFixed(4)}</h3>

                    <p>MSE</p>

                </div>

                <div class="result-card">

                    <h3>${Number(result.rmse).toFixed(4)}</h3>

                    <p>RMSE</p>

                </div>

            </div>

            <hr>

            <div class="mt-3 mb-3">
                <a href="/download-refined" class="btn btn-outline-primary btn-sm" download>
                    <i class="fas fa-download"></i>
                    Download Refined Data
                </a>
            </div>

            ${result.coefficients ? `
            <h5 class="mt-3">Coefficients</h5>
            <ul class="list-group mb-3">
                ${Object.entries(result.coefficients).map(([name, value]) =>
                    `<li class="list-group-item d-flex justify-content-between"><span>${name}</span><strong>${Number(value).toFixed(4)}</strong></li>`
                ).join("")}
            </ul>
            <p><strong>Intercept:</strong> ${Number(result.intercept).toFixed(4)}</p>
            ` : ""}

            <div id="predictionTable"></div>

            <div id="regressionChart" class="mt-4"></div>

        </div>

    </div>

    `;

    document.getElementById("linearResult").innerHTML=html;
    if (typeof publishResult === "function") publishResult(html);

    if(result.actual && result.predicted){

        createPredictionTable(
            result.actual,
            result.predicted
        );

        drawRegressionChart(
            result.actual,
            result.predicted
        );

    }

}



/* ==========================================
   Prediction Table
========================================== */

function createPredictionTable(actual,predicted){

    let html=`

    <h5 class="mt-4">

        Predictions

    </h5>

    <div class="table-responsive">

    <table class="table table-bordered table-hover">

        <thead>

            <tr>

                <th>Actual</th>

                <th>Predicted</th>

            </tr>

        </thead>

        <tbody>

    `;

    const limit=Math.min(actual.length,20);

    for(let i=0;i<limit;i++){

        html+=`

        <tr>

            <td>${actual[i]}</td>

            <td>${predicted[i]}</td>

        </tr>

        `;

    }

    html+=`

        </tbody>

    </table>

    </div>

    `;

    document.getElementById("predictionTable").innerHTML=html;

}



/* ==========================================
   Regression Plot
========================================== */

function drawRegressionChart(actual,predicted){

    if(typeof Plotly==="undefined"){

        return;

    }

    const trace1={

        x:actual,

        y:predicted,

        mode:"markers",

        type:"scatter",

        name:"Prediction"

    };

    const layout={

        title:"Actual vs Predicted",

        xaxis:{
            title:"Actual"
        },

        yaxis:{
            title:"Predicted"
        }

    };

    Plotly.newPlot(

        "regressionChart",

        [trace1],

        layout,

        {

            responsive:true

        }

    );

}