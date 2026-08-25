from sklearn.linear_model import LogisticRegression

from models.utils import classification_results


def run_logistic_regression(X_train, X_test, y_train, y_test):
    model = LogisticRegression(max_iter=2000, solver="lbfgs")
    model.fit(X_train, y_train)
    predictions = model.predict(X_test)
    scores = model.predict_proba(X_test) if hasattr(model, "predict_proba") else None
    return classification_results(y_test, predictions, y_score=scores, class_order=model.classes_)
