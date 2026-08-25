from sklearn.naive_bayes import GaussianNB

from models.utils import classification_results


def run_naive_bayes(X_train, X_test, y_train, y_test):
    model = GaussianNB()
    model.fit(X_train, y_train)
    predictions = model.predict(X_test)
    scores = model.predict_proba(X_test)
    return classification_results(y_test, predictions, y_score=scores, class_order=model.classes_)
