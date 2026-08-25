from flask import Flask, render_template, request, jsonify, send_file
import os
import pandas as pd
import numpy as np
from io import BytesIO
from pandas.api.types import is_numeric_dtype
from werkzeug.utils import secure_filename
from sklearn.datasets import load_diabetes, load_iris, make_blobs

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.impute import SimpleImputer

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.impute import SimpleImputer

from models.linear import run_linear_regression
from models.polynomial import run_polynomial_regression
from models.logistic import run_logistic_regression
from models.knn import run_knn
from models.naive import run_naive_bayes
from models.decision import run_decision_tree
from models.random_forest import run_random_forest
from models.svm import run_svm
from models.kmeans import run_kmeans
from models.utils import to_native

app = Flask(__name__)

UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'csv'}
REGRESSION_ALGORITHMS = {'linear', 'polynomial'}
CLASSIFICATION_ALGORITHMS = {'logistic', 'knn', 'naive', 'decision', 'random_forest', 'svm'}
SCALE_ALGORITHMS = {'linear', 'polynomial', 'logistic', 'knn', 'svm'}

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

current_df = None


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def preprocess_dataframe(df, keep_labels=None):
    processed_df = df.copy()
    keep_labels = set(keep_labels or [])
    processed_df = processed_df.drop_duplicates().reset_index(drop=True)
    processed_df = processed_df.drop(columns=[col for col in processed_df.columns if processed_df[col].isna().all()])

    for col in processed_df.columns:
        if is_numeric_dtype(processed_df[col]):
            processed_df[col] = pd.to_numeric(processed_df[col], errors='coerce')
            imputer = SimpleImputer(strategy='median')
            processed_df[col] = imputer.fit_transform(processed_df[[col]]).ravel()
            if col in keep_labels:
                processed_df[col] = processed_df[col].round().astype(int).astype(str)
        else:
            processed_df[col] = processed_df[col].astype(str)
            processed_df[col] = processed_df[col].replace({'nan': np.nan, 'None': np.nan, '': np.nan})
            imputer = SimpleImputer(strategy='most_frequent')
            processed_df[col] = imputer.fit_transform(processed_df[[col]]).ravel()
            if col in keep_labels:
                processed_df[col] = processed_df[col].astype(str)
            else:
                encoder = LabelEncoder()
                processed_df[col] = encoder.fit_transform(processed_df[col].astype(str))

    return processed_df


def can_stratify(y):
    counts = pd.Series(y).value_counts()
    return len(counts) >= 2 and counts.min() >= 2


def dataset_payload(df):
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    categorical_cols = df.select_dtypes(exclude=[np.number]).columns.tolist()
    return to_native({
        'rows': int(df.shape[0]),
        'columns': int(df.shape[1]),
        'missing_values': int(df.isnull().sum().sum()),
        'column_names': df.columns.tolist(),
        'numeric_columns': numeric_cols,
        'categorical_columns': categorical_cols,
        'all_columns': df.columns.tolist(),
        'unique_counts': {col: int(df[col].nunique(dropna=True)) for col in df.columns},
        'preview': df.head(300).fillna('').to_dict(orient='records'),
        'dtypes': {col: str(dtype) for col, dtype in df.dtypes.items()},
    })


def execute_algorithm(algorithm, target, features, params):
    keep_labels = [target] if algorithm in CLASSIFICATION_ALGORITHMS and target else []
    df = preprocess_dataframe(current_df, keep_labels=keep_labels)
    if df.empty or len(df) < 4:
        raise ValueError('Not enough rows to train a model. Upload a larger dataset.')

    if algorithm == 'kmeans':
        features = [col for col in features if col in df.columns] or df.columns.tolist()
        if not features:
            raise ValueError('No feature columns available for clustering')
        X = df[features]
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)
        result = run_kmeans(X_scaled, params.get('n_clusters', 3))
        result['feature_names'] = features
        result['algorithm'] = algorithm
        return result

    if target not in df.columns:
        raise ValueError('Invalid target column')

    features = [col for col in features if col in df.columns and col != target]
    if not features:
        features = [col for col in df.columns if col != target]
    if not features:
        raise ValueError('No feature columns available')

    X = df[features]
    y = df[target]

    if algorithm in CLASSIFICATION_ALGORITHMS:
        if y.nunique() < 2:
            raise ValueError('Classification target must have at least 2 classes.')
        if y.nunique() > 20:
            raise ValueError('Target looks continuous. Use a Regression algorithm instead.')
        y = y.astype(str)
    elif algorithm in REGRESSION_ALGORITHMS:
        y = pd.to_numeric(y, errors='coerce')
        if y.isna().all():
            raise ValueError('Regression target must be numeric.')
        y = y.fillna(y.median())
    else:
        raise ValueError('Invalid algorithm')

    split_kwargs = {'test_size': 0.2, 'random_state': 42}
    if algorithm in CLASSIFICATION_ALGORITHMS and can_stratify(y):
        split_kwargs['stratify'] = y

    X_train, X_test, y_train, y_test = train_test_split(X, y, **split_kwargs)

    if algorithm in SCALE_ALGORITHMS:
        scaler = StandardScaler()
        X_train = scaler.fit_transform(X_train)
        X_test = scaler.transform(X_test)

    if algorithm == 'linear':
        result = run_linear_regression(X_train, X_test, y_train, y_test, features)
    elif algorithm == 'polynomial':
        result = run_polynomial_regression(X_train, X_test, y_train, y_test, params.get('degree', 2))
    elif algorithm == 'logistic':
        result = run_logistic_regression(X_train, X_test, y_train, y_test)
    elif algorithm == 'knn':
        result = run_knn(X_train, X_test, y_train, y_test, params.get('k', 3))
    elif algorithm == 'naive':
        result = run_naive_bayes(X_train, X_test, y_train, y_test)
    elif algorithm == 'decision':
        result = run_decision_tree(X_train, X_test, y_train, y_test, features)
    elif algorithm == 'random_forest':
        result = run_random_forest(X_train, X_test, y_train, y_test, features)
    elif algorithm == 'svm':
        result = run_svm(X_train, X_test, y_train, y_test)
    else:
        raise ValueError('Invalid algorithm')

    result['algorithm'] = algorithm
    result['target'] = target
    result['features'] = features
    return result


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
        filename = secure_filename(file.filename) or 'dataset.csv'
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)

        try:
            df = pd.read_csv(filepath)
            if df.empty:
                return jsonify({'error': 'The CSV file is empty'}), 400
            current_df = df
            return jsonify(dataset_payload(df))
        except Exception as e:
            return jsonify({'error': str(e)}), 500

    return jsonify({'error': 'Only CSV files are allowed'}), 400


