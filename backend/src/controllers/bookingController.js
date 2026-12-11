const bookingService = require('../services/bookingService');

const book = async (req, res, next) => {
  try {
    const booking = await bookingService.bookTickets(
      req.user.id,
      req.params.id,
      req.body.tickets
    );
    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
};

const addSeats = async (req, res, next) => {
  try {
    const event = await bookingService.addSeats(req.params.id, req.body.seats);
    res.status(200).json(event);
  } catch (err) {
    next(err);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getUserBookings(req.user.id);
    res.status(200).json(bookings);
  } catch (err) {
    next(err);
  }
};

const cancel = async (req, res, next) => {
  try {
    const booking = await bookingService.cancelBooking(req.user.id, req.params.id);
    res.status(200).json(booking);
  } catch (err) {
    next(err);
  }
};

module.exports = { book, addSeats, getMyBookings, cancel };
