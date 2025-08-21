from django.shortcuts import render

from django.http import HttpResponse

#Create your views here
import requests # This library helps us to fetch data from API
import random
import pandas as pd #for handling and analysing data
import numpy as np #for numerical operations
from sklearn.model_selection import train_test_split #to split data into traning nad testing sets
from sklearn.preprocessing import LabelEncoder #to convert catogerical data into numerical values
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor # models for classification and regression tasks
from sklearn.metrics import mean_squared_error, accuracy_score, classification_report #to measure the accuracy of out prediction
from datetime import datetime, timedelta #to handle date and time
import pytz #to handle timezones
import os
import re
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

API_KEY = os.getenv('WEATHER_API_KEY') #Get API key from environment variables
if not API_KEY:
    raise ValueError("WEATHER_API_KEY not found in environment variables. Please check your .env file.")
BASE_URL='https://api.openweathermap.org/data/2.5/' #base url for making API requests

# 1. Fetch Current Weather Data

def get_current_weather(city):
    if not re.match(r"^[A-Za-z\s]+$", city):
        return {'error': f"'{city}' is not a valid city name. Please enter a correct city name."}
    url = f"{BASE_URL}weather?q={city}&appid={API_KEY}&units=metric"
    response = requests.get(url)
    data = response.json()

    if response.status_code != 200:
        return {'error': f"City '{city}' not found. Please enter a valid city name."}

    return {
        'city': data['name'],
        'current_temp': round(data['main']['temp']),
        'feels_like': round(data['main']['feels_like']),
        'temp_min': round(data['main']['temp_min']),
        'temp_max': round(data['main']['temp_max']),
        'humidity': round(data['main']['humidity']),
        'description': data['weather'][0]['description'],
        'country': data['sys']['country'],
        'wind_gust_dir': data['wind']['deg'],
        'pressure': data['main']['pressure'],
        'Wind_Gust_Speed': data['wind']['speed'],
        'clouds': data['clouds']['all'],
        'Visibility': round(data['visibility'] / 1000, 1)  # Convert meters to kilometers
    }


# 2. Read Historical Data

def read_historical_data(filename):
  df=pd.read_csv(filename) #load csv file into dataFrame
  df=df.dropna() #remove rows wit missing values
  df=df.drop_duplicates()
  return df

# 3. Prepare data for training

def prepare_data(data):
  le=LabelEncoder() #create a LabelEncoder instance
  data['WindGustDir'] = le.fit_transform(data['WindGustDir']) #encode the 'WindGustDir' column
  data['RainTomorrow'] = le.fit_transform(data['RainTomorrow']) #encode the 'WindDir9am' column

  #define the feature variables and target variables
  X=data[['MinTemp','MaxTemp','WindGustDir','WindGustSpeed','Humidity','Pressure','Temp']] #feature Variables
  y=data['RainTomorrow'] #target variable

  return X,y,le

# 4.Train Rain Predition Model

def train_rain_model(X,y):
  X_train, X_test, y_train, y_test=train_test_split(X,y,test_size=0.2,random_state=42)
  model=RandomForestClassifier(n_estimators=100,random_state=42)
  model.fit(X_train,y_train) #train the model

  y_pred=model.predict(X_test) #to make predictions on the test

  # Proper accuracy metrics for classification
  accuracy = accuracy_score(y_test, y_pred)
  print(f"Rain Prediction Accuracy: {accuracy:.2%}")
  print("Classification Report:")
  print(classification_report(y_test, y_pred))

  return model, accuracy

# 5. Prepare regression data

def prepare_regression_data(data, feature):
  X, y = [], []  # initialize list for feature and target values

  for i in range(len(data) - 1):
    X.append(data[feature].iloc[i])
    y.append(data[feature].iloc[i+1])

  X = np.array(X).reshape(-1,1)
  y = np.array(y)

  return X, y

# 6. Train Regression Model

def train_regression_model(X,y):
  model = RandomForestRegressor(n_estimators=100, random_state=42)
  model.fit(X,y)

  return model

# 7. Predict Future

def predict_future(model,current_value):
  predictions=[current_value]

  for i in range(5):
    next_value=model.predict(np.array([[predictions[-1]]]))

    predictions.append(next_value[0])

  return predictions[1:]

# 8. Weather Analysis Function

