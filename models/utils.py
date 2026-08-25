import numpy as np
import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
    roc_curve,
)


def to_native(obj):
    if isinstance(obj, dict):
        return {str(key): to_native(value) for key, value in obj.items()}
    if isinstance(obj, (list, tuple)):
        return [to_native(value) for value in obj]
    if isinstance(obj, np.ndarray):
        return to_native(obj.tolist())
    if isinstance(obj, np.generic):
        value = obj.item()
        return to_native(value)
    if isinstance(obj, (pd.Series, pd.Index)):
        return to_native(obj.tolist())
    if isinstance(obj, float) and (np.isnan(obj) or np.isinf(obj)):
        return None
    return obj


def classification_results(y_test, predictions, extra=None, y_score=None, class_order=None):
    y_true = np.array(y_test)
    y_pred = np.array(predictions)
    labels = sorted(np.unique(np.concatenate([y_true, y_pred])), key=str)

    payload = {
        "accuracy": float(accuracy_score(y_true, y_pred)),
        "precision": float(precision_score(y_true, y_pred, average="weighted", zero_division=0)),
        "recall": float(recall_score(y_true, y_pred, average="weighted", zero_division=0)),
        "f1": float(f1_score(y_true, y_pred, average="weighted", zero_division=0)),
        "classification_report": classification_report(
            y_true,
            y_pred,
            labels=labels,
            output_dict=True,
            zero_division=0,
        ),
        "confusion_matrix": confusion_matrix(y_true, y_pred, labels=labels).tolist(),
        "actual": y_true.tolist(),
        "predicted": y_pred.tolist(),
        "classes": labels,
    }

    if y_score is not None and len(np.unique(y_true)) == 2:
        scores = np.asarray(y_score)
        order = [str(c) for c in (class_order if class_order is not None else labels)]
        pos_label = order[-1]
        y_bin = (np.array(y_true).astype(str) == pos_label).astype(int)
        if scores.ndim == 2:
            pos_index = order.index(pos_label) if pos_label in order else scores.shape[1] - 1
            pos_index = min(pos_index, scores.shape[1] - 1)
            scores = scores[:, pos_index]
        try:
            payload["roc_auc"] = float(roc_auc_score(y_bin, scores))
            fpr, tpr, _ = roc_curve(y_bin, scores)
            payload["roc_fpr"] = [float(v) for v in fpr]
            payload["roc_tpr"] = [float(v) for v in tpr]
        except Exception:
            payload["roc_auc"] = None

    if extra:
        payload.update(extra)
    return to_native(payload)