@app.route('/analyze', methods=['POST'])
def analyze():
    global current_df

    if current_df is None:
        return jsonify({'error': 'No dataset uploaded'}), 400

    data = request.get_json(silent=True) or {}
    algorithm = (data.get('algorithm') or '').strip()
    target = data.get('target')
    features = data.get('features') or []
    params = data.get('params') or {}

    if not algorithm:
        return jsonify({'error': 'Algorithm is required'}), 400

    try:
        result = execute_algorithm(algorithm, target, features, params)
        return jsonify(to_native(result))
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/dataset-info')
def dataset_info():
    global current_df

    if current_df is None:
        return jsonify({
            'numeric_columns': [],
            'categorical_columns': [],
            'all_columns': [],
            'unique_counts': {},
            'preview': [],
            'rows': 0,
            'columns': 0,
            'missing_values': 0,
        })

    return jsonify(dataset_payload(current_df))


@app.route('/sample/<kind>', methods=['GET', 'POST'])
def load_sample(kind):
    global current_df
    kind = (kind or '').strip().lower()

    try:
        if kind in ('classification', 'iris'):
            iris = load_iris(as_frame=True)
            df = iris.frame.rename(columns={'target': 'species'})
            df['species'] = df['species'].map({0: 'setosa', 1: 'versicolor', 2: 'virginica'})
        elif kind in ('regression', 'diabetes'):
            diabetes = load_diabetes(as_frame=True)
            df = diabetes.frame.rename(columns={'target': 'disease_progression'})
        elif kind in ('clustering', 'blobs'):
            X, _ = make_blobs(n_samples=180, centers=3, n_features=2, random_state=42)
            df = pd.DataFrame(X, columns=['x', 'y'])
        else:
            return jsonify({'error': 'Unknown sample. Use classification, regression, or clustering.'}), 400

        current_df = df
        payload = dataset_payload(df)
        payload['sample'] = kind
        return jsonify(payload)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/compare', methods=['POST'])
def compare_models():
    global current_df
    if current_df is None:
        return jsonify({'error': 'No dataset uploaded'}), 400

    data = request.get_json(silent=True) or {}
    task = (data.get('task') or '').strip().lower()
    target = data.get('target')
    features = data.get('features') or []
    params = data.get('params') or {}

    if task == 'classification':
        algorithms = ['logistic', 'knn', 'naive', 'decision', 'random_forest', 'svm']
    elif task == 'regression':
        algorithms = ['linear', 'polynomial']
    else:
        return jsonify({'error': 'Task must be classification or regression'}), 400

    rows = []
    for algorithm in algorithms:
        try:
            result = execute_algorithm(algorithm, target, features, params)
            row = {'algorithm': algorithm, 'error': None}
            if task == 'classification':
                row.update({
                    'accuracy': result.get('accuracy'),
                    'precision': result.get('precision'),
                    'recall': result.get('recall'),
                    'f1': result.get('f1'),
                    'roc_auc': result.get('roc_auc'),
                })
            else:
                row.update({
                    'r2': result.get('r2'),
                    'mae': result.get('mae'),
                    'mse': result.get('mse'),
                    'rmse': result.get('rmse'),
                })
            rows.append(row)
        except Exception as e:
            rows.append({'algorithm': algorithm, 'error': str(e)})

    return jsonify(to_native({'task': task, 'models': rows}))


@app.route('/download-refined')
def download_refined():
    global current_df

    if current_df is None:
        return jsonify({'error': 'No dataset uploaded'}), 400

    refined_df = preprocess_dataframe(current_df)
    csv_buffer = BytesIO(refined_df.to_csv(index=False).encode('utf-8'))
    csv_buffer.seek(0)

    return send_file(
        csv_buffer,
        mimetype='text/csv',
        as_attachment=True,
        download_name='refined_data.csv'
    )


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
