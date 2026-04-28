import os
import time
import numpy as np
import pandas as pd
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_curve, auc
import matplotlib.pyplot as plt

# Import the biometric engines we built natively in main.py
from deepface import DeepFace
from main import cosine_similarity, extract_daugman_iriscode, extract_densenet_iris
import cv2

# ==========================================
# 1. CONFIGURATION
# ==========================================
DATASET_PATH = "./my_paper_dataset"  # Folder containing subfolders of people

def generate_face_metrics(dataset_path):
    """
    Evaluates the ArcFace Facial Recognition component for the research paper.
    Calculates extraction times, precision, accuracy, and ROC characteristics.
    """
    print("--- Running ArcFace Evaluation ---")
    
    # Retrieve all sub-folders (each folder is assumed to be one distinct person)
    people = [d for d in os.listdir(dataset_path) if os.path.isdir(os.path.join(dataset_path, d))]
    
    # ---------------------------------------------------------
    # STEP 1: FEATURE EXTRACTION (Generating the Vectors)
    # ---------------------------------------------------------
    db = [] # This array will hold the embeddings of all images
    for person in people:
        person_dir = os.path.join(dataset_path, person)
        if not os.path.isdir(person_dir): continue
        
        # Iterate over every single image belonging to the current person
        for img_name in os.listdir(person_dir):
            img_path = os.path.join(person_dir, img_name)
            try:
                # Start stopwatch to measure deep learning execution speed
                start_time = time.time()
                
                # Command DeepFace to utilize the ArcFace architecture
                embedding_objs = DeepFace.represent(img_path=img_path, model_name="ArcFace", enforce_detection=False)
                
                # Stop stopwatch 
                exec_time = time.time() - start_time
                
                # Save the created vector alongside its ID and extraction speed
                if len(embedding_objs) > 0:
                    db.append({
                        "person_id": person,
                        "img_path": img_path,
                        "embedding": embedding_objs[0]["embedding"],
                        "extract_time": exec_time
                    })
            except Exception as e:
                pass # Ignore corrupt/unreadable files

    # ---------------------------------------------------------
    # STEP 2: PAIR MATCHING (Genuine vs Imposter Analysis)
    # ---------------------------------------------------------
    scores = []   # Array holding our Cosine Similarity mathematical results
    labels = []   # Array holding the "Ground Truth" (1 if they are actually the same person, 0 if different)
    calculation_times = [] # Speeds for purely cosine calculations
    
    # Compare every single image against every other image in the database (n * (n-1) / 2 comparisons)
    for i in range(len(db)):
        for j in range(i + 1, len(db)):
            # Establish the "Ground Truth" based on directory names
            is_same_person = (db[i]["person_id"] == db[j]["person_id"])
            
            # Use Cosine Similarity to find the mathematical distance between Face I and Face J
            start_time = time.time()
            score = cosine_similarity(db[i]["embedding"], db[j]["embedding"])
            calc_time = time.time() - start_time
            
            scores.append(score)
            labels.append(1 if is_same_person else 0)
            calculation_times.append(calc_time)

    if not scores: return None, None, None

    # ---------------------------------------------------------
    # STEP 3: METRICS CALCULATION (Parameters for the Paper)
    # ---------------------------------------------------------
    # We define a similarity threshold. Any match above 0.70 is predicted as "Genuine Match".
    threshold = 0.70 
    predictions = [1 if s >= threshold else 0 for s in scores]
    
    # Calculate standard academic parameters using scikit-learn
    acc = accuracy_score(labels, predictions) # Overall correctness
    prec = precision_score(labels, predictions, zero_division=0) # Of all positive predictions, how many were right?
    rec = recall_score(labels, predictions, zero_division=0) # Of all true positives, how many did we catch?
    f1 = f1_score(labels, predictions, zero_division=0) # Harmonic mean of Precision and Recall
    
    # Generate the False Positive Rates (fpr) and True Positive Rates (tpr) arrays needed for the ROC Curve plot
    fpr, tpr, thresholds = roc_curve(labels, scores)
    roc_auc = auc(fpr, tpr) # Calculate the exact Area Under the Curve (AUC)
    
    # Calculate average timing parameters
    avg_extract_time = np.mean([item["extract_time"] for item in db])
    avg_match_time = np.mean(calculation_times)

    # Print out results to the terminal
    print(f"\n--- ArcFace Research Parameters ---")
    print(f"Accuracy: {acc:.4f} | Precision: {prec:.4f} | Recall: {rec:.4f} | F1-Score: {f1:.4f}")
    print(f"Area Under Curve (AUC): {roc_auc:.4f}")
    print(f"Avg Feature Extraction Time: {avg_extract_time*1000:.2f} ms")
    print(f"Avg Matching Calculation Time: {avg_match_time*1000:.2f} ms")
    
    # Return curve metrics to be plotted later
    return fpr, tpr, roc_auc


