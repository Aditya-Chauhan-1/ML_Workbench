import numpy as np
from sklearn.svm import SVC

from models.utils import classification_results


def run_svm(X_train, X_test, y_train, y_test):
    model = SVC(kernel="rbf", gamma="scale")
    model.fit(X_train, y_train)
    predictions = model.predict(X_test)
    scores = None
    if len(np.unique(y_train)) == 2:
        scores = model.decision_function(X_test)
    return classification_results(y_test, predictions, y_score=scores, class_order=model.classes_)
