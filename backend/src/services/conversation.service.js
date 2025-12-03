import Booking from "../models/booking.model.js";
import { getWeatherSuggestion } from "./weather.service.js";
import * as chrono from "chrono-node";

const userSessions = new Map();

// Create a new session
function newSession() {
  return {
    step: 1,
    customerName: null,
    numberOfGuests: null,
    bookingDate: null,
    bookingTime: null,
    cuisinePreference: null,
    specialRequests: null,
    seatingPreference: null,
    weatherInfo: null,
  };
}

// Get or create session
function getSession(userId) {
  if (!userSessions.has(userId)) userSessions.set(userId, newSession());
  return userSessions.get(userId);
}

// Reset session
function resetSession(userId) {
  userSessions.set(userId, newSession());
}

export async function processMessage(userId, message) {
  const msg = message.toLowerCase().trim();
  const session = getSession(userId);

  // Natural language date detection
  const parsedDate = chrono.parseDate(msg);

  // Number words
  const numberWords = {
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
    ten: 10,
  };

  // ⭐ FIXED GUEST PARSING
  let guests = null;

  // Word numbers inside phrases
  for (const w in numberWords) {
    if (msg.includes(w)) {
      guests = numberWords[w];
      break;
    }
  }

  // Digits inside phrase
  if (!guests) {
    const digitMatch = msg.match(/\d+/);
    if (digitMatch) guests = parseInt(digitMatch[0]);
  }

  // ---------- GREETING (RESET) ----------
  if (["hi", "hello", "hey"].some((w) => msg.includes(w))) {
    resetSession(userId);
    return "Hi! Welcome to Vaiu Restaurant Booking. What's your name?";
  }

  // ---------- STATE MACHINE ----------
  switch (session.step) {
    // STEP 1 — NAME
    case 1:
      // FIX: Only reject if message *looks like a number or date*
      if (guests || parsedDate) {
        return "Please tell me your name.";
      }
      session.customerName = msg;
      session.step = 2;
      return "Great! How many guests are coming?";

    // STEP 2 — GUEST COUNT
    case 2:
      if (!guests || guests <= 0 || guests > 20) {
        return "Please tell me a valid number of guests (1–20).";
      }
      session.numberOfGuests = guests;
      session.step = 3;
      return "Perfect! What date would you like to book?";

    // STEP 3 — DATE
    case 3:
      if (!parsedDate) {
        return "Please tell me a valid date, like 'December 16 2024'.";
      }
      session.bookingDate = parsedDate.toISOString().split("T")[0];
      session.step = 4;
      return "Got it! What time would you prefer? (e.g. 7 PM)";

    // STEP 4 — TIME
    case 4:
      if (
        !msg.includes("pm") &&
        !msg.includes("am") &&
        !msg.match(/\d{1,2}:\d{2}/)
      ) {
        return "Please specify a valid time, like '7 PM'.";
      }
      session.bookingTime = msg;
      session.step = 5;
      return "Nice! What cuisine do you prefer? Indian, Italian, Chinese, or something else?";

    // STEP 5 — CUISINE
    case 5:
      if (!["indian", "italian", "chinese"].some((c) => msg.includes(c))) {
        return "Please choose from Indian, Italian, or Chinese.";
      }
      session.cuisinePreference = msg;

      // Fetch weather suggestion
      const weather = await getWeatherSuggestion(session.bookingDate);
      session.weatherInfo = weather;

      session.step = 6;
      return `${weather.suggestion} Do you have any special requests?`;

    // STEP 6 — SPECIAL REQUESTS
    case 6:
      session.specialRequests = msg;
      session.step = 7;
      return "Would you prefer indoor or outdoor seating?";

    // STEP 7 — SEATING + SAVE BOOKING
    case 7:
      if (!msg.includes("indoor") && !msg.includes("outdoor")) {
        return "Please choose indoor or outdoor seating.";
      }

      session.seatingPreference = msg.includes("indoor") ? "indoor" : "outdoor";

      // Save booking
      const booking = await Booking.create({
        customerName: session.customerName,
        numberOfGuests: session.numberOfGuests,
        bookingDate: session.bookingDate,
        bookingTime: session.bookingTime,
        cuisinePreference: session.cuisinePreference,
        specialRequests: session.specialRequests,
        weatherInfo: session.weatherInfo,
        seatingPreference: session.seatingPreference,
        status: "confirmed",
      });

      resetSession(userId);

      return `Your booking is confirmed! Booking ID: ${booking._id}. Thank you for choosing Vaiu!`;

    // FALLBACK
    default:
      resetSession(userId);
      return "Let's start again. What's your name?";
  }
}
