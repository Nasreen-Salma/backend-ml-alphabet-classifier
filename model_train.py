import joblib
import numpy as np
from sklearn.datasets import fetch_openml
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import accuracy_score
import os

def train():
    print("Loading EMNIST dataset (this may take a few minutes)...")
    try:
        # Load EMNIST Letters dataset (26 classes, merged case)
        # For full byclass (62 classes including upper/lower), use 'emnist_byclass'
        # We use 'emnist_letters' as it's smaller and follows alphabetical detection.
        # Note: EMNIST letters merges A and a into one class. 
        # If strict upper/lower is needed, use 'emnist_byclass'.
        dataset = fetch_openml('EMNIST_Letters', version=1, as_frame=False, parser='auto')
        X = dataset.data
        y = dataset.target
        
        # EMNIST letters targets are 1-26. Convert to 0-25.
        y = y.astype(int) - 1
        
        # Use a subset if memory/time is limited (optional)
        # X = X[:50000]
        # y = y[:50000]

        print(f"Data loaded. Shape: {X.shape}")
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

        # Initialize MLP Classifier (Neural Network)
        # Alpha is regularization, hidden_layer_sizes is the architecture
        model = MLPClassifier(
            hidden_layer_sizes=(100,), 
            max_iter=20, 
            alpha=1e-4,
            solver='sgd', 
            verbose=10, 
            random_state=1,
            learning_rate_init=.1
        )

        print("Training model...")
        model.fit(X_train, y_train)

        # Evaluate
        predictions = model.predict(X_test)
        accuracy = accuracy_score(y_test, predictions)
        print(f"Model trained. Accuracy: {accuracy * 100:.2f}%")

        # Save model
        joblib.dump(model, 'model.pkl')
        print("Model saved as model.pkl")
        
        return accuracy

    except Exception as e:
        print(f"Error during training: {e}")
        return None

if __name__ == "__main__":
    train()
