import matplotlib.pyplot as plt
import numpy as np

# Data
metrics = ['Accuracy', 'Precision', 'Recall', 'F1-Score']
baseline_scores = [75.19, 100.00, 21.43, 35.29] # From the unweighted 0.60 threshold run
optimized_scores = [86.47, 76.09, 83.33, 79.55] # From the optimal derived threshold run

# Plot Aesthetics
x = np.arange(len(metrics))
width = 0.35

fig, ax = plt.subplots(figsize=(10, 6))
rects1 = ax.bar(x - width/2, baseline_scores, width, label='Baseline (Simple Fusion)', color='#ff9999')
rects2 = ax.bar(x + width/2, optimized_scores, width, label='Optimized (Weighted + Dynamic Thr)', color='#66b3ff')

ax.set_ylabel('Percentage / Score x100')
ax.set_title('Performance Improvement: Multimodal Biometric Matching')
ax.set_xticks(x)
ax.set_xticklabels(metrics)
ax.set_ylim([0, 110])
ax.legend(loc='lower center', bbox_to_anchor=(0.5, -0.15), ncol=2)
ax.grid(axis='y', linestyle='--', alpha=0.7)

# Add labels on top of bars
def autolabel(rects):
    for rect in rects:
        height = rect.get_height()
        ax.annotate(f'{height:.1f}%',
                    xy=(rect.get_x() + rect.get_width() / 2, height),
                    xytext=(0, 3),  # 3 points vertical offset
                    textcoords="offset points",
                    ha='center', va='bottom', fontweight='bold')

autolabel(rects1)
autolabel(rects2)

plt.tight_layout()
plt.savefig(r'c:\Users\mdaqi\OneDrive\Documents\Desktop\projectantigravity\ai_service\VISA_Comparison_Chart.png', dpi=300)
print("Saved comparison chart!")