def generate_iris_metrics(dataset_path):
    """
    Evaluates the Dual-Pipeline Iris Recognition component (Daugman primary + DenseNet fallback).
    Tracks fallback rates, precision, accuracy, and ROC characteristics.
    """
    print("\n--- Running Iris Evaluation (Dual-Pipeline) ---")
    
    people = [d for d in os.listdir(dataset_path) if os.path.isdir(os.path.join(dataset_path, d))]
    
    db = [] # Holds Iris vectors
    daugman_count = 0 # Tracks how many times Daugman succeeded
    densenet_count = 0 # Tracks how many times DenseNet was needed
    
    # ---------------------------------------------------------
    # STEP 1: DUAL-PIPELINE EXTRACTION
    # ---------------------------------------------------------
    for person in people:
        person_dir = os.path.join(dataset_path, person)
        if not os.path.isdir(person_dir): continue
        for img_name in os.listdir(person_dir):
            img_path = os.path.join(person_dir, img_name)
            img = cv2.imread(img_path)
            if img is None: continue
                
            try:
                start_time = time.time()
                try:
                    # ATTEMPT 1: Primary Daugman Code Generation
                    embedding = extract_daugman_iriscode(img)
                    engine = "daugman" # Mark vector origin
                    daugman_count += 1
                except ValueError:
                    # ATTEMPT 2: The Daugman algorithm threw a ValueError. 
                    # Initiate DenseNet Fallback Extraction.
                    embedding = extract_densenet_iris(img_path)
                    engine = "densenet" # Mark vector origin
                    densenet_count += 1
                    
                exec_time = time.time() - start_time
                db.append({
                    "person_id": person,
                    "img_path": img_path,
                    "embedding": embedding,
                    "engine": engine, # Storing engine type is critical to prevent cross-math comparison
                    "extract_time": exec_time
                })
            except Exception as e:
                pass # Ignore corrupt/unreadable files

    # ---------------------------------------------------------
    # STEP 2: PAIR MATCHING
    # ---------------------------------------------------------
    scores = []
    labels = []
    calculation_times = []
    
    for i in range(len(db)):
        for j in range(i + 1, len(db)):
            # CRITICAL RULE: A 256-dimensional Daugman code cannot be mathematically
            # compared to a 1000-dimensional DenseNet semantic vector.
            # Thus, we only calculate Similarity scores if both vectors stem from the same engine pipeline!
            if db[i]["engine"] == db[j]["engine"]:
                is_same_person = (db[i]["person_id"] == db[j]["person_id"])
                
                start_time = time.time()
                score = cosine_similarity(db[i]["embedding"], db[j]["embedding"])
                calc_time = time.time() - start_time
                
                scores.append(score)
                labels.append(1 if is_same_person else 0)
                calculation_times.append(calc_time)

    if not scores: 
        print("Not enough valid iris pairs to compute metrics.")
        return None, None, None

    # ---------------------------------------------------------
    # STEP 3: METRICS CALCULATION
    # ---------------------------------------------------------
    threshold = 0.50 # Standard cosine threshold for our mock dataset 
    predictions = [1 if s >= threshold else 0 for s in scores]
    
    # Calculate academic parameters
    acc = accuracy_score(labels, predictions)
    prec = precision_score(labels, predictions, zero_division=0)
    rec = recall_score(labels, predictions, zero_division=0)
    f1 = f1_score(labels, predictions, zero_division=0)
    
    # ROC Plot parameters
    fpr, tpr, thresholds = roc_curve(labels, scores)
    roc_auc = auc(fpr, tpr)
    
    avg_extract_time = np.mean([item["extract_time"] for item in db])
    avg_match_time = np.mean(calculation_times)

    print(f"\n--- Dual-Iris Research Parameters ---")
    print(f"Total Iris Samples Processed: {len(db)}")
    print(f"Daugman Success Rate (Primary): {(daugman_count/len(db))*100:.1f}%")
    print(f"DenseNet Fallback Rate: {(densenet_count/len(db))*100:.1f}%")
    print(f"Accuracy: {acc:.4f} | Precision: {prec:.4f} | Recall: {rec:.4f} | F1-Score: {f1:.4f}")
    print(f"Area Under Curve (AUC): {roc_auc:.4f}")
    print(f"Avg Feature Extraction Time: {avg_extract_time*1000:.2f} ms")
    print(f"Avg Matching Calculation Time: {avg_match_time*1000:.2f} ms")
    
    return fpr, tpr, roc_auc

# ==========================================
# 2. MAIN EXECUTION & GRAPH PLOTTING
# ==========================================
if __name__ == "__main__":
    print(f"Validating dataset folder: {DATASET_PATH}")
    if not os.path.exists(DATASET_PATH):
        print(f"Please create '{DATASET_PATH}' and structure your images like: \n {DATASET_PATH}/Person_1/img1.jpg")
    else:
        # 1. Gather all numerical parameters and plot lines for Facial Recognition
        fpr_face, tpr_face, auc_face = generate_face_metrics(DATASET_PATH)
        
        # 2. Gather all numerical parameters and plot lines for Iris Recognition
        fpr_iris, tpr_iris, auc_iris = generate_iris_metrics(DATASET_PATH)
        
        # 3. Use MatPlotLib to plot BOTH graphs onto a single 300DPI canvas for the research paper
        plt.figure(figsize=(8, 6))
        
        # Plot the orange ArcFace line if generation was successful
        if fpr_face is not None:
            plt.plot(fpr_face, tpr_face, color='darkorange', lw=2, label=f'ArcFace (AUC = {auc_face:.3f})')
        
        # Plot the green Iris line if generation was successful
        if fpr_iris is not None:
            plt.plot(fpr_iris, tpr_iris, color='green', lw=2, label=f'Dual-Iris Pipeline (AUC = {auc_iris:.3f})')
            
        # Draw the standard 50% random chance baseline (dashed navy line)
        plt.plot([0, 1], [0, 1], color='navy', lw=2, linestyle='--')
        
        # Configure chart display aesthetics
        plt.xlim([0.0, 1.0])
        plt.ylim([0.0, 1.05])
        plt.xlabel('False Positive Rate (FPR)')
        plt.ylabel('True Positive Rate (TPR)')
        plt.title('Receiver Operating Characteristic - Biometrics Evaluation')
        plt.legend(loc="lower right")
        
        # Save explicitly as a high-quality (300 DPI) academic image
        save_path = 'Combined_Biometrics_ROC_Paper.png'
        plt.savefig(save_path, dpi=300)
        print(f"\nSaved Combined ROC Curve graph to '{save_path}'")
