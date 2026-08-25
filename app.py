from flask import Flask, render_template, request, jsonify, send_file
import os
import pandas as pd
import numpy as np
from io import BytesIO
from pandas.api.types import is_numeric_dtype

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.impute import SimpleImputer

from models.linear import run_linear_regression
from models.polynomial import run_polynomial_regression
from models.logistic import run_logistic_regression
from models.knn import run_knn
from models.naive import run_naive_bayes
from models.decision import run_decision_tree
from models.kmeans import run_kmeans

app = Flask(__name__)

# -----------------------------
# Configuration
# -----------------------------
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'csv'}

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Global variable to store current dataframe
current_df = None


# -----------------------------
# Helper Functions
# -----------------------------
def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def preprocess_dataframe(df):
    """Clean the uploaded data for better model quality and stable charts."""

    processed_df = df.copy()

    processed_df = processed_df.drop_duplicates().reset_index(drop=True)
    processed_df = processed_df.drop(columns=[col for col in processed_df.columns if processed_df[col].isna().all()])

    for col in processed_df.columns:
        if is_numeric_dtype(processed_df[col]):
            processed_df[col] = pd.to_numeric(processed_df[col], errors='coerce')
            imputer = SimpleImputer(strategy='median')
            processed_df[col] = imputer.fit_transform(processed_df[[col]]).ravel()
        else:
            processed_df[col] = processed_df[col].astype(str)
            processed_df[col] = processed_df[col].replace({'nan': np.nan, 'None': np.nan, '': np.nan})
            imputer = SimpleImputer(strategy='most_frequent')
            processed_df[col] = imputer.fit_transform(processed_df[[col]]).ravel()

            le = LabelEncoder()
            processed_df[col] = le.fit_transform(processed_df[col].astype(str))

    return processed_df


# -----------------------------
# Routes
# -----------------------------
@app.route('/')
def index():
    return render_template('index.html')


@app.route('/upload', methods=['POST'])
def upload_file():
    global current_df

    if 'file' not in request.files:
        return jsonify({'error': 'No file selected'}), 400

    file = request.files['file']

    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    if file and allowed_file(file.filename):
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], file.filename)
        file.save(filepath)

        try:
            df = pd.read_csv(filepath)
            current_df = df

            info = {
                'rows': int(df.shape[0]),
                'columns': int(df.shape[1]),
                'missing_values': int(df.isnull().sum().sum()),
                'column_names': df.columns.tolist(),
                'dtypes': {col: str(dtype) for col, dtype in df.dtypes.items()},
                'preview': df.head(10).fillna('').to_dict(orient='records')
            }

            return jsonify(info)

        except Exception as e:
            return jsonify({'error': str(e)}), 500

    return jsonify({'error': 'Only CSV files are allowed'}), 400


@app.route('/analyze', methods=['POST'])
def analyze():
    global current_df

    if current_df is None:
        return jsonify({'error': 'No dataset uploaded'}), 400

    data = request.get_json(silent=True) or {}
    algorithm = data.get('algorithm')
    target = data.get('target')
    features = data.get('features', [])
    params = data.get('params', {})

    if not algorithm:
        return jsonify({'error': 'Algorithm is required'}), 400

    try:
        df = preprocess_dataframe(current_df)

        if algorithm != 'kmeans':
            if not target:
                return jsonify({'error': 'Target column is required'}), 400

            if target not in df.columns:
                return jsonify({'error': 'Invalid target column'}), 400

            if not features:
                features = [col for col in df.columns if col != target]

            if not features:
                return jsonify({'error': 'No feature columns available'}), 400

            X = df[features]
            y = df[target]

            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )

            if algorithm in ['knn', 'logistic']:
                scaler = StandardScaler()
                X_train = scaler.fit_transform(X_train)
                X_test = scaler.transform(X_test)

            if algorithm == 'linear':
                result = run_linear_regression(df, target, features, params)
            elif algorithm == 'polynomial':
                degree = params.get('degree', 2)
                result = run_polynomial_regression(df, target, features, degree)
            elif algorithm == 'logistic':
                result = run_logistic_regression(X_train, X_test, y_train, y_test)
            elif algorithm == 'knn':
                k = params.get('k', 3)
                result = run_knn(X_train, X_test, y_train, y_test, k)
            elif algorithm == 'naive':
                result = run_naive_bayes(X_train, X_test, y_train, y_test)
            elif algorithm == 'decision':
                result = run_decision_tree(X_train, X_test, y_train, y_test)
            else:
                return jsonify({'error': 'Invalid algorithm'}), 400
        else:
            if not features:
                features = df.select_dtypes(include=[np.number]).columns.tolist()

            if not features:
                return jsonify({'error': 'No numeric columns available for clustering'}), 400

            X = df[features]
            scaler = StandardScaler()
            X_scaled = scaler.fit_transform(X)
            n_clusters = params.get('n_clusters', 3)
            result = run_kmeans(X_scaled, n_clusters)

        return jsonify(result)

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/dataset-info')
def dataset_info():
    global current_df

    if current_df is None:
        return jsonify({
            'numeric_columns': [],
            'categorical_columns': [],
            'all_columns': []
        })

    numeric_cols = current_df.select_dtypes(include=[np.number]).columns.tolist()
    categorical_cols = current_df.select_dtypes(exclude=[np.number]).columns.tolist()

    return jsonify({
        'numeric_columns': numeric_cols,
        'categorical_columns': categorical_cols,
        'all_columns': current_df.columns.tolist(),
        'unique_counts': {col: int(current_df[col].nunique(dropna=True)) for col in current_df.columns},
        'preview': current_df.head(10).fillna('').to_dict(orient='records')
    })


@app.route('/download-refined')
def download_refined():
    global current_df

    if current_df is None:
        return jsonify({'error': 'No dataset uploaded'}), 400

    refined_df = preprocess_dataframe(current_df)
    csv_buffer = BytesIO()
    refined_df.to_csv(csv_buffer, index=False)
    csv_buffer.seek(0)

    return send_file(
        csv_buffer,
        mimetype='text/csv',
        as_attachment=True,
        download_name='refined_data.csv'
    )


# -----------------------------
# Run Application
# -----------------------------
if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=7860,
        debug=True
    )