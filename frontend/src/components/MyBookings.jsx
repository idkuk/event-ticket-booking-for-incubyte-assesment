import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';

export default function MyBookings({ bookings, onCancel }) {
  if (bookings.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500">
        You haven&apos;t booked any tickets yet. Browse upcoming events to book your first pass!
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {bookings.map((b) => {
        const eventPassed = b.event && new Date(b.event.dateTime) <= new Date();
        const canCancel = b.status === 'confirmed' && !eventPassed;

        return (
          <div
            key={b._id}
            className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
          >
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {b.event?.eventCode || 'EVENT'}
                </span>
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${
                    b.status === 'confirmed'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {b.status}
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-900">
                {b.event?.name || 'Event Details Unavailable'}
              </h3>

              <div className="flex flex-wrap gap-4 mt-2 text-sm text-slate-600">
                {b.event?.venue && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-slate-400" /> {b.event.venue}
                  </span>
                )}
                {b.event?.dateTime && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    {new Date(b.event.dateTime).toLocaleString()}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                  <Ticket className="w-4 h-4 text-indigo-500" /> {b.tickets} ticket(s) · ₹{b.totalPrice}
                </span>
              </div>
            </div>

            {canCancel && (
              <button
                type="button"
                onClick={() => onCancel(b._id)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-sm font-medium transition shrink-0"
              >
                <XCircle className="w-4 h-4" /> Cancel Booking
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
