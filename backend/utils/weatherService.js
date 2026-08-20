const axios = require('axios');

/**
 * Generate fallback weather data when API key is not configured or network request fails
 */
const getFallbackWeather = (city) => {
  if (!city) return null;
  const hash = city.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const temps = [18, 22, 26, 30, 15, 24, 28, 21];
  const conditions = [
    { description: 'Sunny', icon: '01d', main: 'Clear' },
    { description: 'Few Clouds', icon: '02d', main: 'Clouds' },
    { description: 'Partly Cloudy', icon: '03d', main: 'Clouds' },
    { description: 'Light Rain', icon: '10d', main: 'Rain' },
    { description: 'Scattered Clouds', icon: '04d', main: 'Clouds' },
  ];
  const selectedTemp = temps[hash % temps.length];
  const selectedCond = conditions[hash % conditions.length];

  return {
    city: city.charAt(0).toUpperCase() + city.slice(1),
    temp: selectedTemp,
    feelsLike: selectedTemp + 1,
    description: selectedCond.description,
    main: selectedCond.main,
    humidity: 45 + (hash % 40),
    windSpeed: (2 + (hash % 10)).toFixed(1),
    icon: selectedCond.icon,
    isMock: true,
  };
};

const getWeatherByCity = async (city) => {
  if (!city || city.trim() === '') return null;

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey || apiKey === 'your_openweather_api_key' || apiKey === 'demo') {
    return getFallbackWeather(city);
  }

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
      city.trim()
    )}&appid=${apiKey}&units=metric`;
    const response = await axios.get(url, { timeout: 4000 });
    const { data } = response;

    return {
      city: data.name,
      country: data.sys?.country || '',
      temp: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      description: data.weather[0]?.description || 'Clear',
      main: data.weather[0]?.main || 'Clear',
      humidity: data.main.humidity,
      windSpeed: data.wind?.speed,
      icon: data.weather[0]?.icon || '01d',
      isMock: false,
    };
  } catch (error) {
    console.warn(`[Weather Service] OpenWeatherMap request failed for "${city}": ${error.message}. Using fallback weather data.`);
    return getFallbackWeather(city);
  }
};

module.exports = { getWeatherByCity };
