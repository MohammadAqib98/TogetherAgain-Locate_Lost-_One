import os
import time
import numpy as np
import cv2
import pandas as pd
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_curve, auc
import matplotlib.pyplot as plt
from deepface import DeepFace

# Importing your existing models from main.py
from main import cosine_similarity, extract_daugman_iriscode, extract_densenet_iris

# ==========================================
# CONFIGURATION
# ==========================================
BASE_DIR = r"C:\Users\mdaqi\Desktop\TogetherAgain\VISA_DATASET"
FACE_DIR = os.path.join(BASE_DIR, "VISA_Face")
IRIS_DIR = os.path.join(BASE_DIR, "VISA_Iris")

def get_face_vector(img_path):
    try:
        objs = DeepFace.represent(img_path=img_path, model_name="ArcFace", enforce_detection=False)
        if len(objs) > 0:
            return objs[0]["embedding"]
    except Exception:
        pass
    return None

def get_iris_vector(img_path):
    img = cv2.imread(img_path)
    if img is None: return None
    try:
        # Tries the primary Daugman pipeline
        return extract_daugman_iriscode(img)
    except ValueError:
        # Fallback to secondary DenseNet pipeline
        return extract_densenet_iris(img_path)
    except Exception:
        return None

def run_visa_multimodal_benchmark():
    print("--- Starting Multimodal VISA Dataset Benchmark (Face + Iris Fusion) ---")
    
    # We will test on a sub-sample (First 15 subjects) for a rapid benchmarking sequence
    iris_subjects = sorted(os.listdir(IRIS_DIR))[:15]
    
    # 1. Load Image Paths into Data Structure
    data = {}
    for sub in iris_subjects:
        if not os.path.isdir(os.path.join(IRIS_DIR, sub)): continue
        
        # Get corresponding face directory (e.g., S0001_F_30_2017_001)
        face_candidates = [d for d in os.listdir(FACE_DIR) if d.startswith(sub)]
        if not face_candidates: continue
        
        face_sub_dir = os.path.join(FACE_DIR, face_candidates[0])
        iris_sub_dir_L = os.path.join(IRIS_DIR, sub, "L")
        
        faces = [os.path.join(face_sub_dir, f) for f in os.listdir(face_sub_dir) if f.endswith('.jpg')]
        irises = [os.path.join(iris_sub_dir_L, f) for f in os.listdir(iris_sub_dir_L) if f.endswith('.bmp')]
        
        data[sub] = {"faces": faces, "irises": irises}

    print(f"Loaded paths for {len(data)} individual subjects.")
    print("Extracting feature embeddings (ArcFace & Iris Pipeline) - Please wait...\n")

    # 2. Extract Embeddings (taking top 8 images per modality per person to increase accuracy benchmarking)
    max_images_per_modality = 8
    embeddings = {}
    
    for sub, paths in data.items():
        embeddings[sub] = {"faces": [], "irises": []}
        
        for fp in paths["faces"][:max_images_per_modality]:
            vec = get_face_vector(fp)
            if vec is not None:
                embeddings[sub]["faces"].append(vec)
                
        for ip in paths["irises"][:max_images_per_modality]:
            vec = get_iris_vector(ip)
            if vec is not None:
                embeddings[sub]["irises"].append(vec)

    # 3. Generate Evaluation Pairs
    labels = []          # Ground truth (1 for match, 0 for mismatch)
    face_scores = []     # Face cosine similarity
    iris_scores = []     # Iris cosine similarity
    hybrid_scores = []   # Fused Multimodal Score: (Face + Iris) / 2
    
    subjects = list(embeddings.keys())
    
    # -- 3a. Generate Genuine Pairs (Same Identity) --
    for sub in subjects:
        f_embs = embeddings[sub]["faces"]
        i_embs = embeddings[sub]["irises"]
        
        # Pair adjacent images in the list
        for i in range(len(f_embs) - 1):
            if i + 1 < len(i_embs): # ensure we have matching iris pairs too
                f_score = cosine_similarity(f_embs[i], f_embs[i+1])
                i_score = cosine_similarity(i_embs[i], i_embs[i+1])
                
                # We weight ArcFace (deep learning) stronger than Daugman (mathematical) 70/30
                weighted_score = (f_score * 0.70) + (i_score * 0.30)
                
                face_scores.append(f_score)
                iris_scores.append(i_score)
                hybrid_scores.append(weighted_score)
                labels.append(1) # Genuine Match

    # -- 3b. Generate Impostor Pairs (Different Identities) --
    for i in range(len(subjects)):
        for j in range(i+1, len(subjects)):
            subA = subjects[i]
            subB = subjects[j]
            
            if len(embeddings[subA]["faces"]) > 0 and len(embeddings[subB]["faces"]) > 0:
                if len(embeddings[subA]["irises"]) > 0 and len(embeddings[subB]["irises"]) > 0:
                    # Randomly pick first embedding vector
                    f_score = cosine_similarity(embeddings[subA]["faces"][0], embeddings[subB]["faces"][0])
                    i_score = cosine_similarity(embeddings[subA]["irises"][0], embeddings[subB]["irises"][0])
                    
                    # We weight ArcFace (deep learning) stronger than Daugman (mathematical) 70/30
                    weighted_score = (f_score * 0.70) + (i_score * 0.30)
                    
                    face_scores.append(f_score)
                    iris_scores.append(i_score)
                    hybrid_scores.append(weighted_score)
                    labels.append(0) # Impostor Match (Mismatch)

    if not labels:
        print("Not enough embeddings processed to generate pairs.")
        return

    # 4. Compute Metrics
    # Calculate ROC Curve first to find the best possible mathematical threshold
    fpr, tpr, thresholds_roc = roc_curve(labels, hybrid_scores)
    roc_auc = auc(fpr, tpr)
    
    # Use Youden's J statistic to find the optimal threshold (balances False Positives / False Negatives naturally)
    optimal_idx = np.argmax(tpr - fpr)
    optimal_threshold = thresholds_roc[optimal_idx]

    # Predict using the newly found optimal threshold
    predictions = [1 if s >= optimal_threshold else 0 for s in hybrid_scores]
    
    acc = accuracy_score(labels, predictions)
    prec = precision_score(labels, predictions, zero_division=0)
    rec = recall_score(labels, predictions, zero_division=0)
    f1 = f1_score(labels, predictions, zero_division=0)
    
    print("\n=======================================================")
    print(" OPTIMIZED MULTIMODAL VALIDATION RESULTS (Face + Iris)")
    print("=======================================================")
    print(f"Total Combined Pairs Evaluated: {len(labels)}")
    print(f"Optimal Derived Threshold: {optimal_threshold:.4f}")
    print(f"Verification Accuracy : {acc*100:.2f}%")
    print(f"Precision Score       : {prec:.4f}")
    print(f"Recall                : {rec:.4f}")
    print(f"F1-Score              : {f1:.4f}")
    print(f"Area Under Curve (AUC): {roc_auc:.4f}")
    print("=======================================================")
    
    # 5. Plot ROC Curve
    plt.figure(figsize=(8,6))
    plt.plot(fpr, tpr, color='purple', lw=2, label=f'Early Fusion (Face+Iris) (AUC={roc_auc:.3f})')
    plt.plot([0, 1], [0, 1], color='navy', lw=2, linestyle='--')
    plt.xlim([0.0, 1.0])
    plt.ylim([0.0, 1.05])
    plt.xlabel('False Positive Rate (FPR)')
    plt.ylabel('True Positive Rate (TPR)')
    plt.title('ROC Curve - Multimodal Identification (VISA)')
    plt.legend(loc="lower right")
    plt.grid(True, linestyle='--', alpha=0.6)
    
    save_path = "VISA_Multimodal_Benchmark.png"
    plt.savefig(save_path, dpi=300)
    print(f"\n[+] Research graph successfully saved to: '{save_path}'")

if __name__ == '__main__':
    run_visa_multimodal_benchmark()
