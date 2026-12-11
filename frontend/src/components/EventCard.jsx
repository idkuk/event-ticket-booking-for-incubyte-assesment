import { useState } from 'react';
import { Calendar, MapPin, Users, Tag, Plus, Trash2, Edit2 } from 'lucide-react';

export default function EventCard({
  event,
  isAdmin,
  onBook,
  onAddSeats,
  onEdit,
  onDelete
}) {
  const [tickets, setTickets] = useState(1);
  const [extraSeats, setExtraSeats] = useState(10);
  const [busy, setBusy] = useState(false);

  const isPast = new Date(event.dateTime) <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;
  const cannotBook = isPast || isSoldOut;

  const handleBookClick = async () => {
    setBusy(true);
    try {
      await onBook(event._id, Number(tickets));
      setTickets(1);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded bg-indigo-50 text-indigo-700">
            {event.eventCode}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium capitalize px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
            <Tag className="w-3 h-3" /> {event.category}
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-900 mb-3">{event.name}</h3>

        <div className="space-y-1.5 text-sm text-slate-600 mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{new Date(event.dateTime).toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-400 shrink-0" />
            <span className={isSoldOut ? 'text-red-600 font-semibold' : ''}>
              {isSoldOut ? 'Sold Out' : `${event.seatsAvailable} seats left`}
            </span>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-slate-500">Ticket Price</span>
          <span className="text-lg font-bold text-slate-900">₹{event.ticketPrice}</span>
        </div>

        {/* User Booking Action */}
        <div className="flex gap-2">
          <input
            type="number"
            min="1"
            max={event.seatsAvailable || 1}
            disabled={cannotBook}
            value={tickets}
            onChange={(e) => setTickets(e.target.value)}
            className="w-20 px-2.5 py-2 rounded-lg border border-slate-300 text-sm text-center disabled:bg-slate-100"
          />
          <button
            type="button"
            disabled={cannotBook || busy}
            onClick={handleBookClick}
            className="flex-1 py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition disabled:bg-slate-300 disabled:cursor-not-allowed"
          >
            {isPast ? 'Event Ended' : isSoldOut ? 'Sold Out' : busy ? 'Booking...' : 'Book Now'}
          </button>
        </div>

        {/* Admin Controls */}
        {isAdmin && (
          <div className="mt-4 pt-3 border-t border-dashed border-slate-200 space-y-2">
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min="1"
                value={extraSeats}
                onChange={(e) => setExtraSeats(e.target.value)}
                className="w-20 px-2 py-1 text-xs rounded border border-slate-300"
              />
              <button
                type="button"
                onClick={() => onAddSeats(event._id, Number(extraSeats))}
                className="flex-1 inline-flex items-center justify-center gap-1 py-1 px-2 text-xs font-medium rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
              >
                <Plus className="w-3.5 h-3.5" /> Add Seats
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onEdit(event)}
                className="flex-1 inline-flex items-center justify-center gap-1 py-1 px-2 text-xs font-medium rounded bg-amber-50 text-amber-700 hover:bg-amber-100"
              >
                <Edit2 className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(event._id)}
                className="flex-1 inline-flex items-center justify-center gap-1 py-1 px-2 text-xs font-medium rounded bg-red-50 text-red-700 hover:bg-red-100"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

