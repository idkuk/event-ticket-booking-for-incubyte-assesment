const Event = require('../models/Event');
const AppError = require('../utils/AppError');

const createEvent = async (data) => {
  const existing = await Event.findOne({ eventCode: data.eventCode?.toUpperCase() });
  if (existing) {
    throw new AppError(`Event code '${data.eventCode}' already exists`, 400);
  }
  return Event.create(data);
};

const getUpcomingEvents = async () => {
  return Event.find({ dateTime: { $gt: new Date() } }).sort({ dateTime: 1 });
};

const searchEvents = async (query) => {
  const filter = {};

  if (query.name) {
    filter.name = { $regex: query.name, $options: 'i' };
  }
  if (query.venue) {
    filter.venue = { $regex: query.venue, $options: 'i' };
  }
  if (query.category) {
    filter.category = query.category.toLowerCase();
  }
  if (query.startDate || query.endDate) {
    filter.dateTime = {};
    if (query.startDate) filter.dateTime.$gte = new Date(query.startDate);
    if (query.endDate) filter.dateTime.$lte = new Date(query.endDate);
  }
  if (query.minPrice || query.maxPrice) {
    filter.ticketPrice = {};
    if (query.minPrice) filter.ticketPrice.$gte = Number(query.minPrice);
    if (query.maxPrice) filter.ticketPrice.$lte = Number(query.maxPrice);
  }

  return Event.find(filter).sort({ dateTime: 1 });
};

const updateEvent = async (id, data) => {
  if (data.eventCode) {
    const duplicate = await Event.findOne({
      eventCode: data.eventCode.toUpperCase(),
      _id: { $ne: id }
    });
    if (duplicate) {
      throw new AppError(`Event code '${data.eventCode}' already exists`, 400);
    }
  }

  const event = await Event.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true
  });
  if (!event) {
    throw new AppError('Event not found', 404);
  }
  return event;
};

const deleteEvent = async (id) => {
  const event = await Event.findByIdAndDelete(id);
  if (!event) {
    throw new AppError('Event not found', 404);
  }
  return event;
};

module.exports = {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent
};
