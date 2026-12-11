import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import API from '../api';

function toLocalDateTimeInput(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

export default function CreateEvent({ user }) {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    skillsRequired: '',
  });
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditing) return;

    let active = true;
    API.get(`/events/${id}`)
      .then(({ data }) => {
        if (!active) return;
        setFormData({
          title: data.title || '',
          description: data.description || '',
          date: toLocalDateTimeInput(data.date),
          location: data.location || '',
          skillsRequired: (data.skillsRequired || []).join(', '),
        });
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Failed to load event');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, isEditing]);

  if (!user || user.role !== 'organizer') {
    return (
      <div className="vc-container">
        <div className="vc-form-card">
          <h2>Organizer Access Required</h2>
          <p className="vc-muted" style={{ marginBottom: '16px' }}>
            Please log in with an Event Organizer account to create or edit events.
          </p>
          <Link to="/login" className="vc-btn">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const payload = {
      ...formData,
      date: new Date(formData.date).toISOString(),
    };

    try {
      if (isEditing) {
        await API.put(`/events/${id}`, payload);
      } else {
        await API.post('/events', payload);
      }
      navigate('/my-events');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save event');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="vc-container">
      <div className="vc-form-card" style={{ maxWidth: '580px' }}>
        <h2>{isEditing ? 'Edit Volunteer Event' : 'Create Volunteer Event'}</h2>
        {error && <div className="vc-alert-error">{error}</div>}
        {loading ? (
          <p className="vc-muted">Loading event details...</p>
        ) : (
          <form onSubmit={handleSubmit} className="vc-form">
            <div className="vc-field">
              <label htmlFor="event-title">Event Title</label>
              <input
                id="event-title"
                type="text"
                className="vc-input"
                placeholder="e.g. Neighborhood Park Cleanup"
                value={formData.title}
                required
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div className="vc-field">
              <label htmlFor="event-description">Description</label>
              <textarea
                id="event-description"
                className="vc-input"
                rows={4}
                placeholder="Describe the event activities and expectations..."
                value={formData.description}
                required
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="vc-field">
              <label htmlFor="event-date">Date & Time</label>
              <input
                id="event-date"
                type="datetime-local"
                className="vc-input"
                value={formData.date}
                required
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>

            <div className="vc-field">
              <label htmlFor="event-location">Location</label>
              <input
                id="event-location"
                type="text"
                className="vc-input"
                placeholder="e.g. Central Community Park"
                value={formData.location}
                required
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </div>

            <div className="vc-field">
              <label htmlFor="event-skills">Skills Required (comma-separated)</label>
              <input
                id="event-skills"
                type="text"
                className="vc-input"
                placeholder="e.g. First Aid, Teamwork, Logistics"
                value={formData.skillsRequired}
                onChange={(e) => setFormData({ ...formData, skillsRequired: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
              <button type="submit" className="vc-btn" disabled={submitting}>
                {submitting ? 'Saving...' : isEditing ? 'Update Event' : 'Publish Event'}
              </button>
              <Link to="/my-events" className="vc-btn vc-btn-secondary">
                Cancel
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
