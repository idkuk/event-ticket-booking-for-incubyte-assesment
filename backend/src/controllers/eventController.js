const eventService = require('../services/eventService');

const create = async (req, res, next) => {
  try {
    const event = await eventService.createEvent(req.body);
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
};

const getAllUpcoming = async (req, res, next) => {
  try {
    const events = await eventService.getUpcomingEvents();
    res.status(200).json(events);
  } catch (err) {
    next(err);
  }
};

const search = async (req, res, next) => {
  try {
    const events = await eventService.searchEvents(req.query);
    res.status(200).json(events);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const event = await eventService.updateEvent(req.params.id, req.body);
    res.status(200).json(event);
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await eventService.deleteEvent(req.params.id);
    res.status(200).json({ message: 'Event deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { create, getAllUpcoming, search, update, remove };
