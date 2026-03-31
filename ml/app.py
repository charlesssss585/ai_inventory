from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from sklearn.linear_model import LinearRegression

app = Flask(__name__)
CORS(app)  # Allow cross-origin requests from FastAPI backend

# Load dataset
data = pd.read_csv("sales_dataset.csv")

# Preprocess
data['sale_date'] = pd.to_datetime(data['sale_date'])
data['day'] = data['sale_date'].dt.day
data['month'] = data['sale_date'].dt.month

data = pd.get_dummies(data, columns=['season', 'day_of_week'])

X = data.drop(['quantity_sold', 'sale_date'], axis=1)
y = data['quantity_sold']

# Train model
model = LinearRegression()
model.fit(X, y)


@app.route('/')
def home():
    return jsonify({
        "status": "online",
        "message": "ML API is running 🚀",
        "endpoints": {
            "POST /predict": "Send product features to get quantity_sold prediction"
        }
    })


@app.route('/predict', methods=['POST'])
def predict():
    input_data = request.json

    if not input_data:
        return jsonify({"error": "No input data provided"}), 400

    df = pd.DataFrame([input_data])
    df = pd.get_dummies(df)

    # Match training columns
    df = df.reindex(columns=X.columns, fill_value=0)

    prediction = model.predict(df)

    return jsonify({
        "prediction": round(float(prediction[0]), 2),
        "input_received": input_data
    })


if __name__ == '__main__':
    app.run(port=5001, debug=True)
