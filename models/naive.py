import numpy as np
from sklearn.naive_bayes import GaussianNB
from sklearn.metrics import accuracy_score


def run_naive_bayes(X_train, X_test, y_train, y_test):
    model = GaussianNB()
    model.fit(X_train, y_train)
    predictions = model.predict(X_test)

    return {
        "accuracy": float(accuracy_score(y_test, predictions)),
        "actual": y_test.tolist(),
        "predicted": predictions.tolist(),
        "classes": sorted(np.unique(np.concatenate([y_train, y_test])).tolist()),
    }
