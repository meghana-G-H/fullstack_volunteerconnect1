import { useState } from 'react';
import { Link } from 'react-router-dom';

function getId(entity) {
  if (!entity) return null;
  return typeof entity === 'string' ? entity : entity._id;
}

export default function EventCard({
  event,
  user,
  onRegister,
  onUnregister,
  onDelete,
  busyId,
}) {
  const [showVolunteers, setShowVolunteers] = useState(false);

  const organizerId = getId(event.organizerId);
  const isOwner = Boolean(user && user.role === 'organizer' && organizerId === user.id);
  const volunteers = event.volunteersRegistered || [];
  const isRegistered = Boolean(
    user &&
      user.role === 'volunteer' &&
      volunteers.some((volunteer) => getId(volunteer) === user.id)
  );
  const isBusy = busyId === event._id;

  const formattedDate = new Date(event.date).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <article className="vc-card">
      <div>
        <h3 className="vc-card-title">{event.title}</h3>
        <div className="vc-meta">
          <span>Date: {formattedDate}</span>
          <span>Location: {event.location}</span>
          {event.organizerId?.name && <span>Organizer: {event.organizerId.name}</span>}
          <span>Volunteers registered: {volunteers.length}</span>
        </div>
      </div>

      <p style={{ margin: 0 }}>{event.description}</p>

      {event.skillsRequired?.length > 0 && (
        <div className="vc-tags">
          {event.skillsRequired.map((skill, idx) => (
            <span key={`${event._id}-skill-${idx}`} className="vc-badge">
              {skill}
            </span>
          ))}
        </div>
      )}

      {isOwner && showVolunteers && (
        <div className="vc-roster">
          <strong>Registered Volunteers ({volunteers.length})</strong>
          {volunteers.length === 0 ? (
            <p className="vc-muted">No volunteers registered yet.</p>
          ) : (
            <ul>
              {volunteers.map((volunteer) => (
                <li key={getId(volunteer)}>
                  {typeof volunteer === 'string'
                    ? volunteer
                    : `${volunteer.name} (${volunteer.email})`}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="vc-actions">
        {!user && (
          <Link to="/login" className="vc-btn vc-btn-secondary">
            Log in to Register
          </Link>
        )}

        {user?.role === 'volunteer' && (
          isRegistered ? (
            <button
              type="button"
              className="vc-btn vc-btn-danger"
              disabled={isBusy}
              onClick={() => onUnregister(event._id)}
            >
              {isBusy ? 'Updating...' : 'Cancel Registration'}
            </button>
          ) : (
            <button
              type="button"
              className="vc-btn"
              disabled={isBusy}
              onClick={() => onRegister(event._id)}
            >
              {isBusy ? 'Registering...' : 'Register'}
            </button>
          )
        )}

        {isOwner && (
          <>
            <Link to={`/edit-event/${event._id}`} className="vc-btn vc-btn-secondary">
              Edit
            </Link>
            <button
              type="button"
              className="vc-btn vc-btn-secondary"
              onClick={() => setShowVolunteers((prev) => !prev)}
            >
              {showVolunteers ? 'Hide Roster' : `Roster (${volunteers.length})`}
            </button>
            <button
              type="button"
              className="vc-btn vc-btn-danger"
              disabled={isBusy}
              onClick={() => onDelete(event._id)}
            >
              {isBusy ? 'Deleting...' : 'Delete'}
            </button>
          </>
        )}
      </div>
    </article>
  );
}
