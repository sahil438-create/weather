const express = require('express');
const cors = require('cors');
const axios = require('axios');
const mongoose = require('mongoose');
const Weather = require('./weatherModel');
const app = express();

app.use(cors());
app.use(express.json());
mongoose
  .connect(
    'mongodb+srv://gsahil438_db_user:CbdhqrRAth27qCRE@weathercluster.esxdqba.mongodb.net/?appName=WeatherCluster',
  )
  .then(() => {
    console.log('MongoDB Connected');
  });

const API_KEY = '85c24d3f19482ff4a47e330a30241362';

app.get('/fetch-weather', (req, res) => {
  const city = req.query.city;

  axios
    .get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`,
    )

    .then(async (response) => {
      const weatherData = new Weather({
        city: city,
        apiResponse: response.data,
      });

      await weatherData.save();

      res.json({
        message: 'Weather saved in database',
        city: city,
      });
    })

    .catch((error) => {
      res.status(500).send('Error fetching weather');
    });
});

app.get('/weather', async (req, res) => {
  try {
    const city = req.query.city;

    const latestWeather = await Weather.findOne({ city: city }).sort({
      createdAt: -1,
    });

    if (!latestWeather) {
      return res.send('No w');
    }

    const data = latestWeather.apiResponse;

    const formattedWeather = {
      city: city,
      temperature: data.main.temp,
      humidity: data.main.humidity,
      condition: data.weather[0].description,
      windSpeed: data.wind.speed,
      timestamp: latestWeather.createdAt,
    };

    res.json(formattedWeather);
  } catch (error) {
    res.status(500).send('Error fetching weather');
  }
});
app.listen(5000, () => {
  console.log('Server running on port 5000');
});
