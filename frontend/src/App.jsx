import { useState, useEffect, useCallback } from 'react';
import { Ticket, LogOut, PlusCircle, CalendarDays, BookmarkCheck } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import api from './api/client';
import AuthForm from './components/AuthForm';
import SearchBar from './components/SearchBar';
import EventCard from './components/EventCard';
import MyBookings from './components/MyBookings';
import AdminEventModal from './components/AdminEventModal';

function Dashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('events');
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  const showBanner = (type, message) => {
    setBanner({ type, message });
    setTimeout(() => setBanner(null), 4000);
  };

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/events');
      setEvents(data);
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchBookings = useCallback(async () => {
    try {
      const { data } = await api.get('/bookings/me');
      setBookings(data);
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Failed to load bookings');
    }
  }, []);

  useEffect(() => {
    fetchEvents();
    fetchBookings();
  }, [fetchEvents, fetchBookings]);

  const handleSearch = async (params) => {
    setLoading(true);
    try {
      const { data } = await api.get('/events/search', { params });
      setEvents(data);
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (eventId, tickets) => {
    try {
      await api.post(`/events/${eventId}/book`, { tickets });
      showBanner('success', `Successfully booked ${tickets} ticket(s)!`);
      fetchEvents();
      fetchBookings();
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Booking failed');
    }
  };

  const handleCancelBooking = async (bookingId) => {
    try {
      await api.post(`/bookings/${bookingId}/cancel`);
      showBanner('success', 'Booking cancelled and seats restored.');
      fetchBookings();
      fetchEvents();
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Cancellation failed');
    }
  };

  const handleSaveEvent = async (payload) => {
    try {
      if (editingEvent) {
        await api.put(`/events/${editingEvent._id}`, payload);
        showBanner('success', 'Event updated successfully.');
      } else {
        await api.post('/events', payload);
        showBanner('success', 'Event created successfully.');
      }
      setModalOpen(false);
      setEditingEvent(null);
      fetchEvents();
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Could not save event');
    }
  };

  const handleAddSeats = async (eventId, seats) => {
    try {
      await api.post(`/events/${eventId}/add-seats`, { seats });
      showBanner('success', `Added ${seats} seats.`);
      fetchEvents();
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Could not add seats');
    }
  };

  const handleDeleteEvent = async (eventId) => {
    try {
      await api.delete(`/events/${eventId}`);
      showBanner('success', 'Event deleted.');
      fetchEvents();
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Could not delete event');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navigation */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-indigo-600">
            <Ticket className="w-7 h-7" />
            <span className="text-xl font-bold text-slate-900">EventPass</span>
            {user.role === 'admin' && (
              <span className="ml-2 text-xs font-semibold px-2 py-0.5 rounded bg-indigo-100 text-indigo-700">
                Admin
              </span>
            )}
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600 hidden sm:inline">
              Hi, <strong className="text-slate-900">{user.name}</strong>
            </span>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-red-600 transition"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {banner && (
          <div
            className={`mb-6 p-3.5 rounded-xl border text-sm font-medium ${
              banner.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {banner.message}
          </div>
        )}

        {/* Tabs & Admin CTA */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex gap-2 bg-slate-200/70 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('events')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === 'events'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CalendarDays className="w-4 h-4" /> Upcoming Events
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === 'bookings'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookmarkCheck className="w-4 h-4" /> My Bookings ({bookings.length})
            </button>
          </div>

          {user.role === 'admin' && activeTab === 'events' && (
            <button
              onClick={() => {
                setEditingEvent(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-sm transition"
            >
              <PlusCircle className="w-4 h-4" /> New Event
            </button>
          )}
        </div>

        {activeTab === 'events' ? (
          <>
            <SearchBar onSearch={handleSearch} onReset={fetchEvents} />
            {loading ? (
              <p className="text-center text-slate-500 py-12">Loading events...</p>
            ) : events.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500">
                No upcoming events match your search.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {events.map((ev) => (
                  <EventCard
                    key={ev._id}
                    event={ev}
                    isAdmin={user.role === 'admin'}
                    onBook={handleBook}
                    onAddSeats={handleAddSeats}
                    onEdit={(e) => {
                      setEditingEvent(e);
                      setModalOpen(true);
                    }}
                    onDelete={handleDeleteEvent}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <MyBookings bookings={bookings} onCancel={handleCancelBooking} />
        )}
      </main>

      <AdminEventModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingEvent(null);
        }}
        onSave={handleSaveEvent}
        editingEvent={editingEvent}
      />
    </div>
  );
}

function AppContent() {
  const { user } = useAuth();
  return user ? <Dashboard /> : <AuthForm />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
