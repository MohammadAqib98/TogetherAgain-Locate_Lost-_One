import os

def generate_dataset_stats():
    base_dir = r"C:\Users\mdaqi\Desktop\TogetherAgain\VISA_DATASET"
    face_dir = os.path.join(base_dir, "VISA_Face")
    iris_dir = os.path.join(base_dir, "VISA_Iris")
    
    # Check if directories exist
    if not os.path.exists(face_dir) or not os.path.exists(iris_dir):
        print("Dataset directories not found.")
        return

    # Get all matching identity bases from Iris dir (format: S0001_F_30)
    iris_subjects = sorted(os.listdir(iris_dir))
    
    # Store our stats
    stats = []

    for iris_subject in iris_subjects:
        if not os.path.isdir(os.path.join(iris_dir, iris_subject)):
            continue
            
        # Left iris count
        left_iris_path = os.path.join(iris_dir, iris_subject, "L")
        left_count = len([f for f in os.listdir(left_iris_path) if os.path.isfile(os.path.join(left_iris_path, f))]) if os.path.exists(left_iris_path) else 0
        
        # Right iris count
        right_iris_path = os.path.join(iris_dir, iris_subject, "R")
        right_count = len([f for f in os.listdir(right_iris_path) if os.path.isfile(os.path.join(right_iris_path, f))]) if os.path.exists(right_iris_path) else 0

        # Face count: Finding the corresponding face directory
        face_count = 0
        face_subject_candidates = [d for d in os.listdir(face_dir) if d.startswith(iris_subject)]
        if face_subject_candidates:
            face_subject_dir = face_subject_candidates[0] # Example: S0001_F_30_2017_001
            face_subject_path = os.path.join(face_dir, face_subject_dir)
            face_count = len([f for f in os.listdir(face_subject_path) if os.path.isfile(os.path.join(face_subject_path, f))])
            
        # Append to our stats
        stats.append((iris_subject, face_count, left_count, right_count))

    # Print Table
    print("-" * 65)
    print(f"{'Subject ID':<20} | {'Face Images':<12} | {'Left Iris':<10} | {'Right Iris':<10}")
    print("-" * 65)
    
    total_face = 0
    total_left = 0
    total_right = 0
    
    for subject, face_c, left_c, right_c in stats:
        print(f"{subject:<20} | {face_c:<12} | {left_c:<10} | {right_c:<10}")
        total_face += face_c
        total_left += left_c
        total_right += right_c
        
    print("-" * 65)
    print(f"{'TOTAL':<20} | {total_face:<12} | {total_left:<10} | {total_right:<10}")
    print("-" * 65)

if __name__ == '__main__':
    generate_dataset_stats()
