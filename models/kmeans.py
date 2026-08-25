import numpy as np
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

from models.utils import to_native


def run_kmeans(X, n_clusters=3):
    n_samples = len(X)
    n_clusters = max(2, min(int(n_clusters), n_samples))
    model = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    labels = model.fit_predict(X)

    unique_labels = np.unique(labels)
    score = float(silhouette_score(X, labels)) if len(unique_labels) > 1 and n_samples > n_clusters else 0.0

    points = np.asarray(X)
    plot_x = points[:, 0].tolist() if points.ndim == 2 and points.shape[1] >= 1 else []
    plot_y = points[:, 1].tolist() if points.ndim == 2 and points.shape[1] >= 2 else [0] * len(plot_x)

    return to_native({
        "clusters": int(n_clusters),
        "labels": labels.tolist(),
        "centers": model.cluster_centers_.tolist(),
        "silhouette_score": score,
        "inertia": float(model.inertia_),
        "plot_x": plot_x,
        "plot_y": plot_y,
    })
