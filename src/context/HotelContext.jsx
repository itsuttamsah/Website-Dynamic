import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { bookingsData as initialBookings } from '../data/bookings';
import { messagesData as initialMessages } from '../data/messages';
import { apiRequest, API_URL } from '../services/apiClient';

const HotelContext = createContext();

// Old browser content is intentionally ignored so MySQL is the only content source.
const readLegacyContent = () => null;
const initialRooms = {};
const initialDining = {};
const initialEvents = {};
const initialGallery = [];
const initialVideos = [];
const initialSlider = [];

const serializeSettings = (settings) => ({
  ...settings,
  bookings: settings.bookings.map((booking) => {
    const record = { ...booking };
    // Guest identity images require a dedicated secure storage workflow.
    delete record.idImage;
    return record;
  }),
});

const sanitizeData = (data, fallback = '') => {
  if (!data) return data;
  
  // Handle objects (Rooms, Dining, Events)
  if (typeof data === 'object' && !Array.isArray(data)) {
    const sanitized = { ...data };
    Object.keys(sanitized).forEach(key => {
      if (typeof sanitized[key] === 'object') {
        sanitized[key] = sanitizeData(sanitized[key], fallback);
      } else if (typeof sanitized[key] === 'string') {
        const val = sanitized[key];
        // Only replace temporary blobs, not valid base64 or external URLs
        if (val.startsWith('blob:')) {
          sanitized[key] = fallback;
        }
      }
    });
    return sanitized;
  }
  
  // Handle arrays (Gallery, Notices)
  if (Array.isArray(data)) {
    return data.map(item => sanitizeData(item, fallback));
  }
  
  return data;
};

// Utility to strip unwanted /hotel/ prefix from stored paths
const cleanPath = (path) => {
  if (typeof path !== 'string') return path;
  if (path.startsWith('/hotel/')) {
    return path.replace('/hotel/', '/');
  }
  return path;
};

