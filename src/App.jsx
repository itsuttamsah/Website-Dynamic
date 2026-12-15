import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate, useNavigate } from 'react-router-dom';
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

import { useHotel } from './context/HotelContext';

import PromoBanner from './components/PromoBanner';
import NoticeBanner from './components/NoticeBanner';


// Security Handler for Session Timeout
const SecurityHandler = () => {
  const { adminSettings } = useHotel();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!location.pathname.startsWith('/admin') || location.pathname === '/admin/login') return;

    const timeoutMins = parseInt(adminSettings.sessionTimeout) || 60;
    const timeoutMs = timeoutMins * 60 * 1000;
    let timeoutTimer;

    const performLogout = () => {
      sessionStorage.removeItem('isAdminAuthenticated');
      localStorage.removeItem('isAdminAuthenticated'); // Clear both just in case
      navigate('/admin/login', { state: { message: 'Session expired due to inactivity.' } });
    };

    const resetTimer = () => {
      if (timeoutTimer) clearTimeout(timeoutTimer);
      timeoutTimer = setTimeout(performLogout, timeoutMs);
    };

    // Events to track activity
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(name => document.addEventListener(name, resetTimer));
    
    resetTimer(); // Initialize

    return () => {
      if (timeoutTimer) clearTimeout(timeoutTimer);
      events.forEach(name => document.removeEventListener(name, resetTimer));
    };
  }, [adminSettings.sessionTimeout, location.pathname, navigate]);

  return null;
};

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = sessionStorage.getItem('isAdminAuthenticated') === 'true' || 
                          localStorage.getItem('isAdminAuthenticated') === 'true';
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
};

const AppContent = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const [reloadRedirectKey] = useState(() => {
    const navigationType = performance.getEntriesByType('navigation')[0]?.type;
    return navigationType === 'reload' && !isAdmin && location.pathname !== '/'
      ? location.key
      : null;
  });

  if (reloadRedirectKey !== null && location.key === reloadRedirectKey) {
    return <Navigate to="/" replace />;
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
          <Route path="/admin" element={<ProtectedRoute><AdminLayout><Dashboard /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/home-section" element={<ProtectedRoute><AdminLayout><HomeSection /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/rooms" element={<ProtectedRoute><AdminLayout><ManageRooms /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/rooms/add" element={<ProtectedRoute><AdminLayout><RoomEditor /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/rooms/edit/:slug" element={<ProtectedRoute><AdminLayout><RoomEditor /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/dining" element={<ProtectedRoute><AdminLayout><ManageDining /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/dining/add" element={<ProtectedRoute><AdminLayout><DiningEditor /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/dining/edit/:slug" element={<ProtectedRoute><AdminLayout><DiningEditor /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/bookings" element={<ProtectedRoute><AdminLayout><ManageBookings /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/messages" element={<ProtectedRoute><AdminLayout><ManageMessages /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/messages/reply/:id" element={<ProtectedRoute><AdminLayout><MessageReply /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/events" element={<ProtectedRoute><AdminLayout><ManageEvents /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/events/add" element={<ProtectedRoute><AdminLayout><EventEditor /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/events/edit/:slug" element={<ProtectedRoute><AdminLayout><EventEditor /></AdminLayout></ProtectedRoute>} />
          
          <Route path="/admin/gallery" element={<ProtectedRoute><AdminLayout><ManageGallery /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/gallery/album/:albumName" element={<ProtectedRoute><AdminLayout><AlbumEditor /></AdminLayout></ProtectedRoute>} />
          
          <Route path="/admin/videos" element={<ProtectedRoute><AdminLayout><ManageVideos /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/slider" element={<ProtectedRoute><AdminLayout><ManageSlider /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/slider/add" element={<ProtectedRoute><AdminLayout><SliderEditor /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/slider/edit/:id" element={<ProtectedRoute><AdminLayout><SliderEditor /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/banner" element={<ProtectedRoute><AdminLayout><ManageBanner /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/banner/add" element={<ProtectedRoute><AdminLayout><BannerEditor /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/banner/edit/:id" element={<ProtectedRoute><AdminLayout><BannerEditor /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/notice" element={<ProtectedRoute><AdminLayout><ManageNotices /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/notice/add" element={<ProtectedRoute><AdminLayout><NoticeEditor /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/notice/edit/:id" element={<ProtectedRoute><AdminLayout><NoticeEditor /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/social" element={<ProtectedRoute><AdminLayout><ManageSocial /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/setup/header" element={<ProtectedRoute><AdminLayout><ManageHeader /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/setup/menu" element={<ProtectedRoute><AdminLayout><ManageMenu /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/setup/location" element={<ProtectedRoute><AdminLayout><ManageLocation /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/setup/email" element={<ProtectedRoute><AdminLayout><EmailSetup /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/footer" element={<ProtectedRoute><AdminLayout><ManageFooter /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/system/company" element={<ProtectedRoute><AdminLayout><ManageCompany /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/system/security" element={<ProtectedRoute><AdminLayout><ManageSecurity /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/communication/reply-templates" element={<ProtectedRoute><AdminLayout><ManageReplyTemplates /></AdminLayout></ProtectedRoute>} />

          <Route path="/admin/settings" element={<ProtectedRoute><AdminLayout><SiteSettings /></AdminLayout></ProtectedRoute>} />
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
