import pandas as pd
import numpy as np

from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    r2_score,
    mean_absolute_error,
    mean_squared_error
)


def run_linear_regression(df, target, features, params=None):

    if params is None:
        params = {}

    X = df[features]
    y = df[target]

    X = X.fillna(X.mean(numeric_only=True))
    y = y.fillna(y.mean())

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42
    )

    model = LinearRegression()
    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    mse = mean_squared_error(y_test, predictions)

    return {
        "r2": float(r2_score(y_test, predictions)),
        "mae": float(mean_absolute_error(y_test, predictions)),
        "mse": float(mse),
        "rmse": float(np.sqrt(mse)),
        "actual": y_test.tolist(),
        "predicted": predictions.tolist(),
        "coefficients": dict(zip(features, model.coef_.tolist())),
        "intercept": float(model.intercept_)
    }