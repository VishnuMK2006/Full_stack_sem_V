import pandas as pd
from sklearn.linear_model import LinearRegression
import json
# Load dataset
df = pd.read_csv("D:/3rd Year/Projects/full stack/backend/Datasets/crop_price.csv")

# Data Cleaning
df = df.dropna()
df['Price Date'] = pd.to_datetime(df['Price Date'], format='%b-%y')

# Feature Engineering
df['Month'] = df['Price Date'].dt.month
df['Year'] = df['Price Date'].dt.year

# Average price per month
avg_price = df.groupby(['District', 'Crop', 'Year', 'Month'])['Crop Price (Rs per quintal)'].mean().reset_index()

# List of crops to forecast
crops_to_forecast = ['Banana', 'Coconut', 'Coffee', 'Cotton', 'Maize', 'Rice']

# Function to forecast prices
def forecast_prices(district, crop):
    subset = avg_price[(avg_price['District'] == district) & (avg_price['Crop'] == crop)]
    
    if len(subset) < 2:
        return [-1]
    
    X_train = subset[['Month', 'Year']]
    y_train = subset['Crop Price (Rs per quintal)']

    model = LinearRegression()
    model.fit(X_train, y_train)

    latest_month = subset[['Month', 'Year']].iloc[-1].copy()
    forecasted_prices = []

    for i in range(1, 4):
        latest_month['Month'] += 1
        if latest_month['Month'] > 12:
            latest_month['Month'] = 1
            latest_month['Year'] += 1

        next_month_data = pd.DataFrame([latest_month], columns=['Month', 'Year'])
        forecast = model.predict(next_month_data)
        forecasted_prices.append(round(forecast[0], 2))
    
    return forecasted_prices

# Main function to predict all crops for a district
def predict_for_district(district):
    print(f"=== Forecasted Prices for {district} ===\n")
    result = {}

    for crop in crops_to_forecast:
        prices = forecast_prices(district, crop)
        converted = [float(x) for x in prices]

        # Map prices to month1, month2, month3
        month_map = {f"month{i+1}": val for i, val in enumerate(converted)}
        result[crop] = month_map

    # Print JSON nicely
    print(json.dumps(result, indent=2))
    return result

# Example usage
if __name__ == "__main__":
    district_name = input("Enter District/City Name: ")
    predict_for_district(district_name)
    