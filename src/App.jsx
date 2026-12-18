import { useEffect, useLayoutEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, useLocation, Navigate, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Rooms from './pages/Rooms';
import RoomDetail from './pages/RoomDetail';
import Dining from './pages/Dining';
import DiningDetail from './pages/DiningDetail';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import Contact from './pages/Contact';
import Gallery from './pages/Gallery';
import VideoTours from './pages/VideoTours';
import Location from './pages/Location';
import Feedback from './pages/Feedback';
import LegalPage from './pages/LegalPage';

// Admin Components
import AdminLayout from './admin/AdminLayout';
import Dashboard from './admin/Dashboard';
import ManageRooms from './admin/ManageRooms';
import RoomEditor from './admin/RoomEditor';
import SiteSettings from './admin/SiteSettings';
import ManageDining from './admin/ManageDining';
import DiningEditor from './admin/DiningEditor';
import ManageBookings from './admin/ManageBookings';
import ManageMessages from './admin/ManageMessages';
import ManageGallery from './admin/ManageGallery';
import ManageEvents from './admin/ManageEvents';
import EventEditor from './admin/EventEditor';
import AlbumEditor from './admin/AlbumEditor';
import ManageSlider from './admin/ManageSlider';
import SliderEditor from './admin/SliderEditor';
import ManageVideos from './admin/ManageVideos';
import ManageBanner from './admin/ManageBanner';
import BannerEditor from './admin/BannerEditor';
import ManageNotices from './admin/ManageNotices';
import NoticeEditor from './admin/NoticeEditor';
import ManageSocial from './admin/ManageSocial';
import EmailSetup from './admin/EmailSetup';
import ManageHeader from './admin/ManageHeader';
import ManageMenu from './admin/ManageMenu';
import MessageReply from './admin/MessageReply';
import ManageLocation from './admin/ManageLocation';
import ManageCompany from './admin/ManageCompany';
import ManageSecurity from './admin/ManageSecurity';
import HomeSection from './admin/HomeSection';
import ManageFooter from './admin/ManageFooter';
import ManageReplyTemplates from './admin/ManageReplyTemplates';
import Login from './admin/Login';

import { apiRequest, clearAdminAuthentication } from './services/apiClient';

import PromoBanner from './components/PromoBanner';
import NoticeBanner from './components/NoticeBanner';


const ADMIN_IDLE_TIMEOUT_MS = 15 * 60 * 1000;
const ADMIN_HEARTBEAT_INTERVAL_MS = 15 * 1000;
const ADMIN_ACTIVITY_STORAGE_KEY = 'adminLastActivityAt';

const SecurityHandler = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!location.pathname.startsWith('/admin') || location.pathname === '/admin/login') return;
    if (!localStorage.getItem('adminToken')) return;
    if (!localStorage.getItem(ADMIN_ACTIVITY_STORAGE_KEY)) {
      localStorage.setItem(ADMIN_ACTIVITY_STORAGE_KEY, String(Date.now()));
    }

    let timeoutTimer;
    let logoutStarted = false;

    const getLastActivity = () => {
      const timestamp = Number(localStorage.getItem(ADMIN_ACTIVITY_STORAGE_KEY));
      return Number.isFinite(timestamp) && timestamp > 0 ? timestamp : Date.now();
    };

    const endSession = (message) => {
      if (logoutStarted) return;
      logoutStarted = true;
      apiRequest('/admin/logout', { method: 'POST' }).catch((error) => {
        if (error.status !== 401) console.error('Could not revoke the admin session:', error);
      });
      clearAdminAuthentication();
      navigate('/admin/login', { state: { message } });
    };

    const scheduleLogout = () => {
      if (timeoutTimer) clearTimeout(timeoutTimer);
      const elapsed = Math.max(0, Date.now() - getLastActivity());
      const remaining = ADMIN_IDLE_TIMEOUT_MS - elapsed;
      if (remaining <= 0) {
        endSession('Session expired due to inactivity.');
      } else {
        timeoutTimer = setTimeout(
          () => endSession('Session expired due to inactivity.'),
          remaining,
        );
      }
    };

    const recordActivity = () => {
      const now = Date.now();
      if (now - getLastActivity() >= 1000) {
        localStorage.setItem(ADMIN_ACTIVITY_STORAGE_KEY, String(now));
      }
      scheduleLogout();
    };

    const syncActivity = (event) => {
      if (event.key === ADMIN_ACTIVITY_STORAGE_KEY) scheduleLogout();
    };

    const sendHeartbeat = async () => {
      try {
        await apiRequest('/admin/session/heartbeat', {
          method: 'POST',
          body: JSON.stringify({
            active: Date.now() - getLastActivity() < ADMIN_IDLE_TIMEOUT_MS,
          }),
        });
      } catch (error) {
        if (error.status === 401) {
          endSession('Your administrator session has expired. Please sign in again.');
        } else {
          console.error('Could not check the admin session:', error);
        }
      }
    };

    const events = ['pointerdown', 'mousemove', 'keydown', 'scroll', 'touchstart'];
    events.forEach(name => document.addEventListener(name, recordActivity, { passive: true }));
    window.addEventListener('storage', syncActivity);
    document.addEventListener('visibilitychange', sendHeartbeat);

    scheduleLogout();
    sendHeartbeat();
    const heartbeatTimer = setInterval(sendHeartbeat, ADMIN_HEARTBEAT_INTERVAL_MS);

    return () => {
      if (timeoutTimer) clearTimeout(timeoutTimer);
      clearInterval(heartbeatTimer);
      events.forEach(name => document.removeEventListener(name, recordActivity));
      window.removeEventListener('storage', syncActivity);
      document.removeEventListener('visibilitychange', sendHeartbeat);
    };
  }, [location.pathname, navigate]);

  return null;
};

