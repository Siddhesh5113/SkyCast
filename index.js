// 🔑 CRITICAL FIX: The API_KEY variable must be defined for the fetch URLs to work.
const API_KEY = "46a43b773a22b10a740eef4acbc52251"; 
// ⚠️ IMPORTANT: You MUST replace this placeholder with your actual OpenWeatherMap key.

// 🎯 DOM Element References
const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const cityName = document.getElementById("cityName");
const temp = document.getElementById("temp");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const modeToggle = document.getElementById("modeToggle");

// Forecast Container
const forecastSlider = document.getElementById("forecast-slider");

// Motivational Quote Element (Dynamically created and added to the weather-box)
const quoteElement = document.createElement("p");
quoteElement.id = "motivationalQuote";
quoteElement.className = "quote-box";
document.querySelector(".weather-box").appendChild(quoteElement);

// Canvas setup
const canvas = document.getElementById("weatherAnimation");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// 🧠 Hardcoded Quotes based on Weather Mood
const weatherQuotes = {
    'rain': ["A little rain never hurt anybody. Get cozy!", "The best way to see a rainbow is to know how to stand the rain."],
    'cloud': ["Even on cloudy days, the sun is still shining above.", "A beautiful cloud is a reminder that the sky is still beautiful."],
    'clear': ["What a bright day to start something new!", "Keep your face always toward the sunshine—and shadows will fall behind you."],
    'sun': ["What a bright day to start something new!", "Keep your face always toward the sunshine—and shadows will fall behind you."],
    'snow': ["Every snowflake is a kiss on your nose.", "Snow provokes responses that reach right back to childhood."],
    'other': ["Every day is a new beginning. Take a deep breath and start over."]
};


// 🔹 Dark mode toggle
modeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    modeToggle.textContent = document.body.classList.contains("dark")
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";
});


// 🔹 Main Weather Fetch and Display
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city === "") return;

    // Correct API URL: Uses the correct API_KEY variable
    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

    fetch(apiUrl)
        .then(res => res.json())
        .then(data => {
            if (data.cod === "404") {
                cityName.textContent = "City not found!";
                temp.textContent = "";
                condition.textContent = "";
                humidity.textContent = "";
                windSpeed.textContent = "";
                quoteElement.textContent = "";
                forecastSlider.innerHTML = "";
                clearCanvas();
                return;
            }

            // Display Core Data
            cityName.textContent = data.name;
            temp.textContent = `${Math.round(data.main.temp)}°C`;
            condition.textContent = data.weather[0].description.toUpperCase();
            humidity.textContent = `Humidity: ${data.main.humidity}%`;
            windSpeed.textContent = `Wind Speed: ${data.wind.speed} m/s`;

            const weatherType = data.weather[0].main.toLowerCase();
            
            // ✅ CALLS THE COMPLETE ANIMATION LOGIC
            animateWeather(weatherType);
            
            displayQuote(weatherType); 
            fetchForecast(city); 
        })
        .catch(error => {
            console.error("Error fetching data:", error);
            cityName.textContent = "Error fetching data";
            temp.textContent = "";
            condition.textContent = "";
            humidity.textContent = "";
            windSpeed.textContent = "";
            quoteElement.textContent = "";
            forecastSlider.innerHTML = "";
        });
});


// 💬 Function to display a quote
function displayQuote(weatherType) {
    let key = 'other';
    if (weatherType.includes("rain")) key = 'rain';
    else if (weatherType.includes("cloud")) key = 'cloud';
    else if (weatherType.includes("sun") || weatherType.includes("clear")) key = 'sun';
    else if (weatherType.includes("snow")) key = 'snow';

    const quotes = weatherQuotes[key] || weatherQuotes['other'];
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    quoteElement.textContent = `"${randomQuote}"`;
}


// 🗓️ Function to fetch and display the 3-day forecast
function fetchForecast(city) {
    forecastSlider.innerHTML = ""; // Clear old forecast

    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;

    fetch(forecastUrl)
        .then(res => res.json())
        .then(data => {
            if (data.cod !== "200") {
                console.error("Forecast data not available.");
                return;
            }

            const forecastList = data.list;
            let dailyForecasts = {}; 
            const today = new Date().toDateString();

            // Logic to grab one forecast entry for the next 3 distinct days
            for (let i = 0; i < forecastList.length; i++) {
                const item = forecastList[i];
                const date = new Date(item.dt * 1000);
                const dayString = date.toDateString();

                if (dayString !== today && Object.keys(dailyForecasts).length < 3 && !dailyForecasts[dayString]) {
                    dailyForecasts[dayString] = item;
                }
            }
            
            // Render the forecast cards
            Object.values(dailyForecasts).forEach(dayData => {
                const date = new Date(dayData.dt * 1000);
                const dayName = date.toLocaleDateString("en-US", { weekday: 'short' });
                const temp = Math.round(dayData.main.temp);
                const description = dayData.weather[0].main;

                const card = document.createElement('div');
                card.classList.add('forecast-card');
                card.innerHTML = `
                    <p class="day">${dayName}</p>
                    <p>${temp}°C</p>
                    <p>${description}</p>
                `;
                forecastSlider.appendChild(card);
            });
        })
        .catch(error => {
            console.error("Error fetching forecast:", error);
            forecastSlider.innerHTML = "<p>Could not load forecast.</p>";
        });
}


