from sklearn.neighbors import KNeighborsClassifier

from models.utils import classification_results


def run_knn(X_train, X_test, y_train, y_test, k=3):
    n_train = len(X_train)
    k = max(1, min(int(k), n_train))
    model = KNeighborsClassifier(n_neighbors=k)
    model.fit(X_train, y_train)
    predictions = model.predict(X_test)
    scores = model.predict_proba(X_test)
    return classification_results(y_test, predictions, extra={"k": k}, y_score=scores, class_order=model.classes_)
