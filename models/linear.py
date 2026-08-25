import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

from models.utils import to_native


def run_linear_regression(X_train, X_test, y_train, y_test, feature_names=None):
    model = LinearRegression()
    model.fit(X_train, y_train)
    predictions = model.predict(X_test)

    mse = mean_squared_error(y_test, predictions)
    names = feature_names or [f"feature_{i}" for i in range(len(model.coef_))]

    return to_native({
        "r2": float(r2_score(y_test, predictions)),
        "mae": float(mean_absolute_error(y_test, predictions)),
        "mse": float(mse),
        "rmse": float(np.sqrt(mse)),
        "actual": np.asarray(y_test).tolist(),
        "predicted": predictions.tolist(),
        "coefficients": dict(zip(names, np.asarray(model.coef_).tolist())),
        "intercept": float(model.intercept_),
    })
