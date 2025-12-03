import axios from "axios";

export async function getWeatherSuggestion(date) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=Mumbai&appid=${process.env.WEATHER_KEY}`;

  const res = await axios.get(url);
  const condition = res.data.list[0].weather[0].main.toLowerCase();

  if (condition.includes("rain") || condition.includes("cloud")) {
    return {
      condition,
      suggestion: "Weather is not good. Indoor seating recommended.",
    };
  }

  return {
    condition,
    suggestion: "Weather is clear. Outdoor seating recommended!",
  };
}
