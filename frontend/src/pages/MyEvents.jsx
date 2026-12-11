import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';
import EventCard from '../components/EventCard';

export default function MyEvents({ user }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(Boolean(user));
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    if (!user) return;

    let active = true;
    API.get('/events/my')
      .then(({ data }) => {
        if (active) {
          setEvents(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Failed to load your events');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  if (!user) {
    return (
      <div className="vc-container">
        <div className="vc-form-card">
          <h2>Sign In Required</h2>
          <p className="vc-muted" style={{ marginBottom: '16px' }}>
            Please log in to view your events.
          </p>
          <Link to="/login" className="vc-btn">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const handleUnregister = async (eventId) => {
    setBusyId(eventId);
    setError('');
    try {
      await API.delete(`/events/${eventId}/register`);
      setEvents((prev) => prev.filter((ev) => ev._id !== eventId));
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

  const isOrganizer = user.role === 'organizer';

  return (
    <div className="vc-container">
      <div className="vc-header">
        <div>
          <h1>{isOrganizer ? 'My Organized Events' : 'My Registered Events'}</h1>
          <p className="vc-muted">
            {isOrganizer
              ? 'Manage your events and review volunteer rosters.'
              : 'Events you have signed up to volunteer for.'}
          </p>
        </div>
        {isOrganizer ? (
          <Link to="/create-event" className="vc-btn">
            + Create Event
          </Link>
        ) : (
          <Link to="/" className="vc-btn vc-btn-secondary">
            Browse All Events
          </Link>
        )}
      </div>

      {error && <div className="vc-alert-error">{error}</div>}

      {loading ? (
        <p className="vc-muted">Loading your events...</p>
      ) : events.length === 0 ? (
        <div className="vc-card">
          <p className="vc-muted">
            {isOrganizer
              ? 'You have not created any events yet.'
              : 'You have not registered for any events yet.'}
          </p>
        </div>
      ) : (
        <div className="vc-grid">
          {events.map((event) => (
            <EventCard
              key={event._id}
              event={event}
              user={user}
              onRegister={() => {}}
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
