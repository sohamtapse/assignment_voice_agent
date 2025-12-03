import Booking from "../models/booking.model.js";

export const getAllBookings = async (req, res) => {
  const data = await Booking.find();
  res.json(data);
};
