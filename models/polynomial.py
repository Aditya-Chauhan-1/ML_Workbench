import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.preprocessing import PolynomialFeatures

from models.utils import to_native


def run_polynomial_regression(X_train, X_test, y_train, y_test, degree=2):
    degree = max(2, min(int(degree), 5))
    poly = PolynomialFeatures(degree=degree, include_bias=False)
    X_train_poly = poly.fit_transform(X_train)
    X_test_poly = poly.transform(X_test)

    model = LinearRegression()
    model.fit(X_train_poly, y_train)
    predictions = model.predict(X_test_poly)

    mse = mean_squared_error(y_test, predictions)

    return to_native({
        "r2": float(r2_score(y_test, predictions)),
        "mae": float(mean_absolute_error(y_test, predictions)),
        "mse": float(mse),
        "rmse": float(np.sqrt(mse)),
        "degree": int(degree),
        "actual": np.asarray(y_test).tolist(),
        "predicted": predictions.tolist(),
    })
