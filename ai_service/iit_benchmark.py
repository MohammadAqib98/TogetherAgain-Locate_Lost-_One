import os
import time
import numpy as np
import pandas as pd
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_curve, auc
import cv2
from main import cosine_similarity, extract_daugman_iriscode, extract_densenet_iris

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
IIT_ROOT = os.path.join(PROJECT_ROOT, 'IITD_database')

print("--- Running Rapid Dual-Iris Evaluation on IIT Delhi Database ---")

db = []
daugman_count = 0
densenet_count = 0

# Limit to first 20 subjects for a rapid terminal test
people = sorted([d for d in os.listdir(IIT_ROOT) if d.isdigit()])[:20]

for person in people:
    person_dir = os.path.join(IIT_ROOT, person)
    for img_name in os.listdir(person_dir):
        if not img_name.endswith('.bmp'): continue
        
        img_path = os.path.join(person_dir, img_name)
        img = cv2.imread(img_path)
        if img is None: continue
            
        try:
            start_time = time.time()
            try:
                # Primary: Daugman
                embedding = extract_daugman_iriscode(img)
                engine = "daugman"
                daugman_count += 1
            except ValueError:
                # Fallback: DenseNet
                embedding = extract_densenet_iris(img_path)
                engine = "densenet"
                densenet_count += 1
                
            db.append({
                "person_id": person,
                "eye_side": "L" if "_L" in img_name else "R",
                "img_path": img_path,
                "embedding": embedding,
                "engine": engine
            })
        except Exception as e:
            pass

scores = []
labels = []

# Only compare identical eyes (Left to Left, Right to Right) and same math engines
for i in range(len(db)):
    for j in range(i + 1, len(db)):
        if db[i]["engine"] == db[j]["engine"] and db[i]["eye_side"] == db[j]["eye_side"]:
            is_same_person = (db[i]["person_id"] == db[j]["person_id"])
            score = cosine_similarity(db[i]["embedding"], db[j]["embedding"])
            scores.append(score)
            labels.append(1 if is_same_person else 0)

if not scores:
    print("Not enough pairs.")
else:
    predictions = [1 if s >= 0.50 else 0 for s in scores]
    acc = accuracy_score(labels, predictions)
    fpr, tpr, _ = roc_curve(labels, scores)
    roc_auc = auc(fpr, tpr)
    
    import matplotlib.pyplot as plt

    print(f"\n--- IITD Iris Research Parameters ---")
    print(f"Total Iris Samples Processed (Rapid Set): {len(db)}")
    print(f"Daugman Success Rate (Primary): {(daugman_count/len(db))*100:.1f}%")
    print(f"DenseNet Fallback Activation: {(densenet_count/len(db))*100:.1f}%")
    print(f"Accuracy: {acc:.4f}")
    print(f"Area Under Curve (AUC): {roc_auc:.4f}")

    # Generate the visual ROC curve
    plt.figure(figsize=(8, 6))
    plt.plot(fpr, tpr, color='green', lw=2, label=f'Dual-Iris on IITD (AUC = {roc_auc:.3f})')
    plt.plot([0, 1], [0, 1], color='navy', lw=2, linestyle='--')
    plt.xlim([0.0, 1.0])
    plt.ylim([0.0, 1.05])
    plt.xlabel('False Positive Rate (FPR)')
    plt.ylabel('True Positive Rate (TPR)')
    plt.title('Receiver Operating Characteristic - IIT Delhi Iris')
    plt.legend(loc="lower right")
    
    save_path = 'IITD_Iris_Benchmark.png'
    plt.savefig(save_path, dpi=300)
    print(f"\nSaved graph to '{save_path}'")
