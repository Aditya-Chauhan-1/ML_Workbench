import numpy as np
import pandas as pd
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split


def run_knn(X_train, X_test, y_train, y_test, k=3):
    model = KNeighborsClassifier(n_neighbors=k)
    model.fit(X_train, y_train)
    predictions = model.predict(X_test)

    return {
        "accuracy": float(accuracy_score(y_test, predictions)),
        "actual": y_test.tolist(),
        "predicted": predictions.tolist(),
        "k": int(k),
        "classes": sorted(np.unique(np.concatenate([y_train, y_test])).tolist()),
    }
