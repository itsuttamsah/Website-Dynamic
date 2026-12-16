import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      question: 'What are the check-in and check-out times?',
      answer: 'Check-in is available from 3:00 PM, and check-out is by 12:00 PM. Early check-in or late check-out can be requested but is subject to availability.'
    },
    {
      question: 'Is there a shuttle service to the airport?',
      answer: 'Yes, we provide a premium private car service to and from the International Airport. Please contact our concierge to arrange your transfer at least 24 hours in advance.'
    },
    {
      question: 'Do you offer 24-hour room service?',
      answer: 'Absolutely. Our world-class kitchen is available 24/7 to serve you a wide range of local and international delicacies in the comfort of your room.'
    },
    {
      question: 'What is your cancellation policy?',
      answer: 'Cancellations made more than 48 hours before the arrival date are free of charge. For cancellations made within 48 hours, a fee of one night stay will be applied.'
    },
    {
      question: 'Are pets allowed in the hotel?',
      answer: 'We are a pet-friendly hotel! We offer special amenities for your furry friends. However, we do have certain room restrictions and a small daily fee applies.'
    },
    {
        question: 'Is there high-speed Wi-Fi available?',
        answer: 'Complimentary high-speed Wi-Fi is available throughout the hotel, including all guest rooms and public areas.'
    }
  ];

  return (
    <div style={styles.page}>
      <section className="container" style={styles.header}>
        <p style={styles.subtitle}>Help & Support</p>
        <h1 style={styles.title}>Frequently Asked Questions</h1>
      </section>

      <section className="container" style={styles.faqSection}>
        {faqs.map((faq, index) => (
          <div key={index} className="glass" style={styles.faqItem}>
            <button 
              onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
              style={styles.questionBtn}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <HelpCircle size={20} color="var(--color-accent)" />
                <span style={styles.questionText}>{faq.question}</span>
              </div>
              <ChevronDown 
                size={20} 
                style={{ 
                    transform: openIndex === index ? 'rotate(180deg)' : 'rotate(0)', 
                    transition: 'transform 0.3s ease' 
                }} 
              />
            </button>
            {openIndex === index && (
              <div style={styles.answerContainer}>
                <p style={styles.answerText}>{faq.answer}</p>
              </div>
            )}
          </div>
        ))}
      </section>
    </div>
  );
};

const styles = {
  page: {
    backgroundColor: 'var(--color-background)',
    color: 'var(--color-text)',
    paddingTop: '120px',
    paddingBottom: '5rem',
    minHeight: '100vh',
  },
  header: {
    textAlign: 'center',
    marginBottom: '5rem',
  },
  subtitle: {
    color: 'var(--color-accent)',
    textTransform: 'uppercase',
    letterSpacing: '0.2em',
    fontSize: '0.9rem',
    marginBottom: '1rem',
  },
  title: {
    fontSize: '3.5rem',
    fontFamily: 'var(--font-heading)',
  },
  faqSection: {
    maxWidth: '900px',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  faqItem: {
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  questionBtn: {
    width: '100%',
    padding: '2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    textAlign: 'left',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: 'var(--color-text)',
  },
  questionText: {
    fontSize: '1.2rem',
    fontFamily: 'var(--font-heading)',
    fontWeight: '500',
  },
  answerContainer: {
    padding: '0 2rem 2rem 4rem',
  },
  answerText: {
    fontSize: '1rem',
    color: 'var(--color-text-muted)',
    lineHeight: '1.7',
  }
};

export default FAQ;
