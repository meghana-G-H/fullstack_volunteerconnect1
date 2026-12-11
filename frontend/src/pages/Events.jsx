import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';
import EventCard from '../components/EventCard';

export default function Events({ user }) {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const fetchEvents = async (query = '') => {
    setLoading(true);
    setError('');
    try {
      const params = query.trim() ? { q: query.trim() } : {};
      const { data } = await API.get('/events', { params });
      setEvents(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    API.get('/events')
      .then(({ data }) => {
        if (active) setEvents(data);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Failed to load events');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEvents(search);
  };

  const handleRegister = async (eventId) => {
    setBusyId(eventId);
    setError('');
    try {
      const { data } = await API.post(`/events/${eventId}/register`);
      setEvents((prev) => prev.map((ev) => (ev._id === eventId ? data : ev)));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register for event');
    } finally {
      setBusyId('');
    }
  };

  const handleUnregister = async (eventId) => {
    setBusyId(eventId);
    setError('');
    try {
      const { data } = await API.delete(`/events/${eventId}/register`);
      setEvents((prev) => prev.map((ev) => (ev._id === eventId ? data : ev)));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel registration');
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (eventId) => {
    setBusyId(eventId);
    setError('');
    try {
      await API.delete(`/events/${eventId}`);
      setEvents((prev) => prev.filter((ev) => ev._id !== eventId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete event');
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="vc-container">
      <div className="vc-header">
        <div>
          <h1>Volunteer Events</h1>
          <p className="vc-muted">
            Browse upcoming community opportunities and sign up to help.
          </p>
        </div>
        {user?.role === 'organizer' && (
          <Link to="/create-event" className="vc-btn">
            + Create Event
          </Link>
        )}
      </div>

      <form onSubmit={handleSearch} className="vc-search-bar">
        <input
          type="text"
          className="vc-input"
          style={{ maxWidth: '380px' }}
          placeholder="Search by title, location, or skill..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit" className="vc-btn">
          Search
        </button>
        {search && (
          <button
            type="button"
            className="vc-btn vc-btn-secondary"
            onClick={() => {
              setSearch('');
              fetchEvents('');
            }}
          >
            Clear
          </button>
        )}
      </form>

      {error && <div className="vc-alert-error">{error}</div>}

      {loading ? (
        <p className="vc-muted">Loading events...</p>
      ) : events.length === 0 ? (
        <div className="vc-card">
          <p className="vc-muted">No volunteer events found.</p>
        </div>
      ) : (
        <div className="vc-grid">
          {events.map((event) => (
            <EventCard
              key={event._id}
              event={event}
              user={user}
              onRegister={handleRegister}
              onUnregister={handleUnregister}
              onDelete={handleDelete}
              busyId={busyId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
