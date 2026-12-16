import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Calendar, User, Mail, Phone, CreditCard, ChevronDown, Upload } from 'lucide-react';
import { useHotel } from '../context/HotelContext';

const BookingModal = () => {
  const { addBooking, rooms, dining, events, bookingModalConfig, closeBookingModal, companyDetails, headerSettings, bookingSuccessTitle } = useHotel();
  const [step, setStep] = useState(1); // 1: Search, 2: Guest Details, 3: Success
  const [bookingType, setBookingType] = useState('room'); // 'room', 'dining', 'event'
  
  const [formData, setFormData] = useState({
    checkIn: '', checkOut: '', roomType: Object.keys(rooms)[0] || '',
    date: '', time: '', diningType: Object.keys(dining)[0] || '',
    eventType: Object.keys(events)[0] || '', attendees: '',
    guests: 2,
    guestName: '',
    email: '',
    phone: '',
    idType: 'Passport',
    idNumber: '',
    idImage: null,
    country: '',
    address: '',
    isForeigner: false,
    notes: ''
  });

  useEffect(() => {
    if (bookingModalConfig?.isOpen) {
      setStep(1);
      setBookingType(bookingModalConfig.type || 'room');
      if (bookingModalConfig.itemId) {
        setFormData(prev => ({
          ...prev,
          ...(bookingModalConfig.type === 'room' ? { roomType: bookingModalConfig.itemId } : {}),
          ...(bookingModalConfig.type === 'dining' ? { diningType: bookingModalConfig.itemId } : {}),
          ...(bookingModalConfig.type === 'event' ? { eventType: bookingModalConfig.itemId } : {}),
        }));
      }
    }
  }, [bookingModalConfig]);

  if (!bookingModalConfig?.isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, idImage: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNext = () => {
    if (bookingType === 'room' && (!formData.checkIn || !formData.checkOut)) {
      alert("Please select check-in and check-out dates.");
      return;
    }
    if (bookingType === 'dining' && (!formData.date || !formData.time)) {
      alert("Please select a date and time for your dining reservation.");
      return;
    }
    if (bookingType === 'event' && !formData.date) {
      alert("Please select an event date.");
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.guestName || !formData.email || !formData.phone) {
      alert("Please fill in basic contact details.");
      return;
    }
    if (bookingType === 'room' && (!formData.idNumber || !formData.country || !formData.address)) {
      alert("Please fill in ID and address details for room reservations.");
      return;
    }
    
    let bookingData = { ...formData, bookingType, status: 'pending' };

    if (bookingType === 'room') {
      const checkInDate = new Date(formData.checkIn);
      const checkOutDate = new Date(formData.checkOut);
      const nights = Math.max(1, Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24)));
      const selectedRoom = rooms[formData.roomType] || Object.values(rooms)[0];
      const pricePerNight = selectedRoom ? parseInt(String(selectedRoom.price).replace(/\D/g, '')) || 250 : 250;
      bookingData.nights = nights;
      bookingData.totalAmount = nights * pricePerNight;
      bookingData.itemName = selectedRoom ? selectedRoom.title : formData.roomType;
    } else if (bookingType === 'dining') {
      const selectedDining = dining[formData.diningType] || Object.values(dining)[0];
      bookingData.itemName = selectedDining ? selectedDining.title : formData.diningType;
    } else if (bookingType === 'event') {
      const selectedEvent = events[formData.eventType] || Object.values(events)[0];
      bookingData.itemName = selectedEvent ? selectedEvent.title : formData.eventType;
    }

    try {
      await addBooking(bookingData);
      setStep(3);
    } catch {
      // The context already displays the save error; keep the form open for retry.
    }
  };

  const closeAndReset = () => {
    closeBookingModal();
    setTimeout(() => {
      setStep(1);
      setFormData({
        ...formData,
        guestName: '', email: '', phone: '', idNumber: '', idImage: null, 
        country: '', address: '', isForeigner: false, notes: ''
      });
    }, 300);
  };

  return createPortal(
    <div style={S.overlay} onClick={closeAndReset}>
      <div style={S.modal} onClick={e => e.stopPropagation()}>
        <button onClick={closeAndReset} style={S.closeBtn}>
          <X size={20} />
        </button>

        <div className="booking-modal-sidebar" style={{...S.sidebar, backgroundImage: headerSettings?.logoImage ? `url("${headerSettings.logoImage}")` : 'none'}}>
          <div style={S.sidebarContent}>
            <h2 style={S.brandTitle}>{companyDetails?.displayName || headerSettings?.logoText || ''}</h2>
            <div style={S.steps}>
              <div style={{...S.stepIndicator, opacity: step >= 1 ? 1 : 0.5}}>
                <div style={{...S.stepDot, backgroundColor: step >= 1 ? '#d4af37' : 'transparent', border: step >= 1 ? 'none' : '2px solid #fff'}}></div>
                <span>Stay Details</span>
              </div>
              <div style={S.stepLine}></div>
              <div style={{...S.stepIndicator, opacity: step >= 2 ? 1 : 0.5}}>
                <div style={{...S.stepDot, backgroundColor: step >= 2 ? '#d4af37' : 'transparent', border: step >= 2 ? 'none' : '2px solid #fff'}}></div>
                <span>Guest Info</span>
              </div>
              <div style={S.stepLine}></div>
              <div style={{...S.stepIndicator, opacity: step === 3 ? 1 : 0.5}}>
                <div style={{...S.stepDot, backgroundColor: step === 3 ? '#d4af37' : 'transparent', border: step === 3 ? 'none' : '2px solid #fff'}}></div>
                <span>Confirmation</span>
              </div>
            </div>
            
            <div style={S.sidebarFooter}>
              <p>Need help?</p>
              <p style={{fontWeight: 600, marginTop: '4px'}}>{companyDetails?.phone}</p>
            </div>
          </div>
        </div>

        <div style={S.mainContent}>
          {step === 1 && (
            <div className="fade-in" style={{ paddingBottom: '1rem' }}>
              <h2 style={S.title}>Reserve Your Experience</h2>
              <p style={S.subtitle}>Choose your reservation type and details to continue.</p>

              <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                {[
                  { id: 'room', label: 'Room Stay' },
                  { id: 'dining', label: 'Dining Table' },
                  { id: 'event', label: 'Event Venue' }
                ].map(type => (
                  <button 
                    key={type.id}
                    onClick={() => setBookingType(type.id)}
                    style={{
                      flex: 1, padding: '0.8rem', borderRadius: '8px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.85rem',
                      border: bookingType === type.id ? 'none' : '1px solid rgba(200,165,107,0.3)',
                      backgroundColor: bookingType === type.id ? '#d4af37' : 'transparent',
                      color: bookingType === type.id ? '#fff' : '#8c7a42',
                      transition: 'all 0.2s'
                    }}
                  >
                    {type.label}
                  </button>
                ))}
              </div>

              <div style={S.formGrid}>
                {bookingType === 'room' && (
                  <>
                    <div style={S.inputGroup}>
                      <label style={S.label}>Check In</label>
                      <div style={S.inputWrapper}>
                        <Calendar size={18} color="#d4af37" style={S.icon} />
                        <input type="text" onFocus={(e) => e.target.type = 'date'} name="checkIn" value={formData.checkIn} onChange={handleChange} style={S.input} min={new Date().toISOString().split('T')[0]} placeholder="Select Check-in" />
                      </div>
                    </div>
                    <div style={S.inputGroup}>
                      <label style={S.label}>Check Out</label>
                      <div style={S.inputWrapper}>
                        <Calendar size={18} color="#d4af37" style={S.icon} />
                        <input type="text" onFocus={(e) => e.target.type = 'date'} name="checkOut" value={formData.checkOut} onChange={handleChange} style={S.input} min={formData.checkIn || new Date().toISOString().split('T')[0]} placeholder="Select Check-out" />
                      </div>
                    </div>
                    <div style={S.inputGroup}>
                      <label style={S.label}>Guests</label>
                      <div style={S.inputWrapper}>
                        <User size={18} color="#d4af37" style={S.icon} />
                        <select name="guests" value={formData.guests} onChange={handleChange} style={S.select}>
                          {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} {n===1?'Adult':'Adults'}</option>)}
                        </select>
                        <ChevronDown size={16} color="#999" style={{position: 'absolute', right: '12px'}} />
                      </div>
                    </div>
                    <div style={S.inputGroup}>
                      <label style={S.label}>Room Type</label>
                      <div style={S.inputWrapper}>
                        <select name="roomType" value={formData.roomType} onChange={handleChange} style={{...S.select, paddingLeft: '12px'}}>
                          {Object.entries(rooms).map(([slug, room]) => <option key={slug} value={slug}>{room.title} ({room.price})</option>)}
                        </select>
                        <ChevronDown size={16} color="#999" style={{position: 'absolute', right: '12px'}} />
                      </div>
                    </div>
                  </>
                )}

                {bookingType === 'dining' && (
                  <>
                    <div style={S.inputGroup}>
                      <label style={S.label}>Date</label>
                      <div style={S.inputWrapper}>
                        <Calendar size={18} color="#d4af37" style={S.icon} />
                        <input type="text" onFocus={(e) => e.target.type = 'date'} name="date" value={formData.date} onChange={handleChange} style={S.input} min={new Date().toISOString().split('T')[0]} placeholder="Select Date" />
                      </div>
                    </div>
                    <div style={S.inputGroup}>
                      <label style={S.label}>Time</label>
                      <div style={S.inputWrapper}>
                        <input type="time" name="time" value={formData.time} onChange={handleChange} style={{...S.input, paddingLeft: '1.2rem'}} />
                      </div>
                    </div>
                    <div style={S.inputGroup}>
                      <label style={S.label}>Restaurant</label>
                      <div style={S.inputWrapper}>
                        <select name="diningType" value={formData.diningType} onChange={handleChange} style={{...S.select, paddingLeft: '12px'}}>
                          {Object.entries(dining).map(([slug, item]) => <option key={slug} value={slug}>{item.title}</option>)}
                        </select>
                        <ChevronDown size={16} color="#999" style={{position: 'absolute', right: '12px'}} />
                      </div>
                    </div>
                    <div style={S.inputGroup}>
                      <label style={S.label}>Guests</label>
                      <div style={S.inputWrapper}>
                        <User size={18} color="#d4af37" style={S.icon} />
                        <select name="guests" value={formData.guests} onChange={handleChange} style={S.select}>
                          {[1,2,3,4,5,6,7,8,9,10,12,15,20].map(n => <option key={n} value={n}>{n} People</option>)}
                        </select>
                        <ChevronDown size={16} color="#999" style={{position: 'absolute', right: '12px'}} />
                      </div>
                    </div>
                  </>
                )}

                {bookingType === 'event' && (
                  <>
                    <div style={S.inputGroup}>
                      <label style={S.label}>Event Date</label>
                      <div style={S.inputWrapper}>
                        <Calendar size={18} color="#d4af37" style={S.icon} />
                        <input type="text" onFocus={(e) => e.target.type = 'date'} name="date" value={formData.date} onChange={handleChange} style={S.input} min={new Date().toISOString().split('T')[0]} placeholder="Select Event Date" />
                      </div>
                    </div>
                    <div style={S.inputGroup}>
                      <label style={S.label}>Venue</label>
                      <div style={S.inputWrapper}>
                        <select name="eventType" value={formData.eventType} onChange={handleChange} style={{...S.select, paddingLeft: '12px'}}>
                          {Object.entries(events).map(([slug, item]) => <option key={slug} value={slug}>{item.title}</option>)}
                        </select>
                        <ChevronDown size={16} color="#999" style={{position: 'absolute', right: '12px'}} />
                      </div>
                    </div>
                    <div style={S.inputGroup}>
                      <label style={S.label}>Est. Attendees</label>
                      <div style={S.inputWrapper}>
                        <User size={18} color="#d4af37" style={S.icon} />
                        <input type="number" name="attendees" value={formData.attendees} onChange={handleChange} style={S.input} min="10" step="10" />
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div style={S.actionRow}>
                <button onClick={handleNext} style={S.primaryBtn}>
                  Continue to Guest Details
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="fade-in">
              <h2 style={S.title}>Guest Information</h2>
              <p style={S.subtitle}>Please provide your details so we can complete your reservation.</p>

              <form onSubmit={handleSubmit}>
                <div style={S.formGridFull}>
                  <div style={S.inputGroup}>
                    <label style={S.label}>Full Name *</label>
                    <div style={S.inputWrapper}>
                      <User size={18} color="#d4af37" style={S.icon} />
                      <input 
                        type="text" 
                        name="guestName"
                        value={formData.guestName}
                        onChange={handleChange}
                        placeholder="Enter your name"
                        style={S.input}
                        required
                      />
                    </div>
                  </div>

                  <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem'}}>
                    <div style={S.inputGroup}>
                      <label style={S.label}>Email Address *</label>
                      <div style={S.inputWrapper}>
                        <Mail size={18} color="#d4af37" style={S.icon} />
                        <input 
                          type="email" 
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="you@example.com"
                          style={S.input}
                          required
                        />
                      </div>
                    </div>

                    <div style={S.inputGroup}>
                      <label style={S.label}>Phone Number *</label>
                      <div style={S.inputWrapper}>
                        <Phone size={18} color="#d4af37" style={S.icon} />
                        <input 
                          type="tel" 
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="+1 234 567 8900"
                          style={S.input}
                          required
                        />
                      </div>
                    </div>
                  </div>

                    <>
                      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem'}}>
                        <div style={S.inputGroup}>
                          <label style={S.label}>ID Type *</label>
                          <div style={S.inputWrapper}>
                            <CreditCard size={18} color="#d4af37" style={S.icon} />
                            <select name="idType" value={formData.idType} onChange={handleChange} style={{...S.select, paddingLeft: '2.8rem'}}>
                              <option value="Passport">Passport</option>
                              <option value="National ID">National ID</option>
                              <option value="Driving License">Driving License</option>
                            </select>
                            <ChevronDown size={16} color="#999" style={{position: 'absolute', right: '12px'}} />
                          </div>
                        </div>

                        <div style={S.inputGroup}>
                          <label style={S.label}>ID Number *</label>
                          <div style={S.inputWrapper}>
                            <input type="text" name="idNumber" value={formData.idNumber} onChange={handleChange} placeholder="Document Number" style={{...S.input, paddingLeft: '1.2rem'}} required />
                          </div>
                        </div>
                      </div>

                      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem'}}>
                        <div style={S.inputGroup}>
                          <label style={S.label}>Country *</label>
                          <div style={S.inputWrapper}>
                            <input type="text" name="country" value={formData.country} onChange={handleChange} placeholder="Country" style={{...S.input, paddingLeft: '1.2rem'}} required />
                          </div>
                        </div>

                        <div style={S.inputGroup}>
                          <label style={S.label}>Guest Category</label>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', height: '100%', padding: '0 0.5rem' }}>
                            <input type="checkbox" name="isForeigner" checked={formData.isForeigner} onChange={(e) => setFormData(prev => ({ ...prev, isForeigner: e.target.checked }))} id="isForeigner" style={{ width: '18px', height: '18px', accentColor: '#d4af37', cursor: 'pointer' }} />
                            <label htmlFor="isForeigner" style={{ fontSize: '0.95rem', color: '#333', cursor: 'pointer', fontWeight: 500 }}>Is Foreign National?</label>
                          </div>
                        </div>
                      </div>

                      <div style={S.inputGroup}>
                        <label style={S.label}>Full Address *</label>
                        <div style={S.inputWrapper}>
                          <input type="text" name="address" value={formData.address} onChange={handleChange} placeholder="123 Street Name, City, State" style={{...S.input, paddingLeft: '1.2rem'}} required />
                        </div>
                      </div>

                      <div style={{...S.inputGroup, gridColumn: '1 / -1'}}>
                        <label style={S.label}>Upload ID Document (Image)</label>
                        <div style={S.uploadWrapper}>
                          <input type="file" accept="image/*" onChange={handleFileUpload} style={{display: 'none'}} id="id-upload" />
                          <label htmlFor="id-upload" style={S.uploadLabel}>
                            {formData.idImage ? (
                              <div style={{position: 'relative', width: '100%', height: '100%'}}>
                                <img src={formData.idImage} alt="ID Preview" style={S.uploadPreview} />
                                <div style={S.uploadChangeOverlay}>Change Image</div>
                              </div>
                            ) : (
                              <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                                <Upload size={24} color="#d4af37" style={{marginBottom: '0.8rem'}} />
                                <span style={{fontWeight: 600, color: '#333'}}>Click to upload</span>
                                <span style={{fontSize: '0.8rem', color: '#888', marginTop: '0.3rem'}}>Passport, ID, or License (Max 2MB)</span>
                              </div>
                            )}
                          </label>
                        </div>
                      </div>
                    </>

                  <div style={S.inputGroup}>
                    <label style={S.label}>Special Requests (Optional)</label>
                    <textarea 
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder="Any specific preferences or requirements..."
                      style={S.textarea}
                    />
                  </div>
                </div>

                <div style={{...S.actionRow, justifyContent: 'space-between'}}>
                  <button type="button" onClick={() => setStep(1)} style={S.secondaryBtn}>
                    Back
                  </button>
                  <button type="submit" style={S.primaryBtn}>
                    Confirm Reservation
                  </button>
                </div>
              </form>
            </div>
          )}

          {step === 3 && (
            <div className="fade-in" style={S.successContainer}>
              <div style={S.successIconWrap}>
                <div style={S.successIcon}>✓</div>
              </div>
              <h2 style={{...S.title, marginBottom: '0.5rem', textAlign: 'center'}}>{bookingSuccessTitle || 'Booking Confirmed!'}</h2>
              <p style={{...S.subtitle, textAlign: 'center', maxWidth: '400px', margin: '0 auto 2rem'}}>
                Thank you, {formData.guestName.split(' ')[0]}. We've sent a confirmation email to {formData.email} with your booking details.
              </p>
              
              <div style={S.summaryCard}>
                <h4 style={S.summaryTitle}>Reservation Summary</h4>
                <div style={S.summaryGrid}>
                  {bookingType === 'room' && (
                    <>
                      <div><div style={S.summaryLabel}>Check In</div><div style={S.summaryValue}>{new Date(formData.checkIn).toLocaleDateString()}</div></div>
                      <div><div style={S.summaryLabel}>Check Out</div><div style={S.summaryValue}>{new Date(formData.checkOut).toLocaleDateString()}</div></div>
                      <div><div style={S.summaryLabel}>Room</div><div style={S.summaryValue}>{rooms[formData.roomType] ? rooms[formData.roomType].title : formData.roomType}</div></div>
                      <div><div style={S.summaryLabel}>Guests</div><div style={S.summaryValue}>{formData.guests}</div></div>
                    </>
                  )}
                  {bookingType === 'dining' && (
                    <>
                      <div><div style={S.summaryLabel}>Date</div><div style={S.summaryValue}>{new Date(formData.date).toLocaleDateString()}</div></div>
                      <div><div style={S.summaryLabel}>Time</div><div style={S.summaryValue}>{formData.time}</div></div>
                      <div><div style={S.summaryLabel}>Restaurant</div><div style={S.summaryValue}>{dining[formData.diningType] ? dining[formData.diningType].title : formData.diningType}</div></div>
                      <div><div style={S.summaryLabel}>Guests</div><div style={S.summaryValue}>{formData.guests} People</div></div>
                    </>
                  )}
                  {bookingType === 'event' && (
                    <>
                      <div><div style={S.summaryLabel}>Event Date</div><div style={S.summaryValue}>{new Date(formData.date).toLocaleDateString()}</div></div>
                      <div><div style={S.summaryLabel}>Venue</div><div style={S.summaryValue}>{events[formData.eventType] ? events[formData.eventType].title : formData.eventType}</div></div>
                      <div><div style={S.summaryLabel}>Attendees</div><div style={S.summaryValue}>{formData.attendees}</div></div>
                    </>
                  )}
                </div>
              </div>

              <button onClick={closeAndReset} style={{...S.primaryBtn, width: '100%', maxWidth: '300px', margin: '0 auto', display: 'block'}}>
                Close & Return to Site
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

const S = {
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    backdropFilter: 'blur(5px)',
    zIndex: 9999,
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    padding: '2rem 1rem',
    overflowY: 'auto'
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    width: '100%',
    maxWidth: '900px',
    margin: 'auto',
    minHeight: '500px',
    display: 'flex',
    position: 'relative',
    overflow: 'hidden',
    boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)'
  },
  closeBtn: {
    position: 'absolute',
    top: '1.5rem',
    right: '1.5rem',
    background: 'rgba(0,0,0,0.05)',
    border: 'none',
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    zIndex: 10,
    color: '#333',
    transition: 'background 0.2s',
  },
  sidebar: {
    width: '280px',
    backgroundColor: '#111',
    color: '#fff',
    padding: '2.5rem 2rem',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    flexShrink: 0,
    overflowY: 'auto',
  },
  sidebarContent: {
    position: 'relative',
    zIndex: 2,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  brandTitle: {
    fontFamily: 'var(--font-heading)',
    fontSize: '1.5rem',
    color: '#d4af37',
    marginBottom: '3rem',
    letterSpacing: '2px',
  },
  steps: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.8rem',
  },
  stepIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    transition: 'opacity 0.3s',
  },
  stepDot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    transition: 'all 0.3s',
  },
  stepLine: {
    width: '2px',
    height: '20px',
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginLeft: '5px',
  },
  sidebarFooter: {
    marginTop: 'auto',
    fontSize: '0.85rem',
    color: 'rgba(255,255,255,0.7)',
  },
  mainContent: {
    flex: 1,
    padding: 'clamp(1.5rem, 5vw, 3rem) clamp(1.5rem, 6vw, 4rem)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    backgroundColor: '#fdfcf8',
    overflowY: 'auto',
    minWidth: 0,
  },
  title: {
    fontFamily: 'var(--font-heading)',
    fontSize: '2.2rem',
    color: '#2c1f05',
    marginBottom: '0.5rem',
  },
  subtitle: {
    color: '#666',
    fontSize: '0.95rem',
    marginBottom: '2.5rem',
    lineHeight: 1.5,
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2.5rem',
  },
  formGridFull: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    marginBottom: '2.5rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontSize: '0.8rem',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '1px',
    color: '#8c7a42',
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  icon: {
    position: 'absolute',
    left: '12px',
    pointerEvents: 'none',
  },
  input: {
    width: '100%',
    padding: '0.9rem 1rem 0.9rem 2.8rem',
    border: '1px solid rgba(200,165,107,0.3)',
    borderRadius: '6px',
    fontSize: '1rem',
    color: '#333',
    backgroundColor: '#fff',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  select: {
    width: '100%',
    padding: '0.9rem 2.5rem 0.9rem 2.8rem',
    border: '1px solid rgba(200,165,107,0.3)',
    borderRadius: '6px',
    fontSize: '1rem',
    color: '#333',
    backgroundColor: '#fff',
    outline: 'none',
    appearance: 'none',
    cursor: 'pointer',
  },
  textarea: {
    width: '100%',
    padding: '1rem',
    border: '1px solid rgba(200,165,107,0.3)',
    borderRadius: '6px',
    fontSize: '1rem',
    color: '#333',
    backgroundColor: '#fff',
    outline: 'none',
    minHeight: '100px',
    resize: 'vertical',
  },
  actionRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginTop: 'auto',
  },
  primaryBtn: {
    backgroundColor: '#d4af37',
    color: '#fff',
    border: 'none',
    padding: '0.9rem 2.5rem',
    fontSize: '1rem',
    fontWeight: 600,
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  secondaryBtn: {
    backgroundColor: 'transparent',
    color: '#666',
    border: '1px solid #ccc',
    padding: '0.9rem 2.5rem',
    fontSize: '1rem',
    fontWeight: 600,
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  successContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  successIconWrap: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    backgroundColor: 'rgba(200,165,107,0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '1.5rem',
  },
  successIcon: {
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    backgroundColor: '#d4af37',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem',
    fontWeight: 'bold',
  },
  summaryCard: {
    backgroundColor: '#fff',
    border: '1px solid rgba(200,165,107,0.2)',
    borderRadius: '8px',
    padding: '1.5rem',
    width: '100%',
    marginBottom: '2.5rem',
  },
  summaryTitle: {
    fontSize: '0.9rem',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    color: '#d4af37',
    marginBottom: '1rem',
    fontWeight: 600,
  },
  summaryGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1.2rem',
  },
  summaryLabel: {
    fontSize: '0.8rem',
    color: '#888',
    marginBottom: '0.2rem',
  },
  summaryValue: {
    fontSize: '1rem',
    color: '#222',
    fontWeight: 500,
  },
  uploadWrapper: {
    width: '100%',
    height: '140px',
    border: '2px dashed rgba(200,165,107,0.4)',
    borderRadius: '8px',
    backgroundColor: 'rgba(200,165,107,0.02)',
    position: 'relative',
    overflow: 'hidden',
    transition: 'all 0.2s',
  },
  uploadLabel: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
    cursor: 'pointer',
  },
  uploadPreview: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    backgroundColor: '#000',
  },
  uploadChangeOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0,
    fontWeight: 600,
    transition: 'opacity 0.2s',
    ':hover': {
      opacity: 1
    }
  }
};

export default BookingModal;
