const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    eventCode: {
      type: String,
      required: [true, 'Event code is required'],
      unique: true,
      trim: true,
      uppercase: true
    },
    name: { type: String, required: [true, 'Event name is required'], trim: true },
    venue: { type: String, required: [true, 'Venue is required'], trim: true },
    category: { type: String, required: [true, 'Category is required'], trim: true, lowercase: true },
    dateTime: { type: Date, required: [true, 'Date and time are required'] },
    ticketPrice: { type: Number, required: [true, 'Ticket price is required'], min: 0 },
    seatsAvailable: { type: Number, required: [true, 'Seats available is required'], min: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
