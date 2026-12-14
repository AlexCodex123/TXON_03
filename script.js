// Get a free key at https://openweathermap.org/api and paste it below.
const API_KEY = "5737b031f34d732f3e0a6c7e40bd4b62";
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const message = document.getElementById("message");
const result = document.getElementById("result");
const submitBtn = form.querySelector("button");

// ---- Validation: only letters, spaces, hyphens, apostrophes, dots ----
function validateCity(city) {
  if (!city) return "Please enter a city name.";
  if (!/^[\p{L}\s.'-]{2,}$/u.test(city)) return "City names can only contain letters (at least 2).";
  return null; // null means valid
}

// ---- API call (async/await) ----
async function fetchWeather(city) {
  const url = `${BASE_URL}?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;
  const response = await fetch(url);

  if (response.status === 404) throw new Error("City not found. Check the spelling and try again.");
  if (response.status === 401) throw new Error("Invalid API key. New keys can take up to 2 hours to activate.");
  if (!response.ok) throw new Error("Something went wrong. Please try again later.");

  return response.json(); // turns the response body into a JavaScript object
}

// ---- UI helpers ----
function showMessage(text, type) {
  message.textContent = text;
  message.className = `message ${type || ""}`;
}

function displayWeather(data) {
  document.getElementById("city-name").textContent = `${data.name}, ${data.sys.country}`;
  document.getElementById("temp").textContent = `${Math.round(data.main.temp)}°C`;
  document.getElementById("condition").textContent = data.weather[0].description;
  document.getElementById("humidity").textContent = `${data.main.humidity}%`;
  document.getElementById("wind").textContent = `${data.wind.speed} m/s`;
  const icon = document.getElementById("icon");
  icon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  icon.alt = data.weather[0].description;
  result.classList.remove("hidden");
}

// ---- Main flow ----
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();

  const problem = validateCity(city);
  if (problem) {
    showMessage(problem, "error");
    return;
  }

  showMessage("Loading...", "info");
  result.classList.add("hidden");
  submitBtn.disabled = true;

  try {
    const data = await fetchWeather(city);
    displayWeather(data);
    showMessage("");
  } catch (err) {
    // fetch() itself throws a TypeError when there is no internet
    const text = err instanceof TypeError ? "Network error. Check your internet connection." : err.message;
    showMessage(text, "error");
  } finally {
    submitBtn.disabled = false; // runs whether it succeeded or failed
  }
});
