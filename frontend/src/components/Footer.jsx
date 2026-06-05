import React from 'react';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from 'react-icons/fa';

const Footer = () => {
    return (
        <footer style={{
            padding: '4rem 10% 2rem',
            background: 'var(--color-bg)',
            borderTop: '1px solid var(--glass-border)',
            marginTop: '4rem'
        }}>
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '4rem',
                marginBottom: '4rem'
            }}>
                <div>
                    <h3 style={{ color: 'var(--color-text-main)', marginBottom: '1.5rem', fontWeight: 800 }}>RentEase</h3>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', lineHeight: '1.6' }}>
                        Providing the most trusted and transparent property rental experience in India.
                    </p>
                </div>
                <div>
                    <h4 style={{ color: 'var(--color-text-main)', marginBottom: '1.5rem' }}>Quick Links</h4>
                    <ul style={{ listStyle: 'none', padding: 0, color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                        <li style={{ marginBottom: '0.8rem' }}><a href="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</a></li>
                        <li style={{ marginBottom: '0.8rem' }}><a href="#featured" style={{ color: 'inherit', textDecoration: 'none' }}>Properties</a></li>
                        <li style={{ marginBottom: '0.8rem' }}><a href="#categories" style={{ color: 'inherit', textDecoration: 'none' }}>Categories</a></li>
                    </ul>
                </div>
                <div>
                    <h4 style={{ color: 'var(--color-text-main)', marginBottom: '1.5rem' }}>Follow Us</h4>
                    <div style={{ display: 'flex', gap: '1.5rem', fontSize: '1.5rem', color: 'var(--color-primary)' }}>
                        <FaFacebook style={{ cursor: 'pointer' }} />
                        <FaTwitter style={{ cursor: 'pointer' }} />
                        <FaInstagram style={{ cursor: 'pointer' }} />
                        <FaLinkedin style={{ cursor: 'pointer' }} />
                    </div>
                </div>
            </div>
            <div style={{
                borderTop: '1px solid var(--glass-border)',
                paddingTop: '2rem',
                textAlign: 'center',
                color: 'var(--color-text-muted)',
                fontSize: '0.85rem'
            }}>
                <p>&copy; {new Date().getFullYear()} RentEase. All rights reserved.</p>
            </div>
        </footer>
    );
};

export default Footer;
