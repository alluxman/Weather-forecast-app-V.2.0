$("#search-form").on("submit", function(event) {
    event.preventDefault();

    const city = $("#city-input").val().trim();
    if (city === "") {
        $("#weather-card").html(`
            <div class="card-body p-4 text-center">
                <h2 class="card-title">Please enter a city name</h2>
                <p class="card-text">City name cannot be empty</p>
            </div>`);
        return;
    }
    
    getCityCoordinates(city).then(cityData => {
        if (!cityData) {
            $("#weather-card").html(`
                <div class="card-body p-4 text-center">
                    <h2 class="card-title">City not found</h2>
                    <p class="card-text">Please enter a valid city name</p>
                </div>`);
            return;
        }
        return getWeather(cityData.latitude, cityData.longitude).then(weather => {
            $("#weather-card").html(`
                <div class="card-body p-4 text-center">
                    <h2 class="card-title">${cityData.name}, ${cityData.country}</h2>
                    <p class="fs-5 text-secondary mb-2">${getWeatherDescription(weather.weather_code)}</p>
                    <p class="display-5 fw-bold my-3">${weather.temperature_2m} °C</p>
                    <div class="mt-4 pt-3 border-top">
                        <p class="mb-3 text-secondary">Feels like: ${weather.apparent_temperature} °C</p>
                        <p class="mb-3 text-secondary">Humidity: ${weather.relative_humidity_2m}%</p>
                        <p class="mb-0 text-secondary">Wind speed: ${weather.wind_speed_10m} km/h</p>
                    </div>
                </div>`);
        });
    }).catch(error => {
        $("#weather-card").html(`
            <div class="card-body p-4 text-center">
                <h2 class="card-title">Something went wrong</h2>
                <p class="card-text">Unable to load weather data. Please try again.</p>
            </div>`);
        console.error("Error:", error);
    });
});
// Search for a city using the geocoding API (open-meteo.com)
function getCityCoordinates(city) {
    return $.ajax({
        url: "https://geocoding-api.open-meteo.com/v1/search",
        method: "GET",
        dataType: "json",
        data: {
            name: city,
            count: 1,
            language: "en",
            format: "json"
        }
    }).then(function(data) {
        if (!data.results || data.results.length === 0) {
            return null;
        }
        return data.results[0];
    });
}
// Get current weather using the Weather Forecast API
function getWeather(latitude, longitude) {
    return $.ajax({
        url: "https://api.open-meteo.com/v1/forecast",
        method: "GET",
        dataType: "json",
        data: {
            latitude: latitude,
            longitude: longitude,
            current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
            timezone: "auto"
        }
    }).then(function(data) {
        if (!data.current) {
            return null;
        }
        return data.current;
    });
}
// Get weather description from weather code
function getWeatherDescription(code) {
    const descriptions = {
        "0": "Clear sky",
        "1": "Mainly clear",
        "2": "Partly cloudy",
        "3": "Overcast",
        "45": "Fog",
        "48": "Depositing rime fog",
        "51": "Light drizzle",
        "53": "Moderate drizzle",
        "55": "Dense drizzle",
        "56": "Light freezing drizzle",
        "57": "Dense freezing drizzle",
        "61": "Slight rain",
        "63": "Moderate rain",
        "65": "Heavy rain",
        "66": "Light freezing rain",
        "67": "Heavy freezing rain",
        "71": "Slight snowfall",
        "73": "Moderate snowfall",
        "75": "Heavy snowfall",
        "77": "Snow grains",
        "80": "Slight rain showers",
        "81": "Moderate rain showers",
        "82": "Violent rain showers",
        "85": "Slight snow showers",
        "86": "Heavy snow showers",
        "95": "Thunderstorm",
        "96": "Thunderstorm with slight hail",
        "99": "Thunderstorm with heavy hail"
    };

    return descriptions[code] || "Unknown weather conditions";
}