const ProtectedRoute = () => {
  const location = useLocation();
  const token = localStorage.getItem('adminToken');
  const [verification, setVerification] = useState({
    token: null,
    status: 'checking',
    message: '',
  });

  useEffect(() => {
    let mounted = true;

    if (!token) {
      clearAdminAuthentication();
      return () => {
        mounted = false;
      };
    }

    apiRequest('/admin/session/heartbeat', {
      method: 'POST',
      body: JSON.stringify({ active: true }),
    })
      .then(() => {
        if (mounted) setVerification({ token, status: 'authenticated', message: '' });
      })
      .catch((error) => {
        if (!mounted) return;
        if (error.status === 401) {
          clearAdminAuthentication();
          setVerification({
            token,
            status: 'unauthenticated',
            message: 'Your administrator session has expired. Please sign in again.',
          });
        } else {
          setVerification({
            token,
            status: 'error',
            message: 'Could not verify your administrator session. Check your connection and retry.',
          });
        }
      });

    return () => {
      mounted = false;
    };
  }, [token]);

  const currentVerification = !token
    ? { status: 'unauthenticated', message: '' }
    : verification.token === token
      ? verification
      : { status: 'checking', message: '' };

  if (currentVerification.status === 'checking') {
    return <div role="status" style={{ padding: 32, textAlign: 'center' }}>Verifying administrator session…</div>;
  }
  if (currentVerification.status === 'error') {
    return (
      <div role="alert" style={{ padding: 32, textAlign: 'center' }}>
        {currentVerification.message}{' '}
        <button type="button" onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }
  if (currentVerification.status === 'unauthenticated') {
    return (
      <Navigate
        to="/admin/login"
        state={{ from: location, message: currentVerification.message || undefined }}
        replace
      />
    );
  }

  return <Outlet />;
};

const AppContent = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  useLayoutEffect(() => {
    if (location.hash) {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }

    window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  const [reloadRedirect] = useState(() => {
    const navigationType = performance.getEntriesByType('navigation')[0]?.type
      ?? (performance.navigation?.type === 1 ? 'reload' : null);
    if (navigationType !== 'reload') return null;

    if (isAdmin) {
      return location.pathname !== '/admin/login'
        ? { key: location.key, path: '/admin', state: { collapseMenuGroups: true } }
        : null;
    }

    return location.pathname !== '/'
      ? { key: location.key, path: '/', state: null }
      : null;
  });

  if (reloadRedirect && location.key === reloadRedirect.key) {
    return <Navigate to={reloadRedirect.path} replace state={reloadRedirect.state} />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <SecurityHandler />
      {!isAdmin && <NoticeBanner />}
      {!isAdmin && <PromoBanner />}
      {!isAdmin && <Navbar />}
      
      <main style={{ flex: 1 }}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/rooms/:slug" element={<RoomDetail />} />
          <Route path="/dining" element={<Dining />} />
          <Route path="/dining/:slug" element={<DiningDetail />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:slug" element={<EventDetail />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/video-tours" element={<VideoTours />} />
          <Route path="/location" element={<Location />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/privacy" element={<LegalPage />} />
          <Route path="/terms" element={<LegalPage />} />

          {/* Admin Routes (Protected) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="home-section" element={<HomeSection />} />
              <Route path="rooms" element={<ManageRooms />} />
              <Route path="rooms/add" element={<RoomEditor />} />
              <Route path="rooms/edit/:slug" element={<RoomEditor />} />
              <Route path="dining" element={<ManageDining />} />
              <Route path="dining/add" element={<DiningEditor />} />
              <Route path="dining/edit/:slug" element={<DiningEditor />} />
              <Route path="bookings" element={<ManageBookings />} />
              <Route path="messages" element={<ManageMessages />} />
              <Route path="messages/reply/:id" element={<MessageReply />} />
              <Route path="events" element={<ManageEvents />} />
              <Route path="events/add" element={<EventEditor />} />
              <Route path="events/edit/:slug" element={<EventEditor />} />
              <Route path="gallery" element={<ManageGallery />} />
              <Route path="gallery/album/:albumName" element={<AlbumEditor />} />
              <Route path="videos" element={<ManageVideos />} />
              <Route path="slider" element={<ManageSlider />} />
              <Route path="slider/add" element={<SliderEditor />} />
              <Route path="slider/edit/:id" element={<SliderEditor />} />
              <Route path="banner" element={<ManageBanner />} />
              <Route path="banner/add" element={<BannerEditor />} />
              <Route path="banner/edit/:id" element={<BannerEditor />} />
              <Route path="notice" element={<ManageNotices />} />
              <Route path="notice/add" element={<NoticeEditor />} />
              <Route path="notice/edit/:id" element={<NoticeEditor />} />
              <Route path="social" element={<ManageSocial />} />
              <Route path="setup/header" element={<ManageHeader />} />
              <Route path="setup/menu" element={<ManageMenu />} />
              <Route path="setup/location" element={<ManageLocation />} />
              <Route path="setup/email" element={<EmailSetup />} />
              <Route path="footer" element={<ManageFooter />} />
              <Route path="system/company" element={<ManageCompany />} />
              <Route path="system/security" element={<ManageSecurity />} />
              <Route path="communication/reply-templates" element={<ManageReplyTemplates />} />
              <Route path="settings" element={<SiteSettings />} />
            </Route>
          </Route>
          <Route path="/admin/login" element={<Login />} />
        </Routes>
      </main>

      {!isAdmin && <Footer />}
    </div>
  );
};

function App() {
  return (
    <Router basename={import.meta.env.BASE_URL}>
      <AppContent />
    </Router>
  );
}

export default App;
