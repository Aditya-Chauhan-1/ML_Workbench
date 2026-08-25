import numpy as np
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score


def run_decision_tree(X_train, X_test, y_train, y_test):
    model = DecisionTreeClassifier(random_state=42)
    model.fit(X_train, y_train)
    predictions = model.predict(X_test)

    return {
        "accuracy": float(accuracy_score(y_test, predictions)),
        "actual": y_test.tolist(),
        "predicted": predictions.tolist(),
        "classes": sorted(np.unique(np.concatenate([y_train, y_test])).tolist()),
        "feature_importances": [float(value) for value in model.feature_importances_],
    }
