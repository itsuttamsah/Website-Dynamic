import React, { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { Save, Trash2, Plus, RotateCcw, Globe, Eye, EyeOff } from 'lucide-react';

// Brand SVG Icons
const PLATFORM_ICONS = {
  facebook: ({ size = 28 }) => (
    <div style={{ width: size, height: size, borderRadius: '50%', background: '#1877F2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="white">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    </div>
  ),
  instagram: ({ size = 28 }) => (
    <div style={{ width: size, height: size, borderRadius: '50%', background: 'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="white" stroke="none" />
      </svg>
    </div>
  ),
  twitter: ({ size = 28 }) => (
    <div style={{ width: size, height: size, borderRadius: '50%', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="white">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    </div>
  ),
  linkedin: ({ size = 28 }) => (
    <div style={{ width: size, height: size, borderRadius: '50%', background: '#0A66C2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="white">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    </div>
  ),
  youtube: ({ size = 28 }) => (
    <div style={{ width: size, height: size, borderRadius: '50%', background: '#FF0000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size * 0.65} height={size * 0.65} viewBox="0 0 24 24" fill="white">
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
        <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="#FF0000" />
      </svg>
    </div>
  ),
  website: ({ size = 28 }) => (
    <div style={{ width: size, height: size, borderRadius: '50%', background: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Globe size={size * 0.55} color="white" />
    </div>
  ),
};

const DEFAULT_PLATFORMS = [
  { key: 'facebook',  label: 'Facebook',  placeholder: 'https://www.facebook.com/yourhotel' },
  { key: 'instagram', label: 'Instagram', placeholder: 'https://www.instagram.com/yourhotel' },
  { key: 'twitter',   label: 'Twitter / X', placeholder: 'https://twitter.com/yourhotel' },
  { key: 'linkedin',  label: 'LinkedIn',  placeholder: 'https://www.linkedin.com/company/yourhotel' },
  { key: 'youtube',   label: 'YouTube',   placeholder: 'https://www.youtube.com/@yourhotel' },
  { key: 'website',   label: 'Website',   placeholder: 'https://www.yourhotel.com' },
];

const ManageSocial = () => {
  const { footerSettings, updateFooter, notify } = useHotel();

  const initRows = () => DEFAULT_PLATFORMS.map(p => ({
    key: p.key,
    label: p.label,
    placeholder: p.placeholder,
    url: (footerSettings.socials && footerSettings.socials[p.key]) || '',
    visible: footerSettings.socialVisibility
      ? (footerSettings.socialVisibility[p.key] !== false)
      : true,
  }));

  const [rows, setRows] = useState(initRows);
  const [isSaving, setIsSaving] = useState(false);

  const handleUrlChange = (index, value) => {
    const updated = [...rows];
    updated[index].url = value;
    setRows(updated);
  };

  const handleToggle = (index, visible) => {
    const updated = [...rows];
    updated[index].visible = visible;
    setRows(updated);
  };

  const handleDelete = (index) => {
    const updated = [...rows];
    updated[index].url = '';
    updated[index].visible = false;
    setRows(updated);
  };

  const handleReset = () => {
    setRows(initRows());
    notify('Changes have been reset.', 'success');
  };

  const handleSave = () => {
    setIsSaving(true);
    const socials = {};
    const socialVisibility = {};
    rows.forEach(r => {
      socials[r.key] = r.url;
      socialVisibility[r.key] = r.visible;
    });
    updateFooter({ ...footerSettings, socials, socialVisibility });
    setTimeout(() => {
      setIsSaving(false);
      notify('Social media links saved successfully!', 'success');
    }, 500);
  };

  const IconComp = (key) => {
    const C = PLATFORM_ICONS[key] || PLATFORM_ICONS.website;
    return <C size={36} />;
  };

  return (
    <div style={S.page}>
      <div style={S.pageHeader}>
        <h2 style={S.title}>Social Media Management</h2>
      </div>

      <div className="glass" style={S.tableCard}>
        <table style={S.table}>
          <thead>
            <tr>
              <th style={{...S.th, width: '60px'}}>S.NO</th>
              <th style={S.th}>SOCIAL MEDIA</th>
              <th style={{...S.th, width: '80px', textAlign: 'center'}}>ICON</th>
              <th style={S.th}>URL</th>
              <th style={{...S.th, width: '180px', textAlign: 'center'}}>SHOW / HIDE</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.key} style={S.tr}>
                <td style={{...S.td, fontWeight: 700, color: '#bc9c22', textAlign: 'center'}}>
                  {index + 1}
                </td>
                <td style={{...S.td, fontWeight: 600, color: '#2c1f05'}}>
                  {row.label}
                </td>
                <td style={{...S.td, textAlign: 'center'}}>
                  {IconComp(row.key)}
                </td>
                <td style={S.td}>
                  <input
                    type="url"
                    value={row.url}
                    onChange={e => handleUrlChange(index, e.target.value)}
                    placeholder={row.placeholder}
                    style={S.urlInput}
                  />
                </td>
                <td style={{...S.td, textAlign: 'center'}}>
                  <div style={S.actionGroup}>
                    <button
                      onClick={() => handleToggle(index, true)}
                      style={{ ...S.toggleBtn, ...(row.visible ? S.showActive : S.showInactive) }}
                    >
                      Show
                    </button>
                    <button
                      onClick={() => handleToggle(index, false)}
                      style={{ ...S.toggleBtn, ...(!row.visible ? S.hideActive : S.hideInactive) }}
                    >
                      Hide
                    </button>
                    <button onClick={() => handleDelete(index)} style={S.deleteBtn} title="Clear">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer Actions */}
      <div style={S.footer}>
        <button onClick={handleReset} style={S.resetBtn}>Reset</button>
        <button onClick={handleSave} style={S.saveBtn} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </div>
  );
};

const S = {
  page: { padding: '1rem 0' },
  pageHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
  },
  title: {
    fontSize: '1.5rem',
    fontFamily: 'var(--font-heading)',
    color: '#584910',
    margin: 0,
  },
  tableCard: {
    borderRadius: '12px',
    border: '1px solid rgba(188,156,34,0.2)',
    background: 'rgba(255,255,255,0.85)',
    overflow: 'hidden',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    padding: '1rem 1.5rem',
    backgroundColor: 'rgba(88,73,16,0.05)',
    textAlign: 'left',
    fontSize: '0.72rem',
    fontWeight: 800,
    color: '#7a6535',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    borderBottom: '2px solid rgba(188,156,34,0.15)',
  },
  tr: {
    borderBottom: '1px solid rgba(188,156,34,0.08)',
    transition: 'background 0.2s',
  },
  td: {
    padding: '1rem 1.5rem',
    fontSize: '0.95rem',
    color: '#584910',
    verticalAlign: 'middle',
  },
  urlInput: {
    width: '100%',
    padding: '8px 12px',
    border: '1px solid rgba(188,156,34,0.25)',
    borderRadius: '6px',
    fontSize: '0.88rem',
    color: '#2c1f05',
    backgroundColor: '#fff',
    outline: 'none',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  },
  actionGroup: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.35rem',
  },
  toggleBtn: {
    padding: '5px 12px',
    borderRadius: '4px',
    fontSize: '0.78rem',
    fontWeight: 700,
    cursor: 'pointer',
    border: 'none',
    transition: 'all 0.2s',
  },
  showActive: { backgroundColor: '#bc9c22', color: '#fff' },
  showInactive: { backgroundColor: 'rgba(188,156,34,0.12)', color: '#bc9c22' },
  hideActive: { backgroundColor: '#584910', color: '#fff' },
  hideInactive: { backgroundColor: 'rgba(88,73,16,0.08)', color: '#584910' },
  deleteBtn: {
    padding: '5px 8px',
    backgroundColor: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.2)',
    borderRadius: '4px',
    cursor: 'pointer',
    color: '#EF4444',
    display: 'flex',
    alignItems: 'center',
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '1rem',
    marginTop: '1.5rem',
  },
  resetBtn: {
    display: 'flex', alignItems: 'center', gap: '0.5rem',
    padding: '0.7rem 1.8rem',
    backgroundColor: 'transparent',
    border: '1px solid rgba(188,156,34,0.4)',
    borderRadius: '6px',
    color: '#7a6535',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  saveBtn: {
    display: 'flex', alignItems: 'center', gap: '0.5rem',
    padding: '0.7rem 2rem',
    backgroundColor: '#bc9c22',
    border: 'none',
    borderRadius: '6px',
    color: '#fff',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '0.9rem',
    boxShadow: '0 4px 15px rgba(188,156,34,0.25)',
  },
};

export default ManageSocial;
