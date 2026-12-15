import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';

const EyeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);

const EyeOffIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);

const ShieldIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { companyDetails, notify, API_URL, logActivity, fetchAllSettings } = useHotel();
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [focusedField, setFocusedField] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTimeout(() => setMounted(true), 50);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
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
    } catch (err) {
      console.error('Login error:', err);
      setError('Connection failed. Please check your internet or server status.');
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle = (field) => ({
    width: '100%',
    padding: '13px 16px',
    backgroundColor: focusedField === field ? 'rgba(188,156,34,0.04)' : 'rgba(255,255,255,0.02)',
    border: `1px solid ${focusedField === field ? 'rgba(188,156,34,0.6)' : 'rgba(255,255,255,0.1)'}`,
    borderRadius: '6px',
    color: '#fff',
    fontSize: '0.9rem',
    outline: 'none',
    transition: 'all 0.3s ease',
    fontFamily: "'Poppins', sans-serif",
    boxSizing: 'border-box',
    boxShadow: focusedField === field ? '0 0 0 3px rgba(188,156,34,0.08)' : 'none',
  });

  return (
    <div style={S.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }

        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-40px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(40px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes pulse-border {
          0%, 100% { box-shadow: 0 0 0 0 rgba(188,156,34,0.4); }
          50%       { box-shadow: 0 0 0 6px rgba(188,156,34,0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .login-left-panel  { animation: slideInLeft  0.9s cubic-bezier(0.16,1,0.3,1) forwards; }
        .login-right-panel { animation: slideInRight 0.9s cubic-bezier(0.16,1,0.3,1) forwards; }

        .login-btn:hover:not(:disabled) {
          background: linear-gradient(135deg, #d4b02a 0%, #bc9c22 100%) !important;
          transform: translateY(-1px);
          box-shadow: 0 8px 25px rgba(188,156,34,0.4) !important;
        }
        .login-btn:active:not(:disabled) { transform: translateY(0); }
        .login-btn:disabled { opacity: 0.75; cursor: not-allowed; }

        .eye-btn:hover { color: #bc9c22 !important; }

        .feature-item { transition: all 0.3s; }
        .feature-item:hover { transform: translateX(4px); }

        input:-webkit-autofill,
        input:-webkit-autofill:focus {
          -webkit-box-shadow: 0 0 0 1000px rgba(20,16,8,0.95) inset !important;
          -webkit-text-fill-color: #fff !important;
          transition: background-color 5000s ease-in-out 0s;
        }
      `}</style>

      {/* ─── LEFT PANEL — Cinematic Showcase ─── */}
      <div
        className="login-left-panel"
        style={{
          ...S.leftPanel,
          opacity: mounted ? 1 : 0,
        }}
      >
        {/* Background image */}
        <div style={S.leftBg} />
        <div style={S.leftOverlay} />

        {/* Content */}
        <div style={S.leftContent}>
          {/* Top badge */}
          <div style={S.leftBadge}>
            <ShieldIcon />
            <span>SECURE ADMINISTRATION PORTAL</span>
          </div>

          {/* Main headline */}
          <div style={S.leftHeadline}>
            <div style={S.goldLine} />
            <h1 style={S.leftTitle}>
              {companyDetails.displayName || companyDetails.name}
            </h1>
            <p style={S.leftSubtitle}>Master Control Dashboard</p>
            <p style={S.leftDesc}>
              Manage every aspect of your property from a single, powerful command centre. Rooms, bookings, galleries, and more — all at your fingertips.
            </p>
          </div>

          {/* Feature pills */}
          <div style={S.featureList}>
            {[
              'Room & Booking Management',
              'Gallery & Media Control',
              'Footer & Brand Settings',
              'Real-time Analytics',
            ].map((f, i) => (
              <div key={i} className="feature-item" style={S.featureItem}>
                <div style={S.featureDot} />
                <span style={S.featureText}>{f}</span>
              </div>
            ))}
          </div>

          {/* Bottom copyright */}
          <p style={S.leftCopyright}>© {new Date().getFullYear()} {companyDetails.name}. All Rights Reserved.</p>
        </div>
      </div>

      {/* ─── RIGHT PANEL — Login Form ─── */}
      <div
        className="login-right-panel"
        style={{
          ...S.rightPanel,
          opacity: mounted ? 1 : 0,
        }}
      >
        <div style={S.formWrapper}>
          {/* Logo mark */}
          <div style={S.logoMark}>
            <div style={S.logoRing}>
              {companyDetails.logo ? (
                <img src={companyDetails.logo} alt="Brand Logo" style={S.logoImg} />
              ) : (
                <span style={S.logoLetter}>{(companyDetails.displayName || companyDetails.name).charAt(0)}</span>
              )}
            </div>
          </div>

          {/* Heading */}
          <div style={S.formHeader}>
            <h2 style={S.formTitle}>Welcome Back</h2>
            <p style={S.formSubtitle}>Sign in to access your admin dashboard</p>
          </div>

          {/* Error/Status message */}
          {(error || location.state?.message) && (
            <div style={{
              ...S.errorBox,
              backgroundColor: location.state?.message && !error ? 'rgba(188,156,34,0.1)' : 'rgba(239,68,68,0.08)',
              borderColor: location.state?.message && !error ? 'rgba(188,156,34,0.3)' : 'rgba(239,68,68,0.25)',
              color: location.state?.message && !error ? '#bc9c22' : '#f87171',
            }}>
              <span>{location.state?.message && !error ? '🕒' : '⚠'}</span> {error || location.state?.message}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} style={S.form}>

            {/* Username */}
            <div style={S.fieldGroup}>
              <label style={S.label}>ADMINISTRATOR ID</label>
              <input
                id="login-username"
                type="text"
                value={credentials.username}
                onChange={e => setCredentials({ ...credentials, username: e.target.value })}
                onFocus={() => setFocusedField('username')}
                onBlur={() => setFocusedField(null)}
                placeholder="Enter your username"
                required
                autoComplete="username"
                style={inputStyle('username')}
              />
            </div>

            {/* Password */}
            <div style={S.fieldGroup}>
              <label style={S.label}>SECURITY KEY</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={credentials.password}
                  onChange={e => setCredentials({ ...credentials, password: e.target.value })}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="••••••••••••"
                  required
                  autoComplete="current-password"
                  style={{ ...inputStyle('password'), paddingRight: '48px' }}
                />
                <button
                  type="button"
                  className="eye-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  style={S.eyeBtn}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>


            {/* Submit */}
            <button
              id="login-submit-btn"
              type="submit"
              className="login-btn"
              disabled={isLoading}
              style={S.loginBtn}
            >
              {isLoading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                  <span style={S.spinner} /> VERIFYING ACCESS...
                </span>
              ) : 'ENTER DASHBOARD'}
            </button>
          </form>

          {/* Footer */}
          <div style={S.formFooter}>
            <div style={S.divider}>
              <div style={S.dividerLine} />
              <span style={S.dividerText}>SECURED</span>
              <div style={S.dividerLine} />
            </div>
            <p style={S.secureNote}>
              <ShieldIcon /> &nbsp; Secured Management Portal

            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const S = {
  page: {
    display: 'flex',
    height: '100vh',
    width: '100vw',
    fontFamily: "'Poppins', sans-serif",
    overflow: 'hidden',
    backgroundColor: '#0a0800',
  },

  /* ── Left Panel ── */
  leftPanel: {
    flex: '1.1',
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  leftBg: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(135deg, #171717, #0a0800)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    filter: 'brightness(0.45)',
  },
  leftOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(135deg, rgba(10,8,0,0.6) 0%, rgba(88,73,16,0.25) 50%, rgba(10,8,0,0.8) 100%)',
  },
  leftContent: {
    position: 'relative',
    zIndex: 2,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    height: '100%',
    padding: '3rem',
  },
  leftBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'rgba(188,156,34,0.12)',
    border: '1px solid rgba(188,156,34,0.25)',
    borderRadius: '999px',
    padding: '6px 16px',
    color: '#bc9c22',
    fontSize: '0.65rem',
    fontWeight: '700',
    letterSpacing: '1.5px',
    width: 'fit-content',
  },
  leftHeadline: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: '1rem',
    marginTop: '-2rem',
  },
  goldLine: {
    width: '48px',
    height: '3px',
    background: 'linear-gradient(90deg, #bc9c22, transparent)',
    borderRadius: '999px',
    marginBottom: '0.5rem',
  },
  leftTitle: {
    fontSize: '3rem',
    fontWeight: '700',
    color: '#fff',
    margin: 0,
    lineHeight: 1.1,
    letterSpacing: '-0.5px',
  },
  leftSubtitle: {
    fontSize: '0.9rem',
    color: '#bc9c22',
    fontWeight: '600',
    letterSpacing: '2px',
    textTransform: 'uppercase',
    margin: 0,
  },
  leftDesc: {
    fontSize: '0.92rem',
    color: 'rgba(255,255,255,0.55)',
    lineHeight: '1.7',
    maxWidth: '380px',
    margin: 0,
    marginTop: '0.5rem',
  },
  featureList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.9rem',
    marginBottom: '1rem',
  },
  featureItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    cursor: 'default',
  },
  featureDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: '#bc9c22',
    flexShrink: 0,
  },
  featureText: {
    fontSize: '0.85rem',
    color: 'rgba(255,255,255,0.65)',
    fontWeight: '400',
  },
  leftCopyright: {
    fontSize: '0.7rem',
    color: 'rgba(255,255,255,0.25)',
    margin: 0,
    letterSpacing: '0.5px',
  },

  /* ── Right Panel ── */
  rightPanel: {
    width: '460px',
    flexShrink: 0,
    backgroundColor: '#0d0b04',
    borderLeft: '1px solid rgba(188,156,34,0.08)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
    overflowY: 'auto',
  },
  formWrapper: {
    width: '100%',
    maxWidth: '360px',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.8rem',
  },

  logoMark: {
    display: 'flex',
    justifyContent: 'center',
  },
  logoRing: {
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    border: '2px solid rgba(188,156,34,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'radial-gradient(circle, rgba(188,156,34,0.08) 0%, transparent 70%)',
    animation: 'pulse-border 3s ease-in-out infinite',
  },
  logoLetter: {
    color: '#bc9c22',
    fontSize: '1.8rem',
    fontWeight: '800',
    lineHeight: 1,
  },
  logoImg: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    borderRadius: '50%',
    padding: '8px'
  },

  formHeader: {
    textAlign: 'center',
  },
  formTitle: {
    color: '#fff',
    fontSize: '1.7rem',
    fontWeight: '700',
    margin: '0 0 0.4rem',
    letterSpacing: '-0.3px',
  },
  formSubtitle: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: '0.85rem',
    margin: 0,
    fontWeight: '400',
  },

  errorBox: {
    backgroundColor: 'rgba(239,68,68,0.08)',
    border: '1px solid rgba(239,68,68,0.25)',
    borderRadius: '6px',
    padding: '12px 16px',
    color: '#f87171',
    fontSize: '0.82rem',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    animation: 'fadeInUp 0.3s ease',
  },

  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.4rem',
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontSize: '0.65rem',
    color: 'rgba(255,255,255,0.4)',
    fontWeight: '700',
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
  },
  eyeBtn: {
    position: 'absolute',
    right: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    color: 'rgba(255,255,255,0.3)',
    cursor: 'pointer',
    padding: '2px',
    display: 'flex',
    alignItems: 'center',
    transition: 'color 0.2s',
  },
  hint: {
    fontSize: '0.72rem',
    color: 'rgba(255,255,255,0.25)',
    margin: '0',
    textAlign: 'center',
  },
  loginBtn: {
    width: '100%',
    height: '46px',
    background: 'linear-gradient(135deg, #c8a824 0%, #a88a1a 100%)',
    border: 'none',
    borderRadius: '6px',
    color: '#fff',
    fontFamily: "'Poppins', sans-serif",
    fontWeight: '700',
    fontSize: '0.82rem',
    letterSpacing: '1.5px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(188,156,34,0.25)',
    marginTop: '0.5rem',
  },
  spinner: {
    display: 'inline-block',
    width: '14px',
    height: '14px',
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff',
    borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
  },

  formFooter: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1rem',
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    width: '100%',
  },
  dividerLine: {
    flex: 1,
    height: '1px',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  dividerText: {
    fontSize: '0.6rem',
    color: 'rgba(255,255,255,0.2)',
    fontWeight: '700',
    letterSpacing: '2px',
  },
  secureNote: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.7rem',
    color: 'rgba(255,255,255,0.2)',
    margin: 0,
  },
};

export default Login;
