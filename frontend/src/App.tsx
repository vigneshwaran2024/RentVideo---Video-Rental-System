import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ApiError,
  AuthSession,
  createVideo,
  deleteVideo,
  fetchVideos,
  loginUser,
  registerUser,
  Role,
  updateVideo,
  Video,
  VideoPayload,
} from './api';

type AuthMode = 'login' | 'register';

type FormState = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: Role | '';
};

type VideoFormState = {
  title: string;
  director: string;
  genre: string;
  available: boolean;
};

const emptyAuthForm: FormState = {
  email: '',
  password: '',
  firstName: '',
  lastName: '',
  role: '',
};

const emptyVideoForm: VideoFormState = {
  title: '',
  director: '',
  genre: '',
  available: true,
};

const sessionKey = 'video-rent-session';

function readInitialSession(): AuthSession | null {
  const raw = localStorage.getItem(sessionKey);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as AuthSession;
  } catch {
    localStorage.removeItem(sessionKey);
    return null;
  }
}

function toVideoPayload(form: VideoFormState): VideoPayload {
  return {
    title: form.title.trim(),
    director: form.director.trim(),
    genre: form.genre.trim(),
    available: form.available,
  };
}

function App() {
  const [mode, setMode] = useState<AuthMode>('login');
  const [authForm, setAuthForm] = useState<FormState>(emptyAuthForm);
  const [videoForm, setVideoForm] = useState<VideoFormState>(emptyVideoForm);
  const [session, setSession] = useState<AuthSession | null>(() => readInitialSession());
  const [videos, setVideos] = useState<Video[]>([]);
  const [editingVideoId, setEditingVideoId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string>('');
  const [error, setError] = useState<string>('');

  const isAdmin = session?.role === 'ADMIN';
  const displayName = useMemo(() => {
    if (!session) {
      return 'Guest';
    }
    return `${session.firstName} ${session.lastName}`.trim();
  }, [session]);

  useEffect(() => {
    if (!session) {
      setVideos([]);
      return;
    }

    void refreshVideos(session);
  }, [session]);

  async function refreshVideos(activeSession: AuthSession) {
    setLoading(true);
    setError('');
    try {
      const nextVideos = await fetchVideos(activeSession);
      setVideos(nextVideos);
    } catch (caught) {
      setError(readError(caught));
    } finally {
      setLoading(false);
    }
  }

  function readError(caught: unknown) {
    if (typeof caught === 'object' && caught && 'message' in caught) {
      return (caught as ApiError).message;
    }
    return 'Something went wrong';
  }

  function persistSession(nextSession: AuthSession | null) {
    setSession(nextSession);
    if (nextSession) {
      localStorage.setItem(sessionKey, JSON.stringify(nextSession));
    } else {
      localStorage.removeItem(sessionKey);
    }
  }

  async function handleAuthSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      if (mode === 'register') {
        const response = await registerUser(authForm);
        setMessage(`Account created for ${response.email}. You can log in now.`);
        setMode('login');
        setAuthForm((current) => ({ ...current, password: '' }));
      } else {
        const response = await loginUser(authForm.email, authForm.password);
        persistSession({
          email: authForm.email,
          password: authForm.password,
          role: response.role,
          firstName: authForm.firstName || response.email.split('@')[0],
          lastName: authForm.lastName || response.role,
        });
        setMessage(`${response.message} Signed in as ${response.email}.`);
      }
    } catch (caught) {
      setError(readError(caught));
    } finally {
      setLoading(false);
    }
  }

  async function handleVideoSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session || !isAdmin) {
      return;
    }

    setError('');
    setMessage('');
    setLoading(true);

    try {
      const payload = toVideoPayload(videoForm);
      if (editingVideoId) {
        await updateVideo(session, editingVideoId, payload);
        setMessage('Video updated successfully.');
      } else {
        await createVideo(session, payload);
        setMessage('Video created successfully.');
      }
      setVideoForm(emptyVideoForm);
      setEditingVideoId(null);
      await refreshVideos(session);
    } catch (caught) {
      setError(readError(caught));
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(videoId: number) {
    if (!session || !isAdmin) {
      return;
    }

    setError('');
    setMessage('');
    setLoading(true);

    try {
      await deleteVideo(session, videoId);
      setMessage('Video deleted successfully.');
      await refreshVideos(session);
    } catch (caught) {
      setError(readError(caught));
    } finally {
      setLoading(false);
    }
  }

  function startEdit(video: Video) {
    setEditingVideoId(video.id);
    setVideoForm({
      title: video.title,
      director: video.director,
      genre: video.genre,
      available: video.available,
    });
    setMessage(`Editing ${video.title}.`);
  }

  function signOut() {
    persistSession(null);
    setAuthForm(emptyAuthForm);
    setVideoForm(emptyVideoForm);
    setEditingVideoId(null);
    setMessage('Signed out.');
  }

  return (
    <div className="app-shell">
      <div className="ambient ambient-a" />
      <div className="ambient ambient-b" />
      <main className="layout">
        <section className="hero card fade-in">
          <div className="hero-copy">
            <div className="eyebrow">Video Rent System</div>
            <h1>Rentals, access control, and management in one sharp dashboard.</h1>
            <p>
              A focused React experience for customer registration, Basic Auth login, available video browsing,
              and admin-only catalog management powered by the Spring backend.
            </p>
            <div className="hero-metrics">
              <div>
                <strong>{session ? 'Signed in' : 'Guest mode'}</strong>
                <span>{displayName}</span>
              </div>
              <div>
                <strong>{videos.length}</strong>
                <span>Available titles</span>
              </div>
              <div>
                <strong>{isAdmin ? 'ADMIN' : 'CUSTOMER'}</strong>
                <span>Current role</span>
              </div>
            </div>
          </div>

          <div className="hero-panel">
            <div className="panel-slab">
              <span className="dot" />
              <span>Authenticated API flow</span>
            </div>
            <ul>
              <li>Public register and login</li>
              <li>Private video browsing</li>
              <li>Admin create, update, delete</li>
            </ul>
          </div>
        </section>

        <section className="grid two-up">
          <article className="card form-card fade-in">
            <div className="section-head">
              <div>
                <div className="eyebrow">Access</div>
                <h2>{mode === 'login' ? 'Sign in' : 'Create account'}</h2>
              </div>
              <div className="segmented-control">
                <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')} type="button">
                  Login
                </button>
                <button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')} type="button">
                  Register
                </button>
              </div>
            </div>

            <form className="stack" onSubmit={handleAuthSubmit}>
              <label>
                Email
                <input
                  value={authForm.email}
                  onChange={(event) => setAuthForm((current) => ({ ...current, email: event.target.value }))}
                  type="email"
                  placeholder="you@example.com"
                  required
                />
              </label>

              <label>
                Password
                <input
                  value={authForm.password}
                  onChange={(event) => setAuthForm((current) => ({ ...current, password: event.target.value }))}
                  type="password"
                  placeholder="••••••••"
                  required
                />
              </label>

              {mode === 'register' && (
                <div className="split">
                  <label>
                    First name
                    <input
                      value={authForm.firstName}
                      onChange={(event) => setAuthForm((current) => ({ ...current, firstName: event.target.value }))}
                      type="text"
                      placeholder="Jane"
                      required
                    />
                  </label>
                  <label>
                    Last name
                    <input
                      value={authForm.lastName}
                      onChange={(event) => setAuthForm((current) => ({ ...current, lastName: event.target.value }))}
                      type="text"
                      placeholder="Doe"
                      required
                    />
                  </label>
                </div>
              )}

              {mode === 'register' && (
                <label>
                  Role
                  <select
                    value={authForm.role}
                    onChange={(event) => setAuthForm((current) => ({ ...current, role: event.target.value as Role | '' }))}
                  >
                    <option value="">CUSTOMER (default)</option>
                    <option value="CUSTOMER">CUSTOMER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </label>
              )}

              <button className="primary-button" type="submit" disabled={loading}>
                {loading ? 'Working...' : mode === 'login' ? 'Login with Basic Auth' : 'Create account'}
              </button>
            </form>
          </article>

          <article className="card dashboard-card fade-in">
            <div className="section-head">
              <div>
                <div className="eyebrow">Session</div>
                <h2>Dashboard</h2>
              </div>
              {session ? (
                <button className="ghost-button" type="button" onClick={signOut}>
                  Sign out
                </button>
              ) : null}
            </div>

            <div className="session-chip">
              <span>{session ? 'Authenticated' : 'Not authenticated'}</span>
              <strong>{session ? `${session.email} · ${session.role}` : 'Login to unlock private actions'}</strong>
            </div>

            <div className="status-line">{message || 'Use the forms to create accounts, log in, and manage the catalog.'}</div>
            {error ? <div className="error-banner">{error}</div> : null}
          </article>
        </section>

        <section className="card catalogue-card fade-in">
          <div className="section-head">
            <div>
              <div className="eyebrow">Catalog</div>
              <h2>Available videos</h2>
            </div>
            <button className="ghost-button" type="button" onClick={() => session && refreshVideos(session)} disabled={!session || loading}>
              Refresh
            </button>
          </div>

          <div className="video-grid">
            {videos.map((video) => (
              <article className="video-tile" key={video.id}>
                <div className="video-top">
                  <span className="genre-pill">{video.genre}</span>
                  <span className={video.available ? 'availability on' : 'availability off'}>
                    {video.available ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <h3>{video.title}</h3>
                <p>{video.director}</p>
                {isAdmin ? (
                  <div className="tile-actions">
                    <button className="secondary-button" type="button" onClick={() => startEdit(video)}>
                      Edit
                    </button>
                    <button className="danger-button" type="button" onClick={() => handleDelete(video.id)}>
                      Delete
                    </button>
                  </div>
                ) : null}
              </article>
            ))}
            {!videos.length ? (
              <div className="empty-state">
                <strong>No titles loaded yet.</strong>
                <span>Log in to fetch the available catalog from the backend.</span>
              </div>
            ) : null}
          </div>
        </section>

        <section className="card admin-card fade-in">
          <div className="section-head">
            <div>
              <div className="eyebrow">Admin</div>
              <h2>Manage videos</h2>
            </div>
            <span className={isAdmin ? 'role-badge on' : 'role-badge off'}>{isAdmin ? 'ADMIN access' : 'Locked to ADMIN'}</span>
          </div>

          <form className="stack" onSubmit={handleVideoSubmit}>
            <div className="split">
              <label>
                Title
                <input
                  value={videoForm.title}
                  onChange={(event) => setVideoForm((current) => ({ ...current, title: event.target.value }))}
                  type="text"
                  placeholder="Midnight Run"
                  disabled={!isAdmin}
                  required
                />
              </label>
              <label>
                Director
                <input
                  value={videoForm.director}
                  onChange={(event) => setVideoForm((current) => ({ ...current, director: event.target.value }))}
                  type="text"
                  placeholder="Martin Brest"
                  disabled={!isAdmin}
                  required
                />
              </label>
            </div>

            <div className="split">
              <label>
                Genre
                <input
                  value={videoForm.genre}
                  onChange={(event) => setVideoForm((current) => ({ ...current, genre: event.target.value }))}
                  type="text"
                  placeholder="Action"
                  disabled={!isAdmin}
                  required
                />
              </label>
              <label className="availability-toggle">
                Availability
                <button
                  className={videoForm.available ? 'toggle on' : 'toggle'}
                  type="button"
                  onClick={() => setVideoForm((current) => ({ ...current, available: !current.available }))}
                  disabled={!isAdmin}
                >
                  {videoForm.available ? 'Available to rent' : 'Marked unavailable'}
                </button>
              </label>
            </div>

            <div className="form-actions">
              <button className="primary-button" type="submit" disabled={!isAdmin || loading}>
                {editingVideoId ? 'Update video' : 'Create video'}
              </button>
              <button
                className="ghost-button"
                type="button"
                disabled={!isAdmin}
                onClick={() => {
                  setVideoForm(emptyVideoForm);
                  setEditingVideoId(null);
                }}
              >
                Reset
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}

export default App;