def weather_view(request):
    if request.method == 'POST':
        city = request.POST.get('city')
        current_weather = get_current_weather(city)

        if 'error' in current_weather:
            return render(request, 'weather.html', {'error': current_weather['error']})
      
        # Load Historical Data
        csv_path = os.path.join("C:\\Users\\Syed Farhan\\Desktop\\Major Project\\Weather-Forecast-Prediction\\weather.csv")
        
        try:
            historical_data = read_historical_data(csv_path)
        except FileNotFoundError:
            return render(request, 'weather.html', {'error': 'Historical weather data file not found. Please check the CSV file path.'})
        except Exception as e:
            return render(request, 'weather.html', {'error': f'Error loading historical data: {str(e)}'})

        # Prepare and train the rain prediction model
        try:
            X, y, le = prepare_data(historical_data)
            rain_model, rain_accuracy = train_rain_model(X, y)
        except Exception as e:
            return render(request, 'weather.html', {'error': f'Error training prediction model: {str(e)}'})

        # Map wind direction to compass points
        wind_deg = current_weather.get('wind_gust_dir', 0) % 360
        compass_points = [
            ("N", 0, 11.25), ("NNE", 11.25, 33.75), ("NE", 33.75, 56.25), ("ENE", 56.25, 78.75),
            ("E", 78.75, 101.25), ("ESE", 101.25, 123.75), ("SE", 123.75, 146.25), ("SSE", 146.25, 168.75),
            ("S", 168.75, 191.25), ("SSW", 191.25, 213.75), ("SW", 213.75, 236.25), ("WSW", 236.25, 258.75),
            ("W", 258.75, 281.25), ("WNW", 281.25, 303.75), ("NW", 303.75, 326.25), ("NNW", 326.25, 348.75)
        ]
        
        # Find compass direction with fallback
        compass_direction = "N"  # Default fallback
        for point, start, end in compass_points:
            if start <= wind_deg < end or (point == "N" and wind_deg >= 348.75):
                compass_direction = point
                break

        compass_direction_encoded = le.transform([compass_direction])[0] if compass_direction in le.classes_ else -1

        current_data = {
            'MinTemp': current_weather['temp_min'],
            'MaxTemp': current_weather['temp_max'],
            'WindGustDir': compass_direction_encoded,
            'WindGustSpeed': current_weather['Wind_Gust_Speed'],
            'Humidity': current_weather['humidity'],
            'Pressure': current_weather['pressure'],
            'Temp': current_weather['current_temp']
        }

        current_df = pd.DataFrame([current_data])

        # Train prediction
        rain_prediction = rain_model.predict(current_df)[0]

        # Prepare regression model for temperature and humidity
        X_temp, y_temp = prepare_regression_data(historical_data, 'Temp')
        X_hum, y_hum = prepare_regression_data(historical_data, 'Humidity')

        temp_model = train_regression_model(X_temp, y_temp)
        hum_model = train_regression_model(X_hum, y_hum)

        # Predict future temperature and humidity
        future_temp = predict_future(temp_model, current_weather['current_temp'])
        future_humidity = predict_future(hum_model, current_weather['humidity'])

        # Prepare time for future predictions
        timezone = pytz.timezone('Asia/Kolkata')
        now = datetime.now(timezone)
        next_hour = now + timedelta(hours=1)
        next_hour = next_hour.replace(minute=0, second=0, microsecond=0)

        future_times = [(next_hour + timedelta(hours=i)).strftime("%I:%M %p") for i in range(5)]


        #store each value separately
        time1, time2, time3, time4, time5 = future_times
        temp1, temp2 ,temp3, temp4, temp5 = future_temp
        hum1, hum2, hum3, hum4, hum5 = future_humidity

        # Generate clothing recommendations
        def get_clothing_advice(temp, description):
            if temp < 5:
                return "🧥 Heavy winter coat and warm layers recommended"
            elif temp < 15:
                return "🧺 Light jacket or sweater suggested"
            elif temp < 25:
                return "👕 Comfortable shirt weather"
            else:
                return "🩳 Light summer clothing ideal"

        # Generate weather suggestions
        suggestions = []
        if current_weather['current_temp'] > 30:
            suggestions.append("🌞 Perfect beach or pool day!")
        elif current_weather['current_temp'] < 10:
            suggestions.append("☕ Great weather for hot beverages")
        else:
            suggestions.append("🚶 Ideal for outdoor walks")

        if current_weather['humidity'] < 30:
            suggestions.append("💧 Remember to stay hydrated")
        elif current_weather['humidity'] > 70:
            suggestions.append("🌫️ Humid conditions - dress light")

        if current_weather['Wind_Gust_Speed'] > 15:
            suggestions.append("🏄 Good wind conditions for sailing")

        # Weather alerts
        alerts = []
        if current_weather['Wind_Gust_Speed'] > 20:
            alerts.append(f"⚠️ Strong wind warning: {current_weather['Wind_Gust_Speed']} km/h")
        if current_weather['humidity'] > 80:
            alerts.append(f"💧 High humidity alert: {current_weather['humidity']}%")
        if current_weather['current_temp'] > 35:
            alerts.append(f"🌡️ Heat warning: {current_weather['current_temp']}°C")
        if current_weather['current_temp'] < 0:
            alerts.append(f"❄️ Freezing temperature alert: {current_weather['current_temp']}°C")

        #Pass data to tempelate

        context = {
            'location': city,
            'current_temp':current_weather['current_temp'],
            'MinTemp':current_weather['temp_min'],
            'MaxTemp':current_weather['temp_max'],
            'feels_like':current_weather['feels_like'],
            'humidity':current_weather['humidity'],
            'clouds':current_weather['clouds'],
            'description':current_weather['description'],
            'city':current_weather['city'],
            'country':current_weather['country'],

            'time':datetime.now(),
            'date':datetime.now().strftime("%B %d, %Y"),

            'wind':current_weather.get('Wind_Gust_Speed', 0),
            'wind_direction':current_weather.get('wind_gust_dir', 0),
            'pressure':current_weather['pressure'],
            'visibility':current_weather['Visibility'],

            'time1':time1,
            'time2':time2,
            'time3':time3,
            'time4':time4,
            'time5':time5,

            'temp1':f"{round(temp1,1)}",
            'temp2':f"{round(temp2,1)}",
            'temp3':f"{round(temp3,1)}",
            'temp4':f"{round(temp4,1)}",
            'temp5':f"{round(temp5,1)}",

            'hum1':f"{round(hum1,1)}",
            'hum2':f"{round(hum2,1)}",
            'hum3':f"{round(hum3,1)}",
            'hum4':f"{round(hum4,1)}",
            'hum5':f"{round(hum5,1)}",

            # Wind data for each forecast hour (using current wind as forecast)
            'wind1': current_weather.get('Wind_Gust_Speed', 0),
            'wind2': current_weather.get('Wind_Gust_Speed', 0),
            'wind3': current_weather.get('Wind_Gust_Speed', 0),
            'wind4': current_weather.get('Wind_Gust_Speed', 0),
            'wind5': current_weather.get('Wind_Gust_Speed', 0),
            
            'windDir1': current_weather.get('wind_gust_dir', 0),
            'windDir2': current_weather.get('wind_gust_dir', 0) + random.randint(-15, 15),
            'windDir3': current_weather.get('wind_gust_dir', 0) + random.randint(-30, 30),
            'windDir4': current_weather.get('wind_gust_dir', 0) + random.randint(-20, 20),
            'windDir5': current_weather.get('wind_gust_dir', 0) + random.randint(-25, 25),

            # Enhanced features
            'clothing_advice': get_clothing_advice(current_weather['current_temp'], current_weather['description']),
            'weather_suggestions': suggestions,
            'weather_alerts': alerts,
            
            # Additional weather data
            'uv_index': calculate_realistic_uv_index(current_weather),  # Calculated UV index
            'air_quality': random.choice(['Good', 'Moderate', 'Unhealthy']),
            'sunrise': '06:30 AM',  # You can get this from API
            'sunset': '06:45 PM',   # You can get this from API

        }
        return render(request,'weather.html',context)
    return render(request,'weather.html')

# 9. Calculate Realistic UV Index

def calculate_realistic_uv_index(weather_data):
    """Calculate realistic UV index based on time, season, and weather conditions"""
    now = datetime.now()
    hour = now.hour
    month = now.month
    
    # Base UV index by time of day (peak at noon)
    base_uv = 0
    if 6 <= hour <= 18:
        time_from_noon = abs(12 - hour)
        if time_from_noon <= 2:
            base_uv = 8 - time_from_noon  # Peak UV 6-8
        elif time_from_noon <= 4:
            base_uv = 6 - (time_from_noon - 2)  # Moderate UV 2-6
        else:
            base_uv = max(0, 4 - time_from_noon)  # Low UV
    
    # Seasonal adjustment
    seasonal_multiplier = 1.2 if 5 <= month <= 8 else 1.0 if 3 <= month <= 10 else 0.6
    
    # Cloud coverage adjustment
    cloud_reduction = 0.5 if weather_data['clouds'] > 50 else 0.8 if weather_data['clouds'] > 25 else 1.0
    
    # Calculate final UV index
    uv_index = base_uv * seasonal_multiplier * cloud_reduction
    return max(0, min(12, round(uv_index)))

