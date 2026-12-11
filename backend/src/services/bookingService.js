const Event = require('../models/Event');
const Booking = require('../models/Booking');
const AppError = require('../utils/AppError');

const bookTickets = async (userId, eventId, tickets) => {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new AppError('Number of tickets must be a whole number of at least 1', 400);
  }

  const event = await Event.findById(eventId);
  if (!event) {
    throw new AppError('Event not found', 404);
  }

  if (new Date(event.dateTime) <= new Date()) {
    throw new AppError('Cannot book tickets for an event that has already passed', 400);
  }

  if (event.seatsAvailable < tickets) {
    throw new AppError('Not enough seats available', 400);
  }

  // Atomic decrement prevents race-condition overbooking
  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      seatsAvailable: { $gte: tickets },
      dateTime: { $gt: new Date() }
    },
    { $inc: { seatsAvailable: -tickets } },
    { new: true }
  );

  if (!updatedEvent) {
    throw new AppError('Seats are no longer available for this event', 400);
  }

  const totalPrice = event.ticketPrice * tickets;

  const booking = await Booking.create({
    user: userId,
    event: eventId,
    tickets,
    totalPrice,
    status: 'confirmed'
  });

  return booking;
};

const addSeats = async (eventId, seats) => {
  if (!Number.isInteger(seats) || seats < 1) {
    throw new AppError('Seats to add must be a whole number of at least 1', 400);
  }

  const event = await Event.findByIdAndUpdate(
    eventId,
    { $inc: { seatsAvailable: seats } },
    { new: true }
  );

  if (!event) {
    throw new AppError('Event not found', 404);
  }

  return event;
};

const getUserBookings = async (userId) => {
  return Booking.find({ user: userId })
    .populate('event', 'eventCode name venue category dateTime ticketPrice')
    .sort({ bookedAt: -1 });
};

const cancelBooking = async (userId, bookingId) => {
  const booking = await Booking.findById(bookingId).populate('event');
  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  if (booking.user.toString() !== userId) {
    throw new AppError('Not authorized to cancel this booking', 403);
  }

  if (booking.status === 'cancelled') {
    throw new AppError('Booking is already cancelled', 400);
  }

  if (booking.event && new Date(booking.event.dateTime) <= new Date()) {
    throw new AppError('Cannot cancel booking after the event has started', 400);
  }

  booking.status = 'cancelled';
  await booking.save();

  if (booking.event) {
    await Event.findByIdAndUpdate(booking.event._id, {
      $inc: { seatsAvailable: booking.tickets }
    });
  }

  return booking;
};

module.exports = {
  bookTickets,
  addSeats,
  getUserBookings,
  cancelBooking
};
