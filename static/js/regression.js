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

function renderRegressionModule() {

    const container = document.getElementById("regressionSection");

    if (!container) return;

    container.innerHTML = `

    <div class="card shadow border-0 rounded-4 mt-4">

        <div class="card-body">

            <h3 class="mb-4">

                <i class="fas fa-chart-line text-primary"></i>

                Regression Algorithms

            </h3>

            <ul class="nav nav-tabs" id="regressionTabs">

                <li class="nav-item">

                    <button
                        class="nav-link active"
                        onclick="switchRegressionTab('linear')">

                        Linear Regression

                    </button>

                </li>

                <li class="nav-item">

                    <button
                        class="nav-link"
                        onclick="switchRegressionTab('polynomial')">

                        Polynomial Regression

                    </button>

                </li>

            </ul>

            <div class="mt-4" id="regressionContent"></div>

        </div>

    </div>

    `;

    renderLinearRegression();

}

// ==========================================
// Switch Tabs
// ==========================================

function switchRegressionTab(type){

    document.querySelectorAll("#regressionTabs .nav-link")
    .forEach(btn=>btn.classList.remove("active"));

    if(type==="linear"){

        document.querySelectorAll("#regressionTabs .nav-link")[0]
        .classList.add("active");

        renderLinearRegression();

    }

    else{

        document.querySelectorAll("#regressionTabs .nav-link")[1]
        .classList.add("active");

        renderPolynomialRegression();

    }

}

// ==========================================
// Linear Regression UI
// ==========================================

function renderLinearRegression(){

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

function populateRegressionColumns(polynomial=false){

    fetch("/dataset-info")

    .then(response=>response.json())

    .then(info=>{

        if (info.error || !Array.isArray(info.numeric_columns)) {
            if (info.error) showToast(info.error, "warning");
            return;
        }

        regressionColumns=info.numeric_columns;

        const targetSelect=document.getElementById(
            polynomial ? "polyTarget":"targetColumn"
        );

        if (!targetSelect) return;
        targetSelect.innerHTML="";

        regressionColumns.forEach(col=>{

            targetSelect.innerHTML+=`

            <option value="${col}">

                ${col}

            </option>

            `;

        });

        const featureBox=document.getElementById(
            polynomial ? "polyFeatures":"featureColumns"
        );

        featureBox.innerHTML="";

        regressionColumns.forEach(col=>{

            featureBox.innerHTML+=`

            <div class="form-check">

                <input
                    class="form-check-input"
                    type="checkbox"
                    value="${col}">

                <label class="form-check-label">

                    ${col}

                </label>

            </div>

            `;

        });

    })

    .catch(error=>{

        console.error(error);

    });

}

// ==========================================
// Get Selected Features
// ==========================================

function getSelectedRegressionFeatures(containerId){

    const checked=document.querySelectorAll(
        "#" + containerId + " input:checked"
    );

    const features=[];

    checked.forEach(item=>{

        features.push(item.value);

    });

    return features;

}


/* ==========================================
   Part 2 - Linear Regression
========================================== */

function runPolynomialRegression() {

    const target = document.getElementById("polyTarget").value;
    const features = getSelectedRegressionFeatures("polyFeatures");
    const degree = Number(document.getElementById("polyDegree")?.value || 2);

    if (!target) {
        showToast("Please select target column","warning");
        return;
    }

    if (features.length === 0) {
        showToast("Please select at least one feature.","warning");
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

    const target = document.getElementById("targetColumn").value;

    const features = getSelectedRegressionFeatures("featureColumns");

    if (!target) {

        showToast("Please select target column","warning");
        return;

    }

    if (features.length === 0) {

        showToast("Please select at least one feature.","warning");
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

            <div class="row">

                <div class="col-md-3">

                    <div class="result-card">

                        <h3>${Number(result.r2).toFixed(4)}</h3>

                        <p>R² Score</p>

                    </div>

                </div>

                <div class="col-md-3">

                    <div class="result-card">

                        <h3>${Number(result.mae).toFixed(4)}</h3>

                        <p>MAE</p>

                    </div>

                </div>

                <div class="col-md-3">

                    <div class="result-card">

                        <h3>${Number(result.mse).toFixed(4)}</h3>

                        <p>MSE</p>

                    </div>

                </div>

                <div class="col-md-3">

                    <div class="result-card">

                        <h3>${Number(result.rmse).toFixed(4)}</h3>

                        <p>RMSE</p>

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

            <div id="predictionTable"></div>

            <div id="regressionChart" class="mt-4"></div>

        </div>

    </div>

    `;

    document.getElementById("polyResult").innerHTML=html;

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

            <div class="row">

                <div class="col-md-3">

                    <div class="result-card">

                        <h3>${Number(result.r2).toFixed(4)}</h3>

                        <p>R² Score</p>

                    </div>

                </div>

                <div class="col-md-3">

                    <div class="result-card">

                        <h3>${Number(result.mae).toFixed(4)}</h3>

                        <p>MAE</p>

                    </div>

                </div>

                <div class="col-md-3">

                    <div class="result-card">

                        <h3>${Number(result.mse).toFixed(4)}</h3>

                        <p>MSE</p>

                    </div>

                </div>

                <div class="col-md-3">

                    <div class="result-card">

                        <h3>${Number(result.rmse).toFixed(4)}</h3>

                        <p>RMSE</p>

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

            <div id="predictionTable"></div>

            <div id="regressionChart" class="mt-4"></div>

        </div>

    </div>

    `;

    document.getElementById("linearResult").innerHTML=html;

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