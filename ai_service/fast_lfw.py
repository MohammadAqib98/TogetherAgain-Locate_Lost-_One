import os
import pandas as pd
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_curve, auc
import matplotlib.pyplot as plt
from deepface import DeepFace
from main import cosine_similarity 

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LFW_ROOT = os.path.join(PROJECT_ROOT, 'LFW_DATASET')
LFW_IMAGES = os.path.join(LFW_ROOT, 'lfw-deepfunneled', 'lfw-deepfunneled')
MATCH_CSV = os.path.join(LFW_ROOT, 'matchpairsDevTest.csv')
MISMATCH_CSV = os.path.join(LFW_ROOT, 'mismatchpairsDevTest.csv')

def get_lfw_path(name, num):
    return os.path.join(LFW_IMAGES, name, f"{name}_{str(num).zfill(4)}.jpg")

def extract_vector(path):
    try:
        objs = DeepFace.represent(img_path=path, model_name="ArcFace", enforce_detection=False)
        if objs: return objs[0]["embedding"]
    except: pass
    return None

print("Running RAPID LFW Evaluation (20 Pairs) for Instant Feedback...")
match_df = pd.read_csv(MATCH_CSV).head(10)
mismatch_df = pd.read_csv(MISMATCH_CSV).head(10)

scores, labels = [], []

for _, row in match_df.iterrows():
    p1, p2 = get_lfw_path(row['name'], row['imagenum1']), get_lfw_path(row['name'], row['imagenum2'])
    v1, v2 = extract_vector(p1), extract_vector(p2)
    if v1 and v2: 
        scores.append(cosine_similarity(v1, v2))
        labels.append(1)

mismatch_cols = mismatch_df.columns
for _, row in mismatch_df.iterrows():
    p1 = get_lfw_path(row[mismatch_cols[0]], row[mismatch_cols[1]])
    p2 = get_lfw_path(row[mismatch_cols[2]], row[mismatch_cols[3]])
    v1, v2 = extract_vector(p1), extract_vector(p2)
    if v1 and v2:
        scores.append(cosine_similarity(v1, v2))
        labels.append(0)

if scores:
    predictions = [1 if s >= 0.70 else 0 for s in scores]
    acc = accuracy_score(labels, predictions)
    fpr, tpr, _ = roc_curve(labels, scores)
    roc_auc = auc(fpr, tpr)
    print("\n--- RAPID LFW EXCLUSIVE SCORE ---")
    print(f"Accuracy: {acc:.4f} | AUC: {roc_auc:.4f}")
else:
    print("Failed to score image paths.")
