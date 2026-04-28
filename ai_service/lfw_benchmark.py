import os
import time
import numpy as np
import pandas as pd
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_curve, auc
import matplotlib.pyplot as plt
from deepface import DeepFace
from main import cosine_similarity  # Assuming lfw_benchmark.py is in ai_service with main.py

# ==========================================
# 1. LFW CONFIGURATION
# ==========================================
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LFW_ROOT = os.path.join(PROJECT_ROOT, 'LFW_DATASET')
# Kaggle extracts LFW into a double-nested lfw-deepfunneled folder
LFW_IMAGES = os.path.join(LFW_ROOT, 'lfw-deepfunneled', 'lfw-deepfunneled')
MATCH_CSV = os.path.join(LFW_ROOT, 'matchpairsDevTest.csv')
MISMATCH_CSV = os.path.join(LFW_ROOT, 'mismatchpairsDevTest.csv')

def get_lfw_path(name, num):
    """LFW formats images as Name/Name_0001.jpg"""
    filename = f"{name}_{str(num).zfill(4)}.jpg"
    return os.path.join(LFW_IMAGES, name, filename)

def extract_vector(img_path):
    try:
        objs = DeepFace.represent(img_path=img_path, model_name="ArcFace", enforce_detection=False)
        if len(objs) > 0:
            return objs[0]["embedding"]
    except:
        pass
    return None

def run_lfw_evaluation():
    print("--- Starting LFW Standardized Face Evaluation ---")
    
    if not os.path.exists(MATCH_CSV) or not os.path.exists(MISMATCH_CSV):
        print("LFW CSV files not found. Ensure you are in the correct directory.")
        return

    # Load pairs
    match_df = pd.read_csv(MATCH_CSV)
    mismatch_df = pd.read_csv(MISMATCH_CSV)
    
    scores = []
    labels = []
    
    print(f"Processing {len(match_df)} Genuine Match pairs...")
    for index, row in match_df.iterrows():
        name = row['name']
        path1 = get_lfw_path(name, row['imagenum1'])
        path2 = get_lfw_path(name, row['imagenum2'])
        
        vec1 = extract_vector(path1)
        vec2 = extract_vector(path2)
        
        if vec1 and vec2:
            score = cosine_similarity(vec1, vec2)
            scores.append(score)
            labels.append(1) # 1 = Genuine Match

    print(f"Processing {len(mismatch_df)} Imposter Match pairs...")
    # Fix the generic column names depending on how pandas read it. 
    # Mismatch CSV usually is: name,imagenum1,name.1,imagenum2
    mismatch_cols = mismatch_df.columns
    for index, row in mismatch_df.iterrows():
        name1 = row[mismatch_cols[0]]
        num1 = row[mismatch_cols[1]]
        name2 = row[mismatch_cols[2]]
        num2 = row[mismatch_cols[3]]
        
        path1 = get_lfw_path(name1, num1)
        path2 = get_lfw_path(name2, num2)
        
        vec1 = extract_vector(path1)
        vec2 = extract_vector(path2)
        
        if vec1 and vec2:
            score = cosine_similarity(vec1, vec2)
            scores.append(score)
            labels.append(0) # 0 = Imposter

    if not scores:
        print("No valid scores computed. Check image paths.")
        return

    # Calculate standard academic parameters
    threshold = 0.70 
    predictions = [1 if s >= threshold else 0 for s in scores]
    
    acc = accuracy_score(labels, predictions)
    prec = precision_score(labels, predictions, zero_division=0)
    rec = recall_score(labels, predictions, zero_division=0)
    f1 = f1_score(labels, predictions, zero_division=0)
    
    fpr, tpr, thresholds = roc_curve(labels, scores)
    roc_auc = auc(fpr, tpr)
    
    print(f"\n--- LFW Official Benchmark Parameters ---")
    print(f"Total Paris Analyzed: {len(scores)}")
    print(f"Accuracy: {acc:.4f} | Precision: {prec:.4f} | Recall: {rec:.4f} | F1-Score: {f1:.4f}")
    print(f"Area Under Curve (AUC): {roc_auc:.4f}")
    
    # Save ROC Curve
    plt.figure(figsize=(8, 6))
    plt.plot(fpr, tpr, color='darkorange', lw=2, label=f'ArcFace on LFW (AUC = {roc_auc:.3f})')
    plt.plot([0, 1], [0, 1], color='navy', lw=2, linestyle='--')
    plt.xlim([0.0, 1.0])
    plt.ylim([0.0, 1.05])
    plt.xlabel('False Positive Rate (FPR)')
    plt.ylabel('True Positive Rate (TPR)')
    plt.title('ROC - Labeled Faces in the Wild (LFW)')
    plt.legend(loc="lower right")
    
    plt.savefig('ArcFace_LFW_Benchmark.png', dpi=300)
    print("Saved graph to 'ArcFace_LFW_Benchmark.png'")

if __name__ == "__main__":
    run_lfw_evaluation()
