import React, { useMemo } from 'react';
import { 
  Bed, Users, Calendar, TrendingUp, MessageSquare, 
  ArrowUpRight, DollarSign, Activity, Bell, 
  PlusCircle, Image as ImageIcon, FileText, Download 
} from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { 
    rooms, bookings, messages, pendingBookingsCount, unreadMessagesCount, 
    adminSettings, companyDetails, adminUser, notify 
  } = useHotel();


  const navigate = useNavigate();

  const roomCount = Object.keys(rooms).length;
  
  // Financial Metrics
  const totalRevenue = useMemo(() => {
    return bookings
      .filter(b => b.status !== 'cancelled')
      .reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0);
  }, [bookings]);

  const occupancyRate = useMemo(() => {
    if (roomCount === 0) return 0;
    const active = bookings.filter(b => b.status === 'checked-in').length;
    return Math.round((active / roomCount) * 100);
  }, [bookings, roomCount]);

  const stats = [
    { name: 'Total Revenue', value: `$${totalRevenue.toLocaleString()}`, icon: DollarSign, color: '#10B981', trend: '+12.5% this month' },
    { name: 'Occupancy Rate', value: `${occupancyRate}%`, icon: Activity, color: '#3B82F6', trend: 'Live check-ins' },
    { name: 'Pending Bookings', value: pendingBookingsCount, icon: Calendar, color: '#F59E0B', trend: 'Action required' },
    { name: 'Guest Inquiries', value: unreadMessagesCount, icon: MessageSquare, color: '#D4AF37', trend: 'New messages' },
  ];

  const quickActions = [
    { name: 'New Room', icon: PlusCircle, path: '/admin/rooms', color: '#bc9c22' },
    { name: 'Post Notice', icon: Bell, path: '/admin/notice', color: '#bc9c22' },
    { name: 'Media Library', icon: ImageIcon, path: '/admin/gallery', color: '#bc9c22' },
    { name: 'Reports', icon: FileText, path: '/admin/bookings', color: '#bc9c22' },
  ];

  const handleExportPDF = () => {
    window.print();
  };

  const isDefaultPassword = adminSettings?.password === 'admin123' || adminSettings?.password === 'admin@123';

  return (
    <div className="admin-dashboard-container" style={styles.container}>
      {/* SECURITY WARNING */}
      {isDefaultPassword && (
        <div className="admin-dashboard__security-warning" style={styles.securityWarning}>
          <Bell size={20} />
          <span><strong>Security Alert:</strong> You are currently using a default administrator password. Please <button onClick={() => navigate('/admin/system/security')} style={styles.warningLink}>change it immediately</button> to secure your property data.</span>
        </div>
      )}

      {/* 1. WELCOME HEADER */}

      <div className="admin-dashboard__welcome" style={styles.welcomeSection}>
        <div style={styles.welcomeText}>
          <h1 className="admin-dashboard__title" style={styles.title}>Greetings, {(adminUser?.name || 'Admin').split(' ')[0]}</h1>
          <p className="admin-dashboard__subtitle" style={styles.subtitle}>
            Executive Overview for <strong style={{color: '#bc9c22'}}>{companyDetails?.displayName || 'Hotel'}</strong>
          </p>
        </div>
        <div style={styles.headerActions} className="no-print">
          <button onClick={handleExportPDF} style={styles.exportBtn}><Download size={16} /> Export PDF</button>
          <div style={styles.dateBox}>
            <span style={styles.date}>{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
          </div>
        </div>
      </div>

      {/* 2. STATS OVERVIEW */}
      <div className="admin-dashboard__stats" style={styles.statsGrid}>
        {stats.map((stat, i) => (
          <div key={i} className="glass admin-dashboard__stat-card" style={styles.statCard}>
            <div style={styles.statHeader}>
              <div style={{ ...styles.iconBox, backgroundColor: `${stat.color}15`, color: stat.color }}>
                <stat.icon size={22} />
              </div>
              <div style={{ ...styles.trendBadge, backgroundColor: `${stat.color}10`, color: stat.color }}>
                {stat.trend}
              </div>
            </div>
            <div style={styles.statInfo}>
              <span className="admin-dashboard__stat-value" style={styles.statValue}>{stat.value}</span>
              <span className="admin-dashboard__stat-name" style={styles.statName}>{stat.name}</span>
            </div>
            <div style={{ ...styles.statLine, backgroundColor: stat.color }}></div>
          </div>
        ))}
      </div>

      {/* 3. MAIN CONTENT GRID */}
      <div className="admin-dashboard__main-grid" style={styles.mainGrid}>
        {/* REVENUE PERFORMANCE (Custom CSS/SVG Chart) */}
        <div style={styles.chartCol}>
          <div className="glass admin-dashboard__panel" style={styles.chartCard}>
            <div style={styles.cardHead}>
              <h2 className="admin-dashboard__panel-title" style={styles.cardTitle}>Revenue Performance</h2>
              <div style={styles.chartLegend}>
                <div style={styles.legendItem}><span style={{...styles.dot, backgroundColor: '#bc9c22'}}></span> Monthly Target</div>
              </div>
            </div>
            <div style={styles.chartArea}>
              <svg viewBox="0 0 800 200" style={styles.svgChart}>
                <path 
                  d="M0 150 Q 100 120, 200 140 T 400 80 T 600 100 T 800 40" 
                  fill="none" 
                  stroke="#bc9c22" 
                  strokeWidth="4" 
                  strokeLinecap="round"
                />
                <path 
                  d="M0 150 Q 100 120, 200 140 T 400 80 T 600 100 T 800 40 L 800 200 L 0 200 Z" 
                  fill="url(#chartGradient)" 
                  opacity="0.1"
                />
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#bc9c22" />
                    <stop offset="100%" stopColor="transparent" />
                  </linearGradient>
                </defs>
                {/* Horizontal Grid Lines */}
                {[50, 100, 150].map(y => (
                  <line key={y} x1="0" y1={y} x2="800" y2={y} stroke="rgba(188,156,34,0.1)" strokeDasharray="5,5" />
                ))}
              </svg>
              <div style={styles.chartLabels}>
                {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'].map(m => <span key={m}>{m}</span>)}
              </div>
            </div>
          </div>

          <div style={{ marginTop: '2rem' }}>
            <div style={styles.sectionHeader} className="no-print">
              <h2 className="admin-dashboard__section-title" style={styles.sectionTitle}>Recent Operations</h2>
              <button onClick={() => navigate('/admin/bookings')} style={styles.viewMoreBtn}>Manage All</button>
            </div>
            <div className="glass admin-dashboard__table-panel" style={styles.tableCard}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.tableHeader}>
                    <th style={styles.th}>Booking ID</th>
                    <th style={styles.th}>Guest Details</th>
                    <th style={styles.th}>Stay Info</th>
                    <th style={styles.th}>Value</th>
                    <th style={styles.th}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.length === 0 ? (
                    <tr><td colSpan={5} style={{padding: '3rem', textAlign: 'center', color: '#7a6535'}}>No recent bookings found.</td></tr>
                  ) : (
                    bookings.slice(0, 5).map((b, i) => (
                      <tr key={i} style={styles.tr}>
                        <td style={styles.td}><span style={styles.bid}>{b.id}</span></td>
                        <td style={styles.td}>
                          <div style={styles.guestCol}>
                            <div style={styles.avatarMini}>{b.guestName.charAt(0)}</div>
                            <div>
                              <div style={{fontWeight: 600, color: '#2c1f05'}}>{b.guestName}</div>
                              <div style={{fontSize: '0.75rem', color: '#7a6535'}}>{b.email}</div>
                            </div>
                          </div>
                        </td>
                        <td style={styles.td}>
                          <div style={{fontSize: '0.85rem'}}>{b.roomType || b.itemName}</div>
                          <div style={{fontSize: '0.75rem', color: '#7a6535'}}>{b.checkIn || b.date}</div>
                        </td>
                        <td style={styles.td}><strong style={{color: '#bc9c22'}}>${b.totalAmount || 0}</strong></td>
                        <td style={styles.td}>
                          <span style={{
                            ...styles.badge,
                            backgroundColor: b.status === 'confirmed' ? '#10B98115' : '#F59E0B15',
                            color: b.status === 'confirmed' ? '#10B981' : '#F59E0B'
                          }}>
                            {b.status.toUpperCase()}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* SIDEBAR: QUICK ACTIONS & SYSTEM HEALTH */}
        <div style={styles.sideCol}>
          <div style={{ marginBottom: '2rem' }}>
            <h2 className="admin-dashboard__section-title" style={styles.sectionTitle}>Smart Actions</h2>
            <div style={styles.actionList}>
              {quickActions.map((action, i) => (
                <button 
                  key={i} 
                  className="glass admin-dashboard__action"
                  onClick={() => navigate(action.path)}
                  style={styles.actionItem}
                >
                  <action.icon size={20} color={action.color} />
                  <span style={styles.actionName}>{action.name}</span>
                </button>
              ))}
            </div>
          </div>

          <h2 className="admin-dashboard__section-title" style={styles.sectionTitle}>System Health</h2>
          <div className="glass admin-dashboard__panel admin-dashboard__health" style={styles.healthCard}>
            <div style={styles.healthItem}>
              <div style={styles.healthInfo}>
                <span style={styles.healthLabel}>Server Availability</span>
                <span style={styles.healthVal}>99.9%</span>
              </div>
              <div style={styles.healthBar}><div style={{...styles.healthFill, width: '99.9%', backgroundColor: '#10B981'}}></div></div>
            </div>
            <div style={styles.healthItem}>
              <div style={styles.healthInfo}>
                <span style={styles.healthLabel}>Cloud Storage</span>
                <span style={styles.healthVal}>2.4 GB / 10 GB</span>
              </div>
              <div style={styles.healthBar}><div style={{...styles.healthFill, width: '24%', backgroundColor: '#3B82F6'}}></div></div>
            </div>
            <div style={styles.healthItem}>
              <div style={styles.healthInfo}>
                <span style={styles.healthLabel}>API Performance</span>
                <span style={styles.healthVal}>Optimized</span>
              </div>
              <div style={styles.healthBar}><div style={{...styles.healthFill, width: '85%', backgroundColor: '#D4AF37'}}></div></div>
            </div>
            <div style={styles.uptimeBox}>
              <Activity size={14} color="#10B981" />
              <span>System Uptime: 432 Hours</span>
            </div>
          </div>
        </div>
      </div>
      {/* 4. HIDDEN PRINT REPORT (Only visible during Export PDF) */}
      <div className="print-report" style={styles.printReport}>
        <div style={styles.printHeader}>
          <div style={styles.printHeaderContent}>
            <div style={styles.printHeaderLeft}>
              {companyDetails.logo && <img src={companyDetails.logo} alt="Logo" style={styles.printLogo} />}
            </div>
            <div style={styles.printHeaderRight}>
              <h1 style={styles.printCompanyName}>{companyDetails.name}</h1>
              <p style={styles.printAddress}><em>{companyDetails.address}</em></p>
              <p style={styles.printPhone}>Phone: {companyDetails.phone} {companyDetails.whatsapp ? `, ${companyDetails.whatsapp}` : ''}</p>
              <p style={styles.printReportSummary}>
                <strong>Booking Report- Generated on {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/\d+/, (d) => {
                  const day = parseInt(d);
                  const suffix = (day % 10 === 1 && day !== 11) ? 'st' : (day % 10 === 2 && day !== 12) ? 'nd' : (day % 10 === 3 && day !== 13) ? 'rd' : 'th';
                  return day + suffix;
                })}</strong>
              </p>
            </div>
          </div>
        </div>
        <table style={styles.printTable}>
          <thead>
            <tr>
              <th style={styles.printTh}>Booking ID</th>
              <th style={styles.printTh}>Date</th>
              <th style={styles.printTh}>Customer Name</th>
              <th style={styles.printTh}>Booking</th>
              <th style={styles.printTh}>Customer ID</th>
              <th style={styles.printTh}>Phone</th>
              <th style={styles.printTh}>Email</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length > 0 ? bookings.map((b, i) => (
              <tr key={i}>
                <td style={styles.printTd}>{b.id}</td>
                <td style={styles.printTd}>{new Date(b.createdAt || b.date).toLocaleDateString('en-GB')}</td>
                <td style={styles.printTd}>{b.guestName}</td>
                <td style={styles.printTd}>{b.roomType || b.itemName}</td>
                <td style={styles.printTd}>CUST-{b.id.split('-')[1]}</td>
                <td style={styles.printTd}>{b.phone || 'N/A'}</td>
                <td style={styles.printTd}>{b.email}</td>
              </tr>
            )) : (
              <tr>
                <td colSpan={7} style={{...styles.printTd, textAlign: 'center'}}>No booking records available.</td>
              </tr>
            )}
          </tbody>
        </table>
        <div style={styles.printFooter}>
          <p>End of Report - Confidential Administrative Document</p>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { paddingBottom: '2rem' },
  welcomeSection: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' },
  welcomeText: { display: 'flex', flexDirection: 'column', gap: '0.2rem' },
  title: { fontSize: '2.5rem', fontFamily: 'var(--font-heading)', color: '#584910', margin: 0 },
  subtitle: { color: '#7a6535', fontSize: '1.1rem' },
  headerActions: { display: 'flex', gap: '1rem', alignItems: 'center' },
  exportBtn: {
    backgroundColor: '#fff', border: '1px solid rgba(188,156,34,0.3)',
    color: '#584910', padding: '0 1.2rem', borderRadius: '0px',
    cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600',
    display: 'flex', alignItems: 'center', gap: '0.6rem', height: '34px',
    transition: 'all 0.3s ease'
  },
  dateBox: { padding: '0 1.2rem', backgroundColor: 'rgba(188,156,34,0.1)', border: '1px solid rgba(188,156,34,0.25)', display: 'flex', alignItems: 'center', height: '34px' },
  date: { color: '#584910', fontWeight: '700', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' },

  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' },
  statCard: { padding: '1.8rem', borderRadius: '16px', border: '1px solid rgba(188,156,34,0.15)', position: 'relative', overflow: 'hidden', background: 'rgba(255,255,255,0.7)' },
  statHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  iconBox: { width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  trendBadge: { fontSize: '0.7rem', fontWeight: '700', padding: '0.3rem 0.6rem', borderRadius: '4px' },
  statInfo: { display: 'flex', flexDirection: 'column', gap: '0.2rem' },
  statValue: { fontSize: '2.2rem', fontWeight: '800', color: '#2c1f05', fontFamily: 'var(--font-heading)' },
  statName: { fontSize: '0.75rem', color: '#7a6535', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: '700' },
  statLine: { position: 'absolute', bottom: 0, left: 0, width: '100%', height: '4px' },

  mainGrid: { display: 'grid', gridTemplateColumns: '2.2fr 1fr', gap: '2.5rem' },
  chartCol: { minWidth: 0 },
  chartCard: { padding: '2rem', borderRadius: '16px', border: '1px solid rgba(188,156,34,0.15)', background: 'rgba(255,255,255,0.7)' },
  cardHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' },
  cardTitle: { fontSize: '1.2rem', fontFamily: 'var(--font-heading)', color: '#584910', margin: 0 },
  chartLegend: { display: 'flex', gap: '1rem' },
  legendItem: { display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: '#7a6535' },
  dot: { width: '8px', height: '8px', borderRadius: '50%' },
  chartArea: { marginTop: '1rem', position: 'relative' },
  svgChart: { width: '100%', height: '200px' },
  chartLabels: { display: 'flex', justifyContent: 'space-between', marginTop: '1rem', fontSize: '0.75rem', color: '#7a6535', padding: '0 10px' },

  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' },
  sectionTitle: { fontSize: '1.1rem', fontWeight: '800', color: '#584910', margin: 0, textTransform: 'uppercase', letterSpacing: '1px' },
  viewMoreBtn: { background: 'none', border: 'none', color: '#bc9c22', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '700', padding: 0 },
  tableCard: { borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(188,156,34,0.15)', background: 'rgba(255,255,255,0.7)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  tableHeader: { backgroundColor: 'rgba(88,73,16,0.03)' },
  th: { padding: '1.2rem 1.5rem', textAlign: 'left', fontSize: '0.7rem', color: '#7a6535', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: '800', borderBottom: '1px solid rgba(188,156,34,0.1)' },
  tr: { borderBottom: '1px solid rgba(88,73,16,0.05)', transition: 'background 0.3s ease' },
  td: { padding: '1.2rem 1.5rem', color: '#2c1f05', verticalAlign: 'middle' },
  bid: { fontFamily: 'monospace', fontSize: '0.75rem', color: '#bc9c22', backgroundColor: 'rgba(188,156,34,0.08)', padding: '0.2rem 0.5rem', borderRadius: '4px' },
  guestCol: { display: 'flex', alignItems: 'center', gap: '0.8rem' },
  avatarMini: { width: '30px', height: '30px', borderRadius: '50%', backgroundColor: '#584910', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: '700' },
  badge: { padding: '0.3rem 0.8rem', borderRadius: '4px', fontSize: '0.65rem', fontWeight: '800', letterSpacing: '0.5px' },

  sideCol: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  actionList: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' },
  actionItem: { 
    padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(188,156,34,0.1)', 
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.8rem', 
    background: 'rgba(255,255,255,0.7)', cursor: 'pointer', transition: 'all 0.3s ease',
    textAlign: 'center'
  },
  actionName: { fontSize: '0.8rem', fontWeight: '700', color: '#584910' },

  healthCard: { padding: '1.8rem', borderRadius: '16px', border: '1px solid rgba(188,156,34,0.15)', display: 'flex', flexDirection: 'column', gap: '1.5rem', background: 'rgba(255,255,255,0.7)', marginTop: '1rem' },
  healthItem: { display: 'flex', flexDirection: 'column', gap: '0.6rem' },
  healthInfo: { display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#7a6535', fontWeight: '600' },
  healthVal: { color: '#2c1f05' },
  healthBar: { height: '5px', width: '100%', backgroundColor: 'rgba(88,73,16,0.06)', borderRadius: '10px', overflow: 'hidden' },
  healthFill: { height: '100%', borderRadius: '10px' },
  uptimeBox: { 
    display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.75rem', 
    color: '#10B981', fontWeight: '700', padding: '0.8rem', 
    backgroundColor: 'rgba(16,185,129,0.05)', borderRadius: '8px', marginTop: '0.5rem' 
  },
  printReport: {
    display: 'none',
    padding: '0',
    backgroundColor: '#fff',
    color: '#000',
    width: '100%',
  },
  printHeader: {
    marginBottom: '2rem',
    paddingBottom: '1.5rem',
    borderBottom: '2px solid #333',
    width: '100%',
  },
  printHeaderContent: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '2.5rem',
    width: 'fit-content',
    margin: '0 auto',
  },
  printHeaderLeft: {
    flexShrink: 0,
    width: '120px',
    display: 'flex',
    justifyContent: 'center',
  },
  printLogo: {
    height: '110px',
    width: 'auto',
    objectFit: 'contain',
  },
  printHeaderRight: {
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.1rem',
    flex: 1,
  },
  printCompanyName: {
    fontSize: '2.8rem',
    fontWeight: '500',
    color: '#000',
    margin: 0,
    letterSpacing: '1px',
    textTransform: 'uppercase',
    fontFamily: '"Times New Roman", Times, serif',
  },
  printAddress: {
    fontSize: '1.3rem',
    margin: 0,
    color: '#000',
    fontStyle: 'italic',
    fontFamily: '"Times New Roman", Times, serif',
  },
  printPhone: {
    fontSize: '1.1rem',
    margin: 0,
    color: '#000',
    fontFamily: '"Times New Roman", Times, serif',
  },
  printReportSummary: {
    fontSize: '1.25rem',
    margin: '0.3rem 0 0 0',
    color: '#000',
    fontFamily: '"Times New Roman", Times, serif',
  },
  printTable: {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: '0.5rem',
    border: '1px solid #000',
  },
  printTh: {
    border: '1px solid #000',
    padding: '12px 8px',
    textAlign: 'center',
    backgroundColor: '#fff',
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#000',
    fontFamily: '"Times New Roman", Times, serif',
    verticalAlign: 'middle',
  },
  printTd: {
    border: '1px solid #000',
    padding: '10px 8px',
    fontSize: '1rem',
    color: '#000',
    textAlign: 'left',
    fontFamily: '"Times New Roman", Times, serif',
    verticalAlign: 'middle',
  },
  printFooter: {
    marginTop: '2rem',
    textAlign: 'center',
    fontSize: '0.9rem',
    color: '#333',
    paddingTop: '1rem',
    fontFamily: '"Times New Roman", Times, serif',
  },
  securityWarning: {
    backgroundColor: '#ef4444',
    color: '#fff',
    padding: '1rem 1.5rem',
    borderRadius: '8px',
    marginBottom: '2rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    fontSize: '0.9rem',
    boxShadow: '0 4px 12px rgba(239, 68, 68, 0.25)',
    animation: 'pulse 2s infinite'
  },
  warningLink: {
    background: 'none',
    border: 'none',
    color: '#fff',
    textDecoration: 'underline',
    fontWeight: '800',
    cursor: 'pointer',
    padding: 0,
    fontSize: 'inherit'
  }
};


export default Dashboard;