export const HotelProvider = ({ children }) => {
  const [rooms, setRooms] = useState(() => {
    const saved = readLegacyContent();
    return saved ? sanitizeData(JSON.parse(saved)) : initialRooms;
  });
  const [dining, setDining] = useState(() => {
    const saved = readLegacyContent();
    return saved ? sanitizeData(JSON.parse(saved)) : initialDining;
  });
  const [events, setEvents] = useState(() => {
    const saved = readLegacyContent();
    return saved ? sanitizeData(JSON.parse(saved)) : initialEvents;
  });
  const [footerSettings, setFooterSettings] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : {
      address: '',
      phone: '',
      email: '',
      socials: { facebook: '', instagram: '', twitter: '' },
      aboutText: '',
    };
  });
  const [gallery, setGallery] = useState(() => {
    const saved = readLegacyContent();
    return saved ? sanitizeData(JSON.parse(saved)) : initialGallery;
  });
  const [bookings, setBookings] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : initialBookings;
  });
  const [messages, setMessages] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : initialMessages;
  });
  const [notices, setNotices] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : [];
  });

  const [roomsHero, setRoomsHero] = useState(() => {
    const saved = readLegacyContent();
    return saved ? sanitizeData(JSON.parse(saved)) : {
      tagline: '',
      text: '',
      description: '',
      introTitle: '',
      introDesc: '',
      stats: [],
      image: ''
    };
  });

  const [diningHero, setDiningHero] = useState(() => {
    const saved = readLegacyContent();
    return saved ? sanitizeData(JSON.parse(saved)) : {
      tagline: '',
      text: '',
      description: '',
      introTitle: '',
      introDesc: '',
      stats: [],
      image: ''
    };
  });

  const [eventsHero, setEventsHero] = useState(() => {
    const saved = readLegacyContent();
    return saved ? sanitizeData(JSON.parse(saved)) : {
      tagline: '',
      text: '',
      description: '',
      introTitle: '',
      introDesc: '',
      stats: [],
      image: ''
    };
  });
  const [galleryHero, setGalleryHero] = useState(() => {
    const saved = readLegacyContent();
    return saved ? sanitizeData(JSON.parse(saved)) : {
      tagline: '',
      text: '',
      description: '',
      introTitle: '',
      introDesc: '',
      stats: [],
      image: ''
    };
  });

  const [customAlbums, setCustomAlbums] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : [];
  });

  const [videosHero, setVideosHero] = useState(() => {
    const saved = readLegacyContent();
    return saved ? sanitizeData(JSON.parse(saved)) : {
      tagline: '',
      text: '',
      description: '',
      introTitle: '',
      introDesc: '',
      stats: [],
      image: ''
    };
  });

  const [contactHero, setContactHero] = useState(() => {
    const saved = readLegacyContent();
    return saved ? sanitizeData(JSON.parse(saved)) : {
      tagline: '',
      text: '',
      description: '',
      introTitle: '',
      introDesc: '',
      stats: [],
      image: ''
    };
  });

  const [heroHighlightWords, setHeroHighlightWords] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : [];
  });

  const [bookingSuccessTitle, setBookingSuccessTitle] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : 'Booking Confirmed!';
  });

  const [adminUser, setAdminUser] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : {
      name: '',
      email: '',
      role: 'Admin'
    };
  });

  const [diningSignatureFeatures, setDiningSignatureFeatures] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : [];
  });

  const [diningRatingTagline, setDiningRatingTagline] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : '';
  });

  const [locationSettings, setLocationSettings] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : {
      title: '',
      subtitle: '',
      introTitle: '',
      introDesc: '',
      mapEmbedUrl: '',
      landmarks: []
    };
  });

  const [companyDetails, setCompanyDetails] = useState(() => {
    const saved = readLegacyContent();
    const defaultData = {
      name: '',
      displayName: '',
      tagline: '',
      regNumber: '',
      panNumber: '',
      address: '',
      phone: '',
      whatsapp: '',
      email: '',
      website: '',
      establishedYear: '',
      businessHours: '',
      bio: ''
    };
    return saved ? { ...defaultData, ...JSON.parse(saved) } : defaultData;
  });

  const [adminSettings, setAdminSettings] = useState(() => {
    const saved = readLegacyContent();
    const defaultData = {
      username: '',
      adminName: '',
      adminEmail: '',
      twoFactorEnabled: false,
      loginAlerts: true,
      sessionTimeout: '15' // minutes
    };
    return saved ? { ...defaultData, ...JSON.parse(saved) } : defaultData;
  });

  const [adminActivity, setAdminActivity] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : [];
  });

  const [bookingEmailTemplates, setBookingEmailTemplates] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : {
      confirmed: {
        subject: 'Your Booking at [HotelName] is Confirmed! 🎉',
        body: `Dear [GuestName],\n\nGreat news! Your booking has been confirmed.\n\nBooking ID: [BookingID]\nRoom/Service: [ItemName]\nCheck-In: [CheckIn]\nCheck-Out: [CheckOut]\nTotal Amount: [TotalAmount]\n\nWe look forward to welcoming you!\n\nWarm regards,\n[HotelName] Team`
      },
      'checked-in': {
        subject: 'Welcome to [HotelName]! Your Check-In is Complete 🏨',
        body: `Dear [GuestName],\n\nWelcome! You have successfully checked in.\n\nBooking ID: [BookingID]\nRoom/Service: [ItemName]\nCheck-Out Date: [CheckOut]\n\nIf you need any assistance, please contact our front desk.\n\nEnjoy your stay!\n\n[HotelName] Team`
      },
      'checked-out': {
        subject: 'Thank You for Staying at [HotelName]! 🌟',
        body: `Dear [GuestName],\n\nThank you for choosing [HotelName]! We hope you had a wonderful stay.\n\nBooking ID: [BookingID]\nCheck-Out: [CheckOut]\n\nWe would love to welcome you back soon. Please share your feedback with us!\n\nWith appreciation,\n[HotelName] Team`
      },
      cancelled: {
        subject: 'Your Booking at [HotelName] Has Been Cancelled',
        body: `Dear [GuestName],\n\nWe regret to inform you that your booking has been cancelled.\n\nBooking ID: [BookingID]\nRoom/Service: [ItemName]\n\nIf you believe this is a mistake, please contact us immediately.\n\nSincerely,\n[HotelName] Team`
      },
      messageReply: {
        subject: 'Re: [Subject]',
        body: `Dear [GuestName],\n\nThank you for contacting [HotelName].\n\n[ReplyBody]\n\nBest regards,\n[HotelName] Team`
      },
      feedbackReply: {
        subject: 'Thank You for Your Feedback – [HotelName]',
        body: `Dear [GuestName],\n\nThank you for your feedback! We truly value your opinion.\n\n[ReplyBody]\n\nWarm regards,\n[HotelName] Team`
      }
    };
  });

  const [emailSettings, setEmailSettings] = useState(() => {
    const saved = readLegacyContent();
    const defaultData = {
      mode: 'smtp', // 'smtp' or 'emailjs'
      smtp_host: '',
      smtp_port: '',
      smtp_user: '',
      smtp_pass: '',
      smtp_security: 'tls',
      fromName: '',
      autoReplyEnabled: false,
      autoReplyMessage: '',
    };
    return saved ? { ...defaultData, ...JSON.parse(saved) } : defaultData;
  });

  const [homeContent, setHomeContent] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : {
      introBadge: '',
      introTitle: '',
      introDesc: '',
      aboutImage: ''
    };
  });

  const [homeFeatures, setHomeFeatures] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : [];
  });

  const [homeSections, setHomeSections] = useState(() => {
    const saved = readLegacyContent();
    const defaultData = {
      stats: {
        show: false,
        items: []
      },
      testimonials: {
        show: false,
        items: []
      },
      cta: {
        show: false,
        title: '',
        primaryBtnText: '',
        primaryBtnLink: '/rooms',
        secondaryBtnText: '',
        secondaryBtnLink: '/contact'
      },
      visibility: {
        about: false,
        stats: false,
        features: false,
        rooms: false,
        gallery: false,
        reviews: false,
        dining: false,
        cta: false
      },
      featuredRoomSlugs: [],
      galleryPhotos: [],
      featuredDiningSlug: null,
      mosaicPhotos: [],
      mosaicBadge: '',
      mosaicTitle: '',
      ctaImage: ''
    };

    if (!saved) return defaultData;
    const parsed = JSON.parse(saved);
    return { ...defaultData, ...parsed, visibility: { ...defaultData.visibility, ...(parsed.visibility || {}) } };
  });


  const [slider, setSlider] = useState(() => {
    try {
      const saved = readLegacyContent();
      if (!saved || saved === 'undefined') return initialSlider || [];
      const parsed = JSON.parse(saved);
      return (parsed ? sanitizeData(parsed) : initialSlider) || [];
    } catch (e) {
      console.error("Error loading slider data", e);
      return initialSlider || [];
    }
  });

  const [promoBanners, setPromoBanners] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : [];
  });

  const [headerSettings, setHeaderSettings] = useState(() => {
    const saved = readLegacyContent();
    const defaults = {
      logoText: '',
      logoImage: '',
      logoWhiteImage: '',
      logoMobileImage: '',
      logoMobileWhiteImage: '',
      stickyHeader: true,
    };
    if (!saved) return defaults;
    try {
      const parsed = JSON.parse(saved);
      return { ...defaults, ...parsed };
    } catch {
      return defaults;
    }
  });

  const updateHeaderSettings = (settings) => {
    setHeaderSettings(settings);
  };
  
  const [siteIdentity, setSiteIdentity] = useState(() => {
    const saved = readLegacyContent();
    const defaults = {
      title: '',
      favicon: '',
      metaDescription: ''
    };
    if (!saved) return defaults;
    try {
      const parsed = JSON.parse(saved);
      return { 
        ...defaults, 
        ...parsed,
        favicon: cleanPath(parsed.favicon || defaults.favicon)
      };
    } catch {
      return defaults;
    }
  });

  // Dynamic Title & Favicon Watcher
  useEffect(() => {
    if (siteIdentity.title) {
      document.title = siteIdentity.title;
    }
    
    if (siteIdentity.favicon) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.getElementsByTagName('head')[0].appendChild(link);
      }
      link.href = siteIdentity.favicon;
    }
  }, [siteIdentity]);

  const updateSiteIdentity = (data) => {
    setSiteIdentity(data);
  };


  const [footerContent, setFooterContent] = useState(() => {

    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : {
      brandName: '',
      brandDesc: '',
      socials: {
        facebook: '',
        instagram: '',
        twitter: ''
      },
      contact: {
        address: '',
        phone: '',
        email: ''
      },
      newsletterTitle: '',
      newsletterDesc: '',
      copyright: '',
      legalLinks: [],
      quickLinks: []
    };
  });

  const [legalContent, setLegalContent] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : {
      privacy: {
        title: '',
        content: ''
      },
      terms: {
        title: '',
        content: ''
      }
    };
  });

  const [menuLinks, setMenuLinks] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : [
      { name: 'Home', path: '/' },
      { name: 'Rooms', path: '/rooms', useDynamicRooms: true },
      { name: 'Restaurant', path: '/dining', useDynamicDining: true },
      { name: 'Events', path: '/events', useDynamicEvents: true },
      { 
        name: 'Gallery', 
        path: '/gallery', 
        dropdown: [
          { name: 'Photo Gallery', path: '/gallery' },
          { name: 'Video Tours', path: '/video-tours' }
        ] 
      },
      { 
        name: 'Contact', 
        path: '/contact', 
        dropdown: [
          { name: 'Get In Touch', path: '/contact' },
          { name: 'Location', path: '/location' },
          { name: 'Feedback & Suggestions', path: '/feedback' }
        ] 
      },
    ];
  });


  const [videos, setVideos] = useState(() => {
    const saved = readLegacyContent();
    return saved ? sanitizeData(JSON.parse(saved)) : initialVideos;
  });






  const [sentEmails, setSentEmails] = useState(() => {
    const saved = readLegacyContent();
    return saved ? JSON.parse(saved) : [];
  });

  const [settingsLoaded, setSettingsLoaded] = useState(false);


  const persistCollectionItem = async (method, collection, slug, record) => {
    const labels = { rooms: 'Room', dining: 'Restaurant', events: 'Event' };
    const actions = { POST: 'created', PUT: 'updated', DELETE: 'deleted' };
    const basePath = `/content/${collection}`;
    const url = method === 'POST'
      ? basePath
      : `${basePath}/${encodeURIComponent(slug)}`;
    const body = method === 'POST'
      ? JSON.stringify({ slug, record })
      : method === 'DELETE' ? undefined : JSON.stringify(record);

    try {
      await apiRequest(url, { method, body });
      return true;
    } catch (error) {
      notify(`${labels[collection]} could not be ${actions[method]}: ${error.message}`, 'error');
      return false;
    }
  };

  // Room, dining and event records are persisted to their own MySQL tables.
  const addRoom = async (slug, data) => {
    if (!await persistCollectionItem('POST', 'rooms', slug, data)) return false;
    setRooms((previous) => ({ ...previous, [slug]: data }));
    return true;
  };
  const updateRoom = async (slug, data) => {
    const updated = { ...rooms[slug], ...data };
    if (!await persistCollectionItem('PUT', 'rooms', slug, updated)) return false;
    setRooms((previous) => ({ ...previous, [slug]: updated }));
    return true;
  };
  const deleteRoom = async (slug) => {
    if (!await persistCollectionItem('DELETE', 'rooms', slug)) return false;
    setRooms((previous) => {
      const next = { ...previous };
      delete next[slug];
      return next;
    });
    return true;
  };

  const addDining = async (slug, data) => {
    if (!await persistCollectionItem('POST', 'dining', slug, data)) return false;
    setDining((previous) => ({ ...previous, [slug]: data }));
    return true;
  };
  const updateDining = async (slug, data) => {
    const updated = { ...dining[slug], ...data };
    if (!await persistCollectionItem('PUT', 'dining', slug, updated)) return false;
    setDining((previous) => ({ ...previous, [slug]: updated }));
    return true;
  };
  const deleteDining = async (slug) => {
    if (!await persistCollectionItem('DELETE', 'dining', slug)) return false;
    setDining((previous) => {
      const next = { ...previous };
      delete next[slug];
      return next;
    });
    return true;
  };

  const addEvent = async (slug, data) => {
    if (!await persistCollectionItem('POST', 'events', slug, data)) return false;
    setEvents((previous) => ({ ...previous, [slug]: data }));
    return true;
  };
  const updateEvent = async (slug, data) => {
    const updated = { ...events[slug], ...data };
    if (!await persistCollectionItem('PUT', 'events', slug, updated)) return false;
    setEvents((previous) => ({ ...previous, [slug]: updated }));
    return true;
  };
  const deleteEvent = async (slug) => {
    if (!await persistCollectionItem('DELETE', 'events', slug)) return false;
    setEvents((previous) => {
      const next = { ...previous };
      delete next[slug];
      return next;
    });
    return true;
  };

  // NOTICE ACTIONS
  const addNotice = (notice) => setNotices(prev => [...prev, { ...notice, id: Date.now() }]);
  const updateNotice = (id, data) => setNotices(prev => prev.map(n => n.id === id ? { ...n, ...data } : n));
  const deleteNotice = (id) => setNotices(prev => prev.filter(n => n.id !== id));
  const updateNoticeStatus = (id, status) => setNotices(prev => prev.map(n => n.id === id ? { ...n, status } : n));

  // FOOTER ACTIONS
  const updateFooter = (newSettings) => setFooterSettings(newSettings);

  // COMPANY ACTIONS
  const updateCompanyDetails = (data) => setCompanyDetails(data);

  // ADMIN ACTIONS
  const updateAdminSettings = (data) => setAdminSettings(data);
  const logActivity = (type) => {
    setAdminActivity(prev => {
      const ua = navigator.userAgent;
      let browser = 'Browser';
      if (ua.includes('Chrome')) browser = 'Chrome';
      else if (ua.includes('Firefox')) browser = 'Firefox';
      else if (ua.includes('Safari')) browser = 'Safari';
      
      let os = 'Unknown OS';
      if (ua.includes('Win')) os = 'Windows';
      else if (ua.includes('Mac')) os = 'Mac';
      else if (ua.includes('Linux')) os = 'Linux';
      else if (ua.includes('Android')) os = 'Android';
      else if (ua.includes('like Mac')) os = 'iOS';

      const newActivity = {
        type,
        time: new Date().toISOString(),
        device: `${browser} on ${os}`
      };
      
      const newState = [newActivity, ...prev].slice(0, 10); // Keep last 10
      return newState;
    });
  };

  // GALLERY ACTIONS
  const addGalleryItem = (item) => setGallery(prev => [...prev, { ...item, id: item.id || Date.now() }]);
  const deleteGalleryItem = (id) => setGallery(prev => prev.filter(g => g.id !== id));
  
  const addAlbum = (name) => {
    if (!customAlbums.includes(name)) {
      setCustomAlbums(prev => [...prev, name]);
    }
  };

  const updateAlbumName = (oldName, newName) => {
    setGallery(prev => prev.map(item => item.category === oldName ? { ...item, category: newName } : item));
    setCustomAlbums(prev => prev.map(a => a === oldName ? newName : a));
  };

  const deleteAlbumAndPhotos = (name) => {
    setGallery(prev => prev.filter(item => item.category !== name));
    setCustomAlbums(prev => prev.filter(a => a !== name));
  };

  // VIDEO ACTIONS
  const addVideo = (video) => setVideos(prev => [...prev, { ...video, id: Date.now() }]);
  const updateVideo = (id, data) => setVideos(prev => prev.map(v => v.id === id ? { ...v, ...data } : v));
  const deleteVideo = (id) => setVideos(prev => prev.filter(v => v.id !== id));

  // SLIDER ACTIONS
  const addSliderItem = (item) => setSlider(prev => [...prev, { ...item, id: Date.now() }]);
  const updateSliderItem = (id, data) => setSlider(prev => prev.map(s => s.id === id ? { ...s, ...data } : s));
  const deleteSliderItem = (id) => setSlider(prev => prev.filter(s => s.id !== id));


  // BOOKING ACTIONS
  const addBooking = async (bookingData) => {
    const newBooking = {
      ...bookingData,
      id: `BKG-${crypto.randomUUID()}`,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    try {
      const bookingForServer = { ...newBooking };
      delete bookingForServer.idImage;
      await apiRequest('/bookings/add', {
        method: 'POST',
        body: JSON.stringify(bookingForServer)
      });
      setBookings(prev => [newBooking, ...prev]);
    } catch (error) {
      notify(`Booking could not be saved: ${error.message}`, 'error');
      throw error;
    }
  };
  const updateBookingStatus = async (id, status) => {
    const booking = bookings.find((item) => item.id === id);
    if (!booking) return;

    try {
      const { booking: updatedBooking } = await apiRequest(`/bookings/status/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setBookings((prev) => prev.map((item) => item.id === id ? updatedBooking : item));

      const template = bookingEmailTemplates?.[status];
      if (template && updatedBooking.email) {
        const hotelName = companyDetails?.displayName || emailSettings.fromName || '';
        const fmt = (date) => date ? new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A';
        const body = template.body
          .replace(/\[GuestName\]/g, updatedBooking.guestName || 'Guest')
          .replace(/\[BookingID\]/g, updatedBooking.id || '')
          .replace(/\[ItemName\]/g, updatedBooking.itemName || updatedBooking.roomType || '')
          .replace(/\[CheckIn\]/g, fmt(updatedBooking.checkIn))
          .replace(/\[CheckOut\]/g, fmt(updatedBooking.checkOut))
          .replace(/\[TotalAmount\]/g, updatedBooking.totalAmount ? `$${updatedBooking.totalAmount}` : 'N/A')
          .replace(/\[HotelName\]/g, hotelName);
        const subject = template.subject
          .replace(/\[HotelName\]/g, hotelName)
          .replace(/\[GuestName\]/g, updatedBooking.guestName || 'Guest');
        await logSentEmail(updatedBooking.email, subject, body.replace(/\n/g, '<br>'), 'Booking Status');
      }
    } catch (error) {
      notify(`Booking status could not be saved: ${error.message}`, 'error');
    }
  };

  // MESSAGE ACTIONS
  const addMessage = async (messageData) => {
    const newMessage = {
      ...messageData,
      id: `MSG-${crypto.randomUUID()}`,
      status: 'unread',
      replies: [],
      createdAt: new Date().toISOString()
    };
    
    try {
      await apiRequest('/messages/add', {
        method: 'POST',
        body: JSON.stringify(newMessage),
      });
      setMessages((prev) => [newMessage, ...prev]);
    } catch (error) {
      notify(`Message could not be saved: ${error.message}`, 'error');
      throw error;
    }

    // 1. Auto-Reply to Guest
    if (emailSettings.autoReplyEnabled && messageData.email && messageData.email.includes('@')) {
      await logSentEmail(
        messageData.email, 
        `Re: ${messageData.subject || 'Inquiry Received'}`, 
        emailSettings.autoReplyMessage,
        'Auto-Reply',
        { guestName: messageData.name, subject: messageData.subject }
      );
    }

    // 2. Notification to Admin
    // We send the notification to the email configured in Email Setup (smtp_user)
    const adminEmail = emailSettings.smtp_user || footerSettings.email;
    if (adminEmail) {
      await logSentEmail(
        adminEmail,
        `New Website Message: ${messageData.subject || 'No Subject'}`,
        `<h3>New Message Received</h3>
         <p><strong>From:</strong> ${messageData.name} (${messageData.email})</p>
         <p><strong>Phone:</strong> ${messageData.phone || 'N/A'}</p>
         <p><strong>Subject:</strong> ${messageData.subject}</p>
         <p><strong>Message:</strong></p>
         <p>${messageData.message}</p>`,
        'Admin Notification'
      );
    }

    return newMessage.id;
  };
  const updateMessageStatus = async (id, status) => {
    try {
      const { message } = await apiRequest(`/messages/status/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setMessages((prev) => prev.map((item) => item.id === id ? message : item));
    } catch (error) {
      notify(`Message status could not be saved: ${error.message}`, 'error');
    }
  };

    const processPlaceholders = (text, data = {}) => {
      if (!text) return '';
      let result = text;
      const placeholders = {
        '[GuestName]': data.guestName || 'Guest',
        '[HotelName]': emailSettings.fromName || companyDetails?.displayName || '',
        '[Subject]': data.subject || '',
        '[Date]': new Date().toLocaleDateString(),
      };
      
      Object.keys(placeholders).forEach(key => {
        result = result.replace(new RegExp(key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), placeholders[key]);
      });

      // Convert newlines to HTML breaks for better email formatting
      return result.replace(/\n/g, '<br>');
    };

    const logSentEmail = async (to, subject, body, type = 'Manual', data = {}) => {
      const processedBody = processPlaceholders(body, data);
      
      const newEmail = {
        id: crypto.randomUUID(),
        to,
        subject,
        body: processedBody,
        sentAt: new Date().toISOString(),
        status: 'Sent',
        type
      };

      try {
        const response = await fetch(`${API_URL}/email/send`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to,
            subject,
            body: processedBody,
            type,
            fromName: emailSettings.fromName
          })
        });
        
        const result = await response.json();
        
        if (!response.ok) {
          throw new Error(result.error || 'Backend SMTP Failed');
        }
        
        console.log('Email sent through the backend SMTP service.');
      } catch (error) {
        console.error('Backend SMTP Error:', error);
        newEmail.status = 'Failed';
        notify(`Email failed: ${error.message}. Please check SMTP settings in Admin.`, 'error');
      }

      setSentEmails(prev => [newEmail, ...prev]);
      return newEmail;
    };

  const addReplyToMessage = async (id, replyText, isAuto = false) => {
    const message = messages.find((item) => item.id === id);
    if (!message) return;

    const updatedMessage = {
      ...message,
      status: 'replied',
      replies: [...(message.replies || []), {
        text: replyText,
        sentAt: new Date().toISOString(),
        isAutoReply: isAuto
      }],
    };

    try {
      await apiRequest(`/messages/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: updatedMessage.status, replies: updatedMessage.replies }),
      });
      setMessages((prev) => prev.map((item) => item.id === id ? updatedMessage : item));
      await logSentEmail(
        message.email,
        `Re: ${message.subject}`,
        replyText,
        isAuto ? 'Auto-Reply' : 'Manual Reply',
        { guestName: message.name, subject: message.subject },
      );
    } catch (error) {
      notify(`Reply could not be saved: ${error.message}`, 'error');
    }
  };

  const deleteMessage = async (id) => {
    try {
      await apiRequest(`/messages/${encodeURIComponent(id)}`, { method: 'DELETE' });
      setMessages((prev) => prev.filter((message) => message.id !== id));
    } catch (error) {
      notify(`Message could not be deleted: ${error.message}`, 'error');
    }
  };

  // Computed badge counts for sidebar
  const unreadMessagesCount = messages.filter(m => m.status === 'unread').length;
  const pendingBookingsCount = bookings.filter(b => b.status === 'pending').length;

  const [notification, setNotification] = useState(null);
  
  // Global Booking Modal State
  const [bookingModalConfig, setBookingModalConfig] = useState({ isOpen: false, type: 'room', itemId: null });
  const openBookingModal = (type = 'room', itemId = null) => setBookingModalConfig({ isOpen: true, type, itemId });
  const closeBookingModal = () => setBookingModalConfig(prev => ({ ...prev, isOpen: false }));

  const notify = (message, type = 'success') => {
    if (!message) {
      setNotification(null);
      return;
    }
    setNotification({ message, type });
    // Modals with buttons don't need auto-dismiss
    if (type === 'toast') {
      setTimeout(() => setNotification(null), 4000);
    }
  };

  const applyContent = (data) => {
    if (data.rooms) setRooms(data.rooms);
    if (data.dining) setDining(data.dining);
    if (data.events) setEvents(data.events);
    if (data.footerSettings) setFooterSettings(data.footerSettings);
    if (data.gallery) setGallery(data.gallery);
    if (data.bookings) setBookings(data.bookings);
    if (data.messages) setMessages(data.messages);
    if (data.notices) setNotices(data.notices);
    if (data.roomsHero) setRoomsHero(data.roomsHero);
    if (data.diningHero) setDiningHero(data.diningHero);
    if (data.eventsHero) setEventsHero(data.eventsHero);
    if (data.galleryHero) setGalleryHero(data.galleryHero);
    if (data.customAlbums) setCustomAlbums(data.customAlbums);
    if (data.videosHero) setVideosHero(data.videosHero);
    if (data.contactHero) setContactHero(data.contactHero);
    if (data.heroHighlightWords) setHeroHighlightWords(data.heroHighlightWords);
    if (data.bookingSuccessTitle) setBookingSuccessTitle(data.bookingSuccessTitle);
    if (data.adminUser) setAdminUser(data.adminUser);
    if (data.diningSignatureFeatures) setDiningSignatureFeatures(data.diningSignatureFeatures);
    if (data.diningRatingTagline) setDiningRatingTagline(data.diningRatingTagline);
    if (data.locationSettings) setLocationSettings(data.locationSettings);
    if (data.companyDetails) setCompanyDetails(data.companyDetails);
    if (data.adminSettings) setAdminSettings(data.adminSettings);
    if (data.emailSettings) setEmailSettings(data.emailSettings);
    if (data.homeContent) setHomeContent(data.homeContent);
    if (data.homeFeatures) setHomeFeatures(data.homeFeatures);
    if (data.homeSections) setHomeSections(data.homeSections);
    if (data.legalContent) setLegalContent(data.legalContent);
    if (data.slider) setSlider(data.slider);
    if (data.promoBanners) setPromoBanners(data.promoBanners);
    if (data.headerSettings) setHeaderSettings(data.headerSettings);
    if (data.siteIdentity) setSiteIdentity(data.siteIdentity);
    if (data.footerContent) setFooterContent(data.footerContent);
    if (data.menuLinks) setMenuLinks(data.menuLinks);
    if (data.videos) setVideos(data.videos);
  };

  const fetchAllSettings = async () => {
    try {
      const data = await apiRequest('/settings');
      applyContent(data);

      if (localStorage.getItem('adminToken')) {
        const emailData = await apiRequest('/email/sent');
        setSentEmails(emailData.emails || []);
      }
    } catch (error) {
      console.error('Content loading failed:', error);
      notify(`Could not load content from MySQL: ${error.message}`, 'error');
    } finally {
      setSettingsLoaded(true);
    }
  };

  const fetchSettingsRef = useRef(fetchAllSettings);
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) fetchSettingsRef.current();
    });
    return () => {
      active = false;
    };
  }, []);

  const buildSettingsPayload = () => serializeSettings({
    rooms, dining, events, footerSettings, gallery, notices, roomsHero, diningHero,
    eventsHero, galleryHero, customAlbums, videosHero, contactHero, heroHighlightWords,
    bookingSuccessTitle, adminUser, diningSignatureFeatures, diningRatingTagline,
    locationSettings, companyDetails, adminSettings, emailSettings, homeContent,
    homeFeatures, homeSections, legalContent, slider, promoBanners, headerSettings,
    siteIdentity, footerContent, menuLinks, videos, bookings, messages, adminActivity,
  });

  const saveAllSettings = async (specificSettings = null, silent = false) => {
    try {
      await apiRequest('/settings', {
        method: 'POST',
        body: JSON.stringify(specificSettings || buildSettingsPayload()),
      });

      if (!silent) notify('All settings saved to MySQL.', 'success');
      return true;
    } catch (error) {
      console.error('Save error:', error);
      notify(`Error: ${error.message}`, 'error');
      return false;
    }
  };

  useEffect(() => {
    if (!settingsLoaded || !localStorage.getItem('adminToken')) return undefined;
    const payload = serializeSettings({
      footerSettings, gallery, notices, roomsHero, diningHero,
      eventsHero, galleryHero, customAlbums, videosHero, contactHero, heroHighlightWords,
      bookingSuccessTitle, adminUser, diningSignatureFeatures, diningRatingTagline,
      locationSettings, companyDetails, adminSettings, emailSettings, homeContent,
      homeFeatures, homeSections, legalContent, slider, promoBanners, headerSettings,
      siteIdentity, footerContent, menuLinks, videos, bookings, messages, adminActivity,
    });
    const timeout = setTimeout(() => {
      apiRequest('/settings', {
        method: 'POST',
        body: JSON.stringify(payload),
      }).catch((error) => {
        console.error('Automatic MySQL save failed:', error);
        setNotification({ message: `Automatic save failed: ${error.message}`, type: 'error' });
      });
    }, 700);
    return () => clearTimeout(timeout);
  }, [
    settingsLoaded, footerSettings, gallery, notices,
    roomsHero, diningHero, eventsHero, galleryHero, customAlbums, videosHero,
    contactHero, heroHighlightWords, bookingSuccessTitle, adminUser,
    diningSignatureFeatures, diningRatingTagline, locationSettings, companyDetails,
    adminSettings, emailSettings, homeContent, homeFeatures, homeSections,
    legalContent, slider, promoBanners, headerSettings, siteIdentity, footerContent,
    menuLinks, videos, bookings, messages, adminActivity,
  ]);

  const updateHomeSections = (data) => {
    setHomeSections(data);
  };

  const updateFooterContent = (data) => {
    setFooterContent(data);
  }; 

  const updateLegalContent = (data) => {
    setLegalContent(data);
  };

  const updateEmailSettings = async (settings) => {
    setEmailSettings(settings);
  };

  const purgeDemoRecords = async () => {
    try {
      await apiRequest('/admin/demo-data', { method: 'DELETE' });
      setBookings([]);
      setMessages([]);
      setSentEmails([]);
      notify('Bookings, messages, and sent email history were deleted.', 'success');
    } catch (error) {
      notify(`Could not clear records: ${error.message}`, 'error');
    }
  };

  return (
    <HotelContext.Provider value={{
      rooms, dining, events, footerSettings, gallery, bookings, messages,
      updateRoom, addRoom, deleteRoom,
      updateDining, addDining, deleteDining,
      updateFooter,
      addGalleryItem, deleteGalleryItem,
      updateEvent, addEvent, deleteEvent,
      notices, addNotice, updateNotice, deleteNotice, updateNoticeStatus,
      galleryHero, setGalleryHero, customAlbums, setCustomAlbums, addAlbum, updateAlbumName, deleteAlbumAndPhotos,
      updateBookingStatus, addBooking,
      adminActivity, logActivity,
      addMessage, updateMessageStatus, deleteMessage, addReplyToMessage,
      unreadMessagesCount, pendingBookingsCount,
      notification, notify,
      roomsHero, setRoomsHero,
      diningHero, setDiningHero,
      eventsHero, setEventsHero,
      videos, addVideo, updateVideo, deleteVideo,
      videosHero, setVideosHero,
      contactHero, setContactHero,
      emailSettings, setEmailSettings, updateEmailSettings,
      locationSettings, setLocationSettings,
      headerSettings, setHeaderSettings, updateHeaderSettings,
      menuLinks, setMenuLinks,
      companyDetails, updateCompanyDetails,
      adminSettings, updateAdminSettings,
      sentEmails, logSentEmail,
      promoBanners, setPromoBanners,
      bookingModalConfig, openBookingModal, closeBookingModal,
      slider, addSliderItem, updateSliderItem, deleteSliderItem,
      homeContent, setHomeContent, 
      homeFeatures, setHomeFeatures,
      homeSections, setHomeSections: updateHomeSections,
      siteIdentity, updateSiteIdentity,
      footerContent, setFooterContent: updateFooterContent,
      legalContent, setLegalContent: updateLegalContent,
      adminUser, setAdminUser,
      diningSignatureFeatures, setDiningSignatureFeatures,
      diningRatingTagline, setDiningRatingTagline,
      heroHighlightWords, setHeroHighlightWords,
      bookingSuccessTitle, setBookingSuccessTitle,
      bookingEmailTemplates, setBookingEmailTemplates,
      API_URL,
      saveAllSettings,
      fetchAllSettings,
      purgeDemoRecords,
    }}>
      {children}
    </HotelContext.Provider>
  );
};

// Keep the provider and its context hook together as the shared state boundary.
// eslint-disable-next-line react-refresh/only-export-components
export const useHotel = () => useContext(HotelContext);
