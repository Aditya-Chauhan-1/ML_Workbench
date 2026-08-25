import numpy as np
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score


def run_kmeans(X, n_clusters=3):
    model = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    labels = model.fit_predict(X)

    score = silhouette_score(X, labels) if len(np.unique(labels)) > 1 else 0.0

    return {
        "clusters": int(n_clusters),
        "labels": labels.tolist(),
        "centers": model.cluster_centers_.tolist(),
        "silhouette_score": float(score),
        "inertia": float(model.inertia_),
    }
