import React, { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { Eye, X, Check, LogOut, Filter, Search } from 'lucide-react';

const STATUS_CONFIG = {
  confirmed: { label: 'Confirmed', color: '#10B981', bg: 'rgba(16,185,129,0.15)' },
  pending: { label: 'Pending', color: '#F59E0B', bg: 'rgba(245,158,11,0.15)' },
  'checked-in': { label: 'Checked In', color: '#3B82F6', bg: 'rgba(59,130,246,0.15)' },
  'checked-out': { label: 'Checked Out', color: '#A0A0A0', bg: 'rgba(160,160,160,0.15)' },
  cancelled: { label: 'Cancelled', color: '#EF4444', bg: 'rgba(239,68,68,0.15)' },
};

const fmt = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const ManageBookings = () => {
  const { bookings, updateBookingStatus } = useHotel();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selected, setSelected] = useState(null);
  const [activeTab, setActiveTab] = useState('room'); // 'room', 'dining', 'event'

  const typeBookings = bookings.filter(b => (b.bookingType || 'room') === activeTab);

  const filtered = typeBookings.filter(b => {
    const q = search.toLowerCase();
    const itemName = b.itemName || b.roomType || '';
    const matchSearch = b.guestName.toLowerCase().includes(q) || b.id.toLowerCase().includes(q) || itemName.toLowerCase().includes(q);
    return matchSearch && (filterStatus === 'all' || b.status === filterStatus);
  });

  const counts = {
    total: typeBookings.length,
    confirmed: typeBookings.filter(b => b.status === 'confirmed').length,
    pending: typeBookings.filter(b => b.status === 'pending').length,
    checkedIn: typeBookings.filter(b => b.status === 'checked-in').length,
  };

  return (
    <div>
      <h1 style={S.title}>Bookings & Reservations</h1>

      {/* Tabs */}
      <div className="admin-bookings__tabs" style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid rgba(188,156,34,0.3)' }}>
        {[
          { id: 'room', label: 'Room Stays' },
          { id: 'dining', label: 'Table Reservations' },
          { id: 'event', label: 'Event Inquiries' }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '1rem 2rem', background: 'none', border: 'none',
              borderBottom: activeTab === tab.id ? '3px solid #D4AF37' : '3px solid transparent',
              color: activeTab === tab.id ? '#584910' : '#7a6535',
              fontWeight: activeTab === tab.id ? 700 : 500,
              fontSize: '1.05rem', cursor: 'pointer', transition: 'all 0.2s',
              fontFamily: 'var(--font-heading)'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Stats */}
      <div className="admin-bookings__stats" style={S.statsRow}>
        {[
          { label: 'Total', value: counts.total, color: '#D4AF37' },
          { label: 'Confirmed', value: counts.confirmed, color: '#10B981' },
          { label: 'Pending', value: counts.pending, color: '#F59E0B' },
          { label: 'Checked In', value: counts.checkedIn, color: '#3B82F6' },
        ].map((s, i) => (
          <div key={i} className="glass" style={{ ...S.statCard, borderTop: `3px solid ${s.color}` }}>
            <span style={{ ...S.statVal, color: s.color }}>{s.value}</span>
            <span style={S.statLbl}>{s.label}</span>
          </div>
        ))}
      </div>

      <style>{`
        .erp-input-clean {
          border: none !important;
          background: transparent !important;
          box-shadow: none !important;
          border-radius: 0 !important;
          height: 100% !important;
        }
      `}</style>

      {/* Toolbar */}
      <div className="admin-bookings__toolbar" style={S.toolbar}>
        <div className="admin-bookings__filters" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Status Filter Control */}
          <div className="admin-bookings__filter" style={S.erpBox}>
            <div style={S.erpLabel}>Status</div>
            <div style={S.selectWrapper}>
              <select 
                className="erp-input-clean"
                value={filterStatus} 
                onChange={e => setFilterStatus(e.target.value)} 
                style={S.select}
              >
                <option value="all">All</option>
                {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
              <div style={S.selectIcon}><Filter size={14} /></div>
            </div>
          </div>
          
          {/* Search Control */}
          <div className="admin-bookings__search" style={{ ...S.erpBox, width: '280px' }}>
            <input 
              className="erp-input-clean"
              placeholder="Search guest, ID or room..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={S.searchInput}
            />
            <div style={S.searchIconBox}>
              <Search size={16} />
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr>
            <th>Booking ID</th>
            <th>Guest</th>
            {activeTab === 'room' && <><th>Room Type</th><th>Check-In</th><th>Check-Out</th><th>Amount</th></>}
            {activeTab === 'dining' && <><th>Restaurant</th><th>Date</th><th>Time</th><th>Guests</th></>}
            {activeTab === 'event' && <><th>Venue</th><th>Event Date</th><th>Attendees</th></>}
            <th>Status</th>
            <th>Actions</th>
          </tr></thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={9} style={{ padding: '3rem', textAlign: 'center', color: '#7a6535' }}>No bookings found.</td></tr>
            )}
            {filtered.map(b => {
              const sc = STATUS_CONFIG[b.status] || STATUS_CONFIG.pending;
              return (
                <tr key={b.id}>
                  <td><span className="cell-id">{b.id}</span></td>
                  <td>
                    <div style={{ fontWeight: 600, color: '#2c1f05' }}>{b.guestName}</div>
                    <div className="cell-muted">{b.email}</div>
                  </td>
                  {activeTab === 'room' && (
                    <>
                      <td>{b.itemName || b.roomType}</td>
                      <td>{fmt(b.checkIn)}</td>
                      <td>{fmt(b.checkOut)}</td>
                      <td><span className="cell-accent">${b.totalAmount}</span></td>
                    </>
                  )}
                  {activeTab === 'dining' && (
                    <>
                      <td>{b.itemName || b.diningType}</td>
                      <td>{fmt(b.date)}</td>
                      <td>{b.time}</td>
                      <td>{b.guests} People</td>
                    </>
                  )}
                  {activeTab === 'event' && (
                    <>
                      <td>{b.itemName || b.eventType}</td>
                      <td>{fmt(b.date)}</td>
                      <td>{b.attendees} People</td>
                    </>
                  )}
                  <td>
                    <span style={{ ...S.badge, color: sc.color, backgroundColor: sc.bg }}>{sc.label}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button className="admin-action-btn" title="View" onClick={() => setSelected(b)}><Eye size={15} /></button>
                      {b.status === 'pending' && (
                        <button className="admin-action-btn" style={{ color: '#10B981' }} title="Confirm" onClick={() => updateBookingStatus(b.id, 'confirmed')}><Check size={15} /></button>
                      )}
                      {b.status === 'confirmed' && (
                        <button className="admin-action-btn" style={{ color: '#3B82F6' }} title="Check In / Complete" onClick={() => updateBookingStatus(b.id, 'checked-in')}><LogOut size={15} /></button>
                      )}
                      {(b.status === 'pending' || b.status === 'confirmed') && (
                        <button className="admin-action-btn danger" title="Cancel" onClick={() => updateBookingStatus(b.id, 'cancelled')}><X size={15} /></button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="admin-table-footer">Showing {filtered.length} of {typeBookings.length} Entries</div>
      </div>

      {/* Modal */}
      {selected && (
        <div style={S.overlay} onClick={() => setSelected(null)}>
          <div style={S.modal} onClick={e => e.stopPropagation()}>
            <div style={S.modalHead}>
              <div>
                <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', marginBottom: '0.3rem' }}>Booking Details</h2>
                <span style={S.bid}>{selected.id}</span>
              </div>
              <button style={S.closeBtn} onClick={() => setSelected(null)}><X size={18} /></button>
            </div>
            <div style={{ padding: '1.8rem' }}>
              <div style={S.grid2}>
                {/* Common Guest Details */}
                {[
                  ['Guest Name', selected.guestName], ['Email', selected.email],
                  ['Phone', selected.phone], ['Booked On', fmt(selected.createdAt)],
                ].map(([lbl, val]) => (
                  <div key={lbl}>
                    <div style={S.dlbl}>{lbl}</div>
                    <div style={{ color: '#2c1f05', fontWeight: 500, marginTop: '0.2rem' }}>{val}</div>
                  </div>
                ))}
                
                {/* Specific Booking Details */}
                {(selected.bookingType === 'room' || !selected.bookingType) && [
                  ['Room Type', selected.itemName || selected.roomType], ['Total Amount', `$${selected.totalAmount}`],
                  ['Check-In', fmt(selected.checkIn)], ['Check-Out', fmt(selected.checkOut)],
                  ['Nights', `${selected.nights} Nights`], ['Guests', `${selected.guests} Guests`]
                ].map(([lbl, val]) => (
                  <div key={lbl}>
                    <div style={S.dlbl}>{lbl}</div>
                    <div style={{ color: '#2c1f05', fontWeight: 500, marginTop: '0.2rem' }}>{val}</div>
                  </div>
                ))}

                {selected.bookingType === 'dining' && [
                  ['Restaurant', selected.itemName || selected.diningType], ['Guests', `${selected.guests} People`],
                  ['Date', fmt(selected.date)], ['Time', selected.time],
                ].map(([lbl, val]) => (
                  <div key={lbl}>
                    <div style={S.dlbl}>{lbl}</div>
                    <div style={{ color: '#2c1f05', fontWeight: 500, marginTop: '0.2rem' }}>{val}</div>
                  </div>
                ))}

                {selected.bookingType === 'event' && [
                  ['Venue', selected.itemName || selected.eventType], ['Attendees', `${selected.attendees} People`],
                  ['Event Date', fmt(selected.date)], ['Category', 'Private Event'],
                ].map(([lbl, val]) => (
                  <div key={lbl}>
                    <div style={S.dlbl}>{lbl}</div>
                    <div style={{ color: '#2c1f05', fontWeight: 500, marginTop: '0.2rem' }}>{val}</div>
                  </div>
                ))}
              </div>
              
              {(selected.idType || selected.idNumber || selected.idImage) && (
                <div style={{ ...S.notesBox, marginBottom: '1.5rem', padding: '1.2rem', backgroundColor: '#fff', border: '1px solid rgba(188,156,34,0.3)' }}>
                  <div style={{ ...S.dlbl, borderBottom: '1px solid rgba(88,73,16,0.1)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
                    Identity Verification
                  </div>
                  <div style={{ display: 'flex', gap: '2rem', marginBottom: selected.idImage ? '1rem' : '0' }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#7a6535', textTransform: 'uppercase' }}>Document Type</div>
                      <div style={{ color: '#2c1f05', fontWeight: 600 }}>{selected.idType || 'Not Provided'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#7a6535', textTransform: 'uppercase' }}>Document Number</div>
                      <div style={{ color: '#2c1f05', fontWeight: 600 }}>{selected.idNumber || 'Not Provided'}</div>
                    </div>
                  </div>
                  
                  {selected.idImage && (
                    <div style={{ marginTop: '1rem', border: '1px solid rgba(88,73,16,0.1)', borderRadius: '6px', overflow: 'hidden', backgroundColor: '#f8f9fa', display: 'flex', justifyContent: 'center' }}>
                      <img 
                        src={selected.idImage} 
                        alt="Guest ID" 
                        style={{ width: '100%', maxHeight: '350px', objectFit: 'contain', display: 'block' }} 
                      />
                    </div>
                  )}
                </div>
              )}

              {selected.notes && (
                <div style={S.notesBox}>
                  <div style={S.dlbl}>Special Notes</div>
                  <p style={{ color: '#2c1f05', marginTop: '0.5rem', lineHeight: 1.6 }}>{selected.notes}</p>
                </div>
              )}
              <div style={{ marginTop: '1.5rem' }}>
                <div style={{ ...S.dlbl, marginBottom: '0.8rem' }}>Update Status</div>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  {Object.entries(STATUS_CONFIG).map(([key, val]) => (
                    <button key={key} onClick={() => {
                      updateBookingStatus(selected.id, key);
                      setSelected(prev => ({ ...prev, status: key }));
                    }} style={{
                      padding: '0 0.9rem', borderRadius: '0px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
                      height: '34px',
                      border: `1px solid ${selected.status === key ? val.color : 'rgba(88,73,16,0.15)'}`,
                      backgroundColor: selected.status === key ? val.bg : 'transparent',
                      color: selected.status === key ? val.color : '#7a6535',
                    }}>{val.label}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const S = {
  title: { fontSize: '2rem', fontFamily: 'var(--font-heading)', marginBottom: '2rem', color: '#584910' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1.2rem', marginBottom: '2rem' },
  statCard: { padding: '1.5rem', borderRadius: '10px', border: '1px solid rgba(188,156,34,0.2)', display: 'flex', flexDirection: 'column', gap: '0.3rem', background: 'rgba(255,255,255,0.65)' },
  statVal: { fontSize: '2rem', fontWeight: 700 },
  statLbl: { fontSize: '0.75rem', color: '#7a6535', textTransform: 'uppercase', letterSpacing: '0.08em' },
  toolbar: { display: 'flex', justifyContent: 'flex-end', marginBottom: '0px', alignItems: 'center', padding: '1rem 0' },
  erpBox: {
    display: 'flex',
    alignItems: 'center',
    border: '1px solid #ced4da',
    borderRadius: '4px',
    overflow: 'hidden',
    height: '34px',
    backgroundColor: '#fff'
  },
  erpLabel: {
    backgroundColor: '#f8f9fa',
    padding: '0 12px',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    fontSize: '13px',
    color: '#6c757d',
    borderRight: '1px solid #ced4da'
  },
  selectWrapper: {
    position: 'relative',
    height: '100%',
    display: 'flex',
    alignItems: 'center'
  },
  select: {
    border: 'none',
    outline: 'none',
    padding: '0 30px 0 12px',
    fontSize: '14px',
    color: '#495057',
    appearance: 'none',
    cursor: 'pointer',
    background: 'none',
    boxShadow: 'none'
  },
  selectIcon: {
    position: 'absolute',
    right: '10px',
    pointerEvents: 'none',
    color: '#6c757d',
    display: 'flex',
    alignItems: 'center'
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    padding: '0 12px',
    flex: 1,
    fontSize: '14px',
    color: '#495057',
    background: 'none',
    boxShadow: 'none',
    width: '100%'
  },
  searchIconBox: {
    backgroundColor: '#f8f9fa',
    padding: '0 10px',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#333',
    borderLeft: '1px solid #ced4da',
    cursor: 'pointer'
  },
  tableWrap: { borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(188,156,34,0.18)', background: 'rgba(255,255,255,0.65)' },
  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
  thead: { backgroundColor: 'rgba(88,73,16,0.04)' },
  th: { padding: '1rem 1.2rem', fontSize: '0.72rem', color: '#7a6535', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 },
  tr: { borderBottom: '1px solid rgba(88,73,16,0.08)' },
  td: { padding: '1rem 1.2rem', verticalAlign: 'middle', fontSize: '0.9rem', color: '#2c1f05' },
  bid: { fontFamily: 'monospace', fontSize: '0.78rem', color: '#584910', backgroundColor: 'rgba(188,156,34,0.12)', padding: '0.2rem 0.5rem', borderRadius: '4px' },
  badge: { padding: '0.3rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600 },
  btn: { background: 'transparent', border: 'none', color: '#7a6535', cursor: 'pointer', padding: '0.35rem', borderRadius: '6px', display: 'flex', alignItems: 'center' },
  overlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 9000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' },
  modal: { backgroundColor: '#fffdf5', border: '1px solid rgba(188,156,34,0.25)', borderRadius: '16px', width: '100%', maxWidth: '620px', maxHeight: '90vh', overflowY: 'auto', color: '#2c1f05' },
  modalHead: { padding: '1.5rem 1.8rem', borderBottom: '1px solid rgba(88,73,16,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  closeBtn: { background: 'rgba(88,73,16,0.08)', border: 'none', color: '#584910', cursor: 'pointer', borderRadius: '8px', padding: '0.45rem', display: 'flex' },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' },
  dlbl: { fontSize: '0.72rem', color: '#7a6535', textTransform: 'uppercase', letterSpacing: '0.08em' },
  notesBox: { backgroundColor: 'rgba(88,73,16,0.04)', border: '1px solid rgba(88,73,16,0.1)', borderRadius: '8px', padding: '1.2rem' },
};

export default ManageBookings;
