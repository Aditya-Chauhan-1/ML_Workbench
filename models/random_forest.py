from sklearn.ensemble import RandomForestClassifier

from models.utils import classification_results


def run_random_forest(X_train, X_test, y_train, y_test, feature_names=None):
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)
    predictions = model.predict(X_test)
    names = feature_names or [f"feature_{i}" for i in range(len(model.feature_importances_))]
    extra = {
        "feature_importances": dict(zip(names, [float(v) for v in model.feature_importances_]))
    }
    return classification_results(
        y_test, predictions, extra=extra, y_score=model.predict_proba(X_test), class_order=model.classes_
    )
