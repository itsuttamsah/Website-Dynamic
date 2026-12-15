import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import { 
  Plus, Edit2, Trash2, Eye, Search, 
  ChevronLeft, ChevronRight, ChevronDown
} from 'lucide-react';

const ManageBanner = () => {
  const navigate = useNavigate();
  const { promoBanners, setPromoBanners, notify } = useHotel();
  const [searchTerm, setSearchTerm] = useState('');
  const [entries, setEntries] = useState(10);

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this banner?')) {
      setPromoBanners(prev => prev.filter(b => b.id !== id));
      notify('Banner deleted successfully');
    }
  };

  const filteredBanners = promoBanners
    .filter(b => b.title.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => (a.orderNo || 0) - (b.orderNo || 0));

  return (
    <div className="admin-root" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <style>{`
        .erp-input-clean {
          border: none !important;
          background: transparent !important;
          box-shadow: none !important;
          border-radius: 0 !important;
          height: 100% !important;
        }
      `}</style>

      <div className="admin-card" style={{ padding: '0', overflow: 'hidden' }}>

        {/* REPLICATED ERP TABLE CONTROLS */}
        <div style={S.topBar}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {/* Show Entries Control */}
            <div style={S.entriesBox}>
              <div style={S.entriesLabel}>Show</div>
              <div style={S.selectWrapper}>
                <select 
                  className="erp-input-clean"
                  value={entries} 
                  onChange={e => setEntries(parseInt(e.target.value))}
                  style={S.select}
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
                <ChevronDown size={14} style={S.selectIcon} />
              </div>
              <div style={S.entriesSuffix}>entries</div>
            </div>
            
            {/* Search Control */}
            <div style={S.searchBox}>
              <input 
                className="erp-input-clean"
                placeholder="Search" 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={S.searchInput}
              />
              <div style={S.searchIconBox}>
                <Search size={18} />
              </div>
            </div>
          </div>

          <button onClick={() => navigate('/admin/banner/add')} className="btn-primary" style={{ height: '34px', padding: '0 1.5rem' }}>
            Add Banner
          </button>
        </div>

        {/* TABLE */}
        <div className="admin-table-wrap" style={{ borderRadius: 0, border: 'none', borderTop: '1px solid var(--admin-border)' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: '100px' }}>Order No</th>
                <th>Banner Title</th>
                <th style={{ textAlign: 'center' }}>Display Every Visit</th>
                <th>Validity Period</th>
                <th style={{ textAlign: 'center' }}>Online Reg.</th>
                <th>Destination Link</th>
                <th style={{ width: '150px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBanners.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '6rem', color: 'var(--admin-text-muted)' }}>
                    <div style={{ opacity: 0.3, marginBottom: '1rem' }}><Search size={48} /></div>
                    <p style={{ fontWeight: 600 }}>No banners found matching your criteria.</p>
                  </td>
                </tr>
              ) : (
                filteredBanners.slice(0, entries).map((banner) => (
                  <tr key={banner.id}>
                    <td><span className="cell-id" style={{ minWidth: '40px', textAlign: 'center' }}>{banner.orderNo || 0}</span></td>
                    <td style={{ fontWeight: 600, color: 'var(--admin-primary)' }}>{banner.title}</td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ 
                        display: 'inline-flex', padding: '4px 12px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 800,
                        backgroundColor: banner.displayEachTime ? 'rgba(188, 156, 34, 0.1)' : 'rgba(0,0,0,0.05)',
                        color: banner.displayEachTime ? 'var(--admin-secondary)' : 'var(--admin-text-muted)'
                      }}>
                        {banner.displayEachTime ? 'TRUE' : 'FALSE'}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{banner.startDate}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--admin-text-muted)', letterSpacing: '1px' }}>UNTIL {banner.endDate}</span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ color: banner.forOnlineRegistration ? 'var(--admin-secondary)' : 'inherit', fontWeight: banner.forOnlineRegistration ? 700 : 400 }}>
                        {banner.forOnlineRegistration ? 'True' : 'False'}
                      </span>
                    </td>
                    <td>
                       <span style={{ color: 'var(--admin-secondary)', fontSize: '0.8rem', maxWidth: '180px', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontStyle: 'italic' }}>
                         {banner.link || '---'}
                       </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem' }}>
                        <button className="admin-action-btn" title="Quick View"><Eye size={16} /></button>
                        <button 
                          onClick={() => navigate(`/admin/banner/edit/${banner.id}`)} 
                          className="admin-action-btn" 
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(banner.id)} 
                          className="admin-action-btn danger" 
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          
          <div className="admin-table-footer" style={{ padding: '1.2rem 2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--admin-text-muted)' }}>
              Showing {Math.min(filteredBanners.length, entries)} of {filteredBanners.length} entries
            </span>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
               <button style={S.pageBtn}>‹</button>
               <button style={{ ...S.pageBtn, backgroundColor: 'var(--admin-secondary)', color: '#fff', border: 'none' }}>1</button>
               <button style={S.pageBtn}>›</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const S = {
  header: { marginBottom: '2.5rem', borderBottom: '1px solid var(--admin-border)', paddingBottom: '1.5rem' },
  subtitle: { color: 'var(--admin-text-muted)', fontSize: '0.9rem', marginTop: '0.4rem' },
  
  topBar: { 
    display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
    padding: '1.2rem 2rem', backgroundColor: '#fff' 
  },
  
  // Replicated Entries Style
  entriesBox: {
    display: 'flex',
    alignItems: 'center',
    border: '1px solid #ced4da',
    borderRadius: '4px',
    overflow: 'hidden',
    height: '34px'
  },
  entriesLabel: {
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
    padding: '0 25px 0 12px',
    fontSize: '14px',
    color: '#495057',
    appearance: 'none',
    cursor: 'pointer',
    background: 'none',
    boxShadow: 'none'
  },
  selectIcon: {
    position: 'absolute',
    right: '8px',
    pointerEvents: 'none',
    color: '#6c757d'
  },
  entriesSuffix: {
    padding: '0 12px',
    fontSize: '13px',
    color: '#6c757d'
  },

  // Replicated Search Style
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    border: '1px solid #ced4da',
    borderRadius: '4px',
    overflow: 'hidden',
    height: '34px',
    width: '260px'
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    padding: '0 12px',
    flex: 1,
    fontSize: '14px',
    color: '#495057',
    background: 'none',
    boxShadow: 'none'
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
  
  pageBtn: { 
    width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', 
    borderRadius: '4px', border: '1px solid #ced4da', background: '#fff', 
    cursor: 'pointer', color: '#6c757d', transition: 'all 0.2s' 
  }
};

export default ManageBanner;
