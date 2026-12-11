import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Events from './pages/Events';
import CreateEvent from './pages/CreateEvent';
import MyEvents from './pages/MyEvents';
import Register from './pages/register';
import Login from './pages/login';

function readStoredUser() {
  try {
    const token = localStorage.getItem('token');
    const rawUser = localStorage.getItem('user');
    if (!token || !rawUser) return null;
    return JSON.parse(rawUser);
  } catch {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(readStoredUser);

  const handleLogin = (loggedInUser, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <BrowserRouter>
      <nav className="vc-nav">
        <div className="vc-nav-links">
          <Link to="/" className="vc-brand">
            Volunteer Connect
          </Link>
          <Link to="/">Events</Link>
          {user && (
            <Link to="/my-events">
              {user.role === 'organizer' ? 'My Events' : 'My Registrations'}
            </Link>
          )}
          {user?.role === 'organizer' && <Link to="/create-event">Create Event</Link>}
        </div>

        <div className="vc-nav-user">
          {user ? (
            <>
              <span className="vc-badge vc-badge-neutral">
                {user.name} ({user.role})
              </span>
              <button type="button" className="vc-btn vc-btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="vc-btn">
                Register
              </Link>
            </>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Events user={user} />} />
        <Route path="/my-events" element={<MyEvents user={user} />} />
        <Route path="/create-event" element={<CreateEvent user={user} />} />
        <Route path="/edit-event/:id" element={<CreateEvent user={user} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
      </Routes>
    </BrowserRouter>
  );
}
