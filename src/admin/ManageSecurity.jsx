import { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { apiRequest } from '../services/apiClient';
import { Lock, Shield, Eye, EyeOff, History, User } from 'lucide-react';

const ManageSecurity = () => {
  const { adminSettings, updateAdminSettings, notify, adminActivity, logActivity } = useHotel();
  const [formData, setFormData] = useState(adminSettings);
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });
  const [showPass, setShowPass] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const handleReset = () => {
    setFormData(adminSettings);
    setPasswords({ current: '', new: '', confirm: '' });
    notify('Changes have been reset.', 'success');
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      notify('New passwords do not match!', 'error');
      return;
    }
    if (passwords.new.length < 12) {
      notify('Password must be at least 12 characters!', 'error');
      return;
    }

    try {
      await apiRequest('/admin/password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword: passwords.current,
          newPassword: passwords.new,
        }),
      });
      logActivity('Password Change');
      setPasswords({ current: '', new: '', confirm: '' });
      notify('Password updated successfully!');
    } catch (error) {
      notify(`Password update failed: ${error.message}`, 'error');
    }
  };

  const handleSaveSettings = () => {
    updateAdminSettings(formData);
    notify('Security settings saved successfully!');
  };

  return (
    <div style={S.page}>
      {/* Top Bar */}
      <div style={S.topBar}>
        <div>
          <h2 style={S.title}>Security & Access</h2>
          <p style={S.subtitle}>Manage administrator password and system security preferences</p>
        </div>
        <div style={S.topActions}>
          <button onClick={handleReset} style={S.resetBtn}>Reset</button>
          <button onClick={handleSaveSettings} style={S.saveBtn}>Save Settings</button>
        </div>
      </div>

      <div style={S.grid}>
        <div style={S.mainCol}>
          {/* Profile Section */}
          <div style={S.section}>
            <div style={S.sectionHeader}>
              <User size={18} />
              <span>Administrator Profile</span>
            </div>
            <div style={S.formGrid}>
              <div style={S.formGroup}>
                <label style={S.label}>Display Name</label>
                <input 
                  style={S.transparentInput} 
                  value={formData.adminName} 
                  onChange={e => setFormData({...formData, adminName: e.target.value})}
                  placeholder="Administrator"
                />
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>Email Address</label>
                <input 
                  style={S.transparentInput} 
                  value={formData.adminEmail} 
                  onChange={e => setFormData({...formData, adminEmail: e.target.value})}
                  placeholder="admin@example.com"
                />
              </div>
            </div>
          </div>

          {/* Password Section */}
          <div style={S.section}>
            <div style={S.sectionHeader}>
              <Lock size={18} />
              <span>Security Credentials</span>
            </div>
            <form onSubmit={handleUpdatePassword} style={S.formGrid}>
              <div style={S.formGroup}>
                <label style={S.label}>Current Password</label>
                <div style={S.inputWithIcon}>
                  <input 
                    type={showPass.current ? "text" : "password"}
                    style={S.transparentInput} 
                    value={passwords.current}
                    onChange={e => setPasswords({...passwords, current: e.target.value})}
                  />
                  <button type="button" onClick={() => setShowPass({...showPass, current: !showPass.current})} style={S.iconBtn}>
                    {showPass.current ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>New Password</label>
                <div style={S.inputWithIcon}>
                  <input 
                    type={showPass.new ? "text" : "password"}
                    style={S.transparentInput} 
                    value={passwords.new}
                    onChange={e => setPasswords({...passwords, new: e.target.value})}
                  />
                  <button type="button" onClick={() => setShowPass({...showPass, new: !showPass.new})} style={S.iconBtn}>
                    {showPass.new ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>Confirm New Password</label>
                <div style={S.inputWithIcon}>
                  <input 
                    type={showPass.confirm ? "text" : "password"}
                    style={S.transparentInput} 
                    value={passwords.confirm}
                    onChange={e => setPasswords({...passwords, confirm: e.target.value})}
                  />
                  <button type="button" onClick={() => setShowPass({...showPass, confirm: !showPass.confirm})} style={S.iconBtn}>
                    {showPass.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div style={{ ...S.formGroup, gridColumn: 'span 2' }}>
                <button type="submit" style={S.updateBtn}>Update Security Credentials</button>
              </div>
            </form>
          </div>

          {/* System Security Section */}
          <div style={S.section}>
            <div style={S.sectionHeader}>
              <Shield size={18} />
              <span>Access Preferences</span>
            </div>
            <div style={S.formGrid}>
              <div style={S.formGroup}>
                <label style={S.label}>Admin Username</label>
                <input 
                  style={S.transparentInput} 
                  value={formData.username} 
                  onChange={e => setFormData({...formData, username: e.target.value})}
                />
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>Admin Inactivity Timeout</label>
                <input
                  type="text"
                  style={S.transparentInput}
                  value="15 minutes"
                  readOnly
                  aria-describedby="admin-session-policy"
                />
                <small id="admin-session-policy">
                  If all admin tabs close, the session expires after 3 minutes without a tab heartbeat.
                </small>
              </div>
              <div style={{ ...S.formGroup, gridColumn: 'span 2' }}>
                <div style={S.checkboxGroup}>
                  <label style={S.checkboxLabel}>
                    <input 
                      type="checkbox" 
                      checked={formData.twoFactorEnabled}
                      onChange={e => setFormData({...formData, twoFactorEnabled: e.target.checked})}
                    />
                    Enable Two-Factor Authentication (2FA)
                  </label>
                  <label style={S.checkboxLabel}>
                    <input 
                      type="checkbox" 
                      checked={formData.loginAlerts}
                      onChange={e => setFormData({...formData, loginAlerts: e.target.checked})}
                    />
                    Send Email Alerts on New Login
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={S.sideCol}>
          {/* Login Activity */}
          <div style={{ ...S.section, height: '100%' }}>
            <div style={S.sectionHeader}>
              <History size={18} />
              <span>Recent Activity</span>
            </div>
            <div style={S.activityList}>
              {adminActivity?.length > 0 ? adminActivity.map((item, i) => (
                <div key={i} style={S.activityItem}>
                  <div style={S.activityPoint}></div>
                  <div>
                    <div style={S.activityTitle}>{item.type}</div>
                    <div style={S.activityDesc}>
                      {item.device} • {new Date(item.time).toLocaleDateString()} {new Date(item.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              )) : (
                <div style={{...S.activityDesc, padding: '1rem', textAlign: 'center'}}>No recent activity.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const S = {
  page: { padding: '1rem 0' },
  topBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '2.5rem',
  },
  title: {
    fontSize: '1.4rem',
    fontFamily: 'var(--font-heading)',
    color: '#584910',
    margin: 0,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: '1px'
  },
  subtitle: { color: '#7a6535', fontSize: '0.82rem', marginTop: '0.4rem' },
  topActions: { display: 'flex', gap: '0.8rem', flexShrink: 0 },
  resetBtn: {
    padding: '0.6rem 1.8rem',
    backgroundColor: 'transparent',
    border: '1.5px solid rgba(188,156,34,0.3)',
    borderRadius: '0',
    color: '#7a6535',
    fontWeight: '700',
    cursor: 'pointer',
    fontSize: '0.85rem',
    transition: 'all 0.2s',
  },
  saveBtn: {
    padding: '0.6rem 1.8rem',
    backgroundColor: '#bc9c22',
    border: 'none',
    borderRadius: '0',
    color: '#fff',
    fontWeight: '700',
    cursor: 'pointer',
    fontSize: '0.85rem',
    transition: 'all 0.2s',
  },
  grid: { display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' },
  mainCol: { display: 'flex', flexDirection: 'column', gap: '2rem' },
  sideCol: { display: 'flex', flexDirection: 'column', gap: '2rem' },
  section: { backgroundColor: 'rgba(255,255,255,0.4)', border: '1px solid rgba(188,156,34,0.15)', padding: '2rem', borderRadius: '12px' },
  sectionHeader: { 
    display: 'flex', 
    alignItems: 'center', 
    gap: '0.8rem', 
    color: '#bc9c22', 
    fontWeight: '700', 
    textTransform: 'uppercase', 
    letterSpacing: '1.5px', 
    fontSize: '0.8rem', 
    marginBottom: '1.8rem', 
    borderBottom: '1px solid rgba(188,156,34,0.1)', 
    paddingBottom: '0.8rem' 
  },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.8rem' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '0.8rem' },
  label: { fontSize: '0.75rem', color: '#7a6535', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.5px' },
  inputWithIcon: { display: 'flex', alignItems: 'center', gap: '0.8rem', borderBottom: '1.5px solid rgba(188,156,34,0.2)' },
  transparentInput: { 
    border: '1px solid rgba(188,156,34,0.2)', 
    borderRadius: '6px',
    outline: 'none', 
    backgroundColor: '#FFF', 
    flex: 1, 
    color: '#2c1f05', 
    fontFamily: 'inherit', 
    fontSize: '0.95rem', 
    padding: '10px 12px', 
    transition: 'all 0.3s' 
  },
  iconBtn: { background: 'none', border: 'none', color: '#bc9c22', cursor: 'pointer', display: 'flex', padding: '0 0.5rem' },
  updateBtn: { backgroundColor: '#584910', color: '#fff', border: 'none', borderRadius: '6px', padding: '0.8rem 1.5rem', fontWeight: '700', cursor: 'pointer', fontSize: '0.85rem' },
  checkboxGroup: { display: 'flex', flexDirection: 'column', gap: '1.2rem', marginTop: '0.5rem' },
  checkboxLabel: { display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', fontWeight: '600', color: '#584910', fontSize: '0.9rem' },
  activityList: { display: 'flex', flexDirection: 'column', gap: '1.2rem' },
  activityItem: { display: 'flex', gap: '1rem', padding: '1rem', backgroundColor: 'rgba(188,156,34,0.03)', borderLeft: '3px solid rgba(188,156,34,0.2)', borderRadius: '4px' },
  activityPoint: { width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#bc9c22', marginTop: '6px', flexShrink: 0 },
  activityTitle: { fontSize: '0.9rem', fontWeight: '700', color: '#584910' },
  activityDesc: { fontSize: '0.75rem', color: '#7a6535', marginTop: '0.2rem' },
  textBtn: { background: 'none', border: 'none', color: '#bc9c22', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer', padding: 0, marginTop: '2rem', textDecoration: 'underline' }
};

export default ManageSecurity;
