import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  EyeOff,
  LockKeyhole,
  UserRound,
} from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import './login.css';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { companyDetails, notify, API_URL, logActivity, fetchAllSettings } = useHotel();
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const brandName = companyDetails?.displayName || companyDetails?.name || 'Hotel Admin';
  const notice = error || location.state?.message;
  const isInformationalNotice = !error && Boolean(location.state?.message);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('isAdminAuthenticated', 'true');
        sessionStorage.setItem('isAdminAuthenticated', 'true');
        await fetchAllSettings();
        logActivity('Login');
        notify('Login successful! Welcome back.', 'success');
        navigate('/admin');
      } else {
        setError(data.message || 'Invalid credentials. Please try again.');
      }
    } catch (loginError) {
      console.error('Login error:', loginError);
      setError('Connection failed. Please check your internet or server status.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="admin-login">
      <section className="admin-login__brand">
        <div className="admin-login__brand-copy">
          <p className="admin-login__eyebrow">Website Management Portal</p>
          <h1>Manage Your <span>Website</span></h1>
        </div>

        <div className="admin-login__brand-footer">
          <span>{brandName}</span>
          <Link to="/">Return to website</Link>
        </div>
      </section>

      <section className="admin-login__panel" aria-labelledby="admin-login-title">
        <div className="admin-login__card">
          <h2 id="admin-login-title">Welcome back</h2>
          <p className="admin-login__card-description">
            Sign in with your administrator credentials to continue.
          </p>

          {notice && (
            <div
              className={`admin-login__notice${isInformationalNotice ? ' is-informational' : ''}`}
              role="alert"
            >
              <AlertCircle size={18} />
              <span>{notice}</span>
            </div>
          )}

          <form className="admin-login__form" onSubmit={handleLogin}>
            <div className="admin-login__field">
              <label className="admin-login__visually-hidden" htmlFor="login-username">Username</label>
              <div className="admin-login__input-wrap">
                <input
                  id="login-username"
                  name="username"
                  type="text"
                  value={credentials.username}
                  onChange={event => setCredentials({ ...credentials, username: event.target.value })}
                  placeholder="Username"
                  autoComplete="username"
                  required
                />
                <span className="admin-login__input-icon" aria-hidden="true">
                  <UserRound size={19} />
                </span>
              </div>
            </div>

            <div className="admin-login__field">
              <label className="admin-login__visually-hidden" htmlFor="login-password">Password</label>
              <div className="admin-login__input-wrap">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={credentials.password}
                  onChange={event => setCredentials({ ...credentials, password: event.target.value })}
                  placeholder="Password"
                  autoComplete="current-password"
                  required
                />
                <button
                  className="admin-login__password-toggle"
                  type="button"
                  onClick={() => setShowPassword(value => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="admin-login__form-actions">
              <span className="admin-login__secure-note">
                <LockKeyhole size={15} />
                Secure sign-in
              </span>
              <button className="admin-login__submit" type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <span className="admin-login__spinner" />
                    <span>Signing in...</span>
                  </>
                ) : 'Sign in'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
};

export default Login;
