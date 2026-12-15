import React from 'react';
import { useLocation } from 'react-router-dom';
import { Wrench } from 'lucide-react';

const Placeholder = () => {
  const location = useLocation();
  const pathName = location.pathname.split('/').pop().replace(/-/g, ' ');

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <div style={styles.iconBox}>
          <Wrench size={48} color="var(--color-accent)" />
        </div>
        <h1 style={styles.title}>{pathName.toUpperCase()}</h1>
        <p style={styles.text}>
          This module is currently under development. <br />
          Our engineers are working to bring you the full <strong>{pathName}</strong> experience soon.
        </p>
        <div style={styles.loader}></div>
      </div>
    </div>
  );
};

const styles = {
  container: { height: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' },
  content: { maxWidth: '500px' },
  iconBox: { marginBottom: '2rem', display: 'inline-block', padding: '2rem', borderRadius: '50%', backgroundColor: 'rgba(212,175,55,0.05)' },
  title: { fontSize: '2rem', fontFamily: 'var(--font-heading)', color: '#FFF', marginBottom: '1rem', letterSpacing: '2px' },
  text: { color: 'rgba(255,255,255,0.5)', lineHeight: '1.8', fontSize: '1.1rem' },
  loader: { width: '40px', height: '4px', backgroundColor: 'var(--color-accent)', margin: '2rem auto 0', borderRadius: '2px', opacity: 0.5 }
};

export default Placeholder;
