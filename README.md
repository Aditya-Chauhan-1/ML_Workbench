# 🤖 ML Dashboard

A Flask-based Machine Learning Dashboard that allows users to upload CSV datasets, preprocess data, train multiple Machine Learning models, and visualize results through an easy-to-use web interface.

---
## 🚀 Live Demo
```bash
🔗 Rander: (https://machine-learning-dashboard.onrender.com/)
```

## 📌 Features

- 📂 Upload CSV datasets
- 🧹 Automatic Data Preprocessing
  - Handle Missing Values
  - Encode Categorical Features
  - Feature Scaling
- 📊 Dataset Preview
- 🤖 Train Multiple Machine Learning Models
- 📈 Display Model Performance
- 🌐 Interactive Web Interface using Flask

---

## 🚀 Machine Learning Algorithms

The dashboard currently supports:

| Algorithm | Type |
|-----------|------|
| Linear Regression | Regression |
| Polynomial Regression | Regression |
| Logistic Regression | Classification |
| K-Nearest Neighbors (KNN) | Classification |
| Naive Bayes | Classification |
| Decision Tree | Classification |
| K-Means Clustering | Clustering |

---

## 📁 Project Structure

```
ML-Dashboard/
│
├── app.py
├── models/
│   ├── linear.py
│   ├── polynomial.py
│   ├── logistic.py
│   ├── knn.py
│   ├── naive.py
│   ├── decision.py
│   └── kmeans.py
│
├── uploads/
├── templates/
├── static/
└── README.md
```

---

## 🛠 Technologies Used

- Python
- Flask
- Pandas
- NumPy
- Scikit-learn
- HTML
- CSS
- JavaScript

---

## 📦 Installation

### 1. Clone the Repository

```bash
git clone (https://github.com/rohitkumar2007-maker/Machine-Learning-Dashboard.git)
```

### 2. Move into the Project Folder

```bash
cd ML-Dashboard
```

### 3. Create Virtual Environment (Optional)

Windows

```bash
python -m venv venv
venv\Scripts\activate
```

Linux / Mac

```bash
python3 -m venv venv
source venv/bin/activate
```

### 4. Install Dependencies

```bash
pip install flask pandas numpy scikit-learn
```

or

```bash
pip install -r requirements.txt
```

---

## ▶️ Run the Project

```bash
python app.py
```

Open your browser and visit:

```
http://127.0.0.1:5000
```

---

## 📊 Workflow

1. Upload a CSV dataset.
2. Preview the uploaded data.
3. Automatically preprocess the dataset.
4. Select the desired Machine Learning algorithm.
5. Train the model.
6. View predictions and evaluation results.

---

## 📂 Supported Dataset Format

Only **CSV (.csv)** files are supported.

Example:

```
Age,Salary,Purchased
25,50000,0
30,60000,1
35,70000,1
```

---

## 🔍 Data Preprocessing

The dashboard automatically performs:

- Missing Value Handling
- Label Encoding
- Feature Scaling
- Train-Test Split

---

## 📈 Future Improvements

- Random Forest
- Support Vector Machine (SVM)
- XGBoost
- PCA
- Confusion Matrix Visualization
- ROC Curve
- Model Comparison Dashboard
- Hyperparameter Tuning
- Download Trained Model
- Deployment Support

---

## 👨‍💻 Author

**Rohit Kumar**

**Shivam**

**Lovedeep**

---

## 📜 License

This project is developed for educational and learning purposes.

Feel free to use, modify, and improve it.

---

## ⭐ If you like this project

Give it a ⭐ on GitHub and consider contributing to make it even better.