// 🎨 GLOBAL CANVAS CLEAR
function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// 🎨 ANIMATION LOGIC (COMPLETE)
function animateWeather(type) {
    clearCanvas();
    
    // 1. Rain (uses combined rain/cloud animation)
    if (type.includes("rain")) {
        rainyCloudAnimation(); 
    }
    // 2. Cloud only
    else if (type.includes("cloud")) {
        cloudAnimation();
    }
    // 3. Sun/Clear
    else if (type.includes("sun") || type.includes("clear")) {
        sunAnimation();
    }
    // 4. Snow
    else if (type.includes("snow")) {
        snowAnimation();
    }
    // 5. Default/Other
    else {
        clearCanvas(); 
    }
}


// ⛈️ Function to combine Rain DROPLETS and Clouds (FINAL VISIBILITY FIX)
function rainyCloudAnimation() {
    let drops = Array.from({ length: 150 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        // Larger radius for high visibility
        radius: Math.random() * 3 + 2, 
        // Faster speed to look like rain, not snow
        speed: 4 + Math.random() * 4, 
    }));

    // Initialize clouds (unchanged)
    let clouds = Array.from({ length: 6 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * (canvas.height * 0.4),
    }));

    function draw() {
        clearCanvas();

        // 1. Draw and move Clouds (Light Gray/White)
        ctx.fillStyle = "rgba(190, 190, 190, 0.9)"; 
        clouds.forEach(c => {
            ctx.beginPath();
            ctx.arc(c.x, c.y, 40, 0, Math.PI * 2);
            ctx.arc(c.x + 30, c.y, 35, 0, Math.PI * 2);
            ctx.arc(c.x - 20, c.y + 10, 30, 0, Math.PI * 2);
            ctx.fill();
            
            c.x += 0.3; 
            if (c.x > canvas.width + 50) c.x = -100;
        });

        // 2. Draw and move Rain DROPLETS (CRITICAL: BRIGHTER CYAN COLOR)
        // This bright, high-alpha color ensures visibility on both light and dark backgrounds.
        ctx.fillStyle = "rgba(33, 79, 248, 0.9)"; 
        drops.forEach(d => {
            ctx.beginPath();
            ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
            ctx.fill();
            
            d.y += d.speed;
            if (d.y > canvas.height) d.y = -d.radius;
        });
        
        requestAnimationFrame(draw);
    }
    draw();
}

// ☁️ Cloud Animation (unchanged)
function cloudAnimation() {
    let clouds = Array.from({ length: 6 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * (canvas.height * 0.4), 
    }));

    function draw() {
        clearCanvas();
        ctx.fillStyle = "rgba(190, 190, 190, 0.9)"; 
        clouds.forEach(c => {
            ctx.beginPath();
            ctx.arc(c.x, c.y, 40, 0, Math.PI * 2);
            ctx.arc(c.x + 30, c.y, 35, 0, Math.PI * 2);
            ctx.arc(c.x - 20, c.y + 10, 30, 0, Math.PI * 2);
            ctx.fill();
            
            c.x += 0.3; 
            if (c.x > canvas.width + 50) c.x = -100;
        });
        requestAnimationFrame(draw);
    }
    draw();
}

// ☀️ Sun Animation (unchanged)
function sunAnimation() {
    let angle = 0;
    function draw() {
        clearCanvas();
        
        let radius = 60;
        let x = canvas.width - radius - 50; 
        let y = radius + 50; 
        
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = "yellow";
        ctx.fill();
        angle += 0.05; 
        requestAnimationFrame(draw);
    }
    draw();
}

// ❄️ Snow Animation (unchanged)
function snowAnimation() {
    let flakes = Array.from({ length: 150 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1, 
        speed: 0.5 + Math.random() * 1, 
        drift: Math.random() * 0.8 - 0.4, 
    }));

    let wobble = 0; 

    function draw() {
        clearCanvas();
        ctx.fillStyle = "white";
        wobble += 0.05; 
        
        flakes.forEach(f => {
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
            ctx.fill();
            
            f.y += f.speed;
            f.x += f.drift + Math.sin(wobble) * 0.2; 
            
            if (f.y > canvas.height) f.y = -10;
            if (f.x < -10 || f.x > canvas.width + 10) {
                f.x = Math.random() * canvas.width;
            }
        });
        requestAnimationFrame(draw);
    }
    draw();
}