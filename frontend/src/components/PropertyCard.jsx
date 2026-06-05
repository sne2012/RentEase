import React from 'react';
import { FaMapMarkerAlt, FaRupeeSign } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const PropertyCard = ({ property }) => {
    const navigate = useNavigate();

    return (
        <div className="glass-card property-card" onClick={() => navigate(`/properties/${property._id}`)} style={{ cursor: 'pointer', padding: 0, overflow: 'hidden', border: 'none' }}>
            <div style={{ position: 'relative' }}>
                <img
                    src={
                        property.images && property.images.length > 0
                            ? (property.images[0].startsWith('/uploads') || property.images[0].startsWith('http')
                                ? (property.images[0].startsWith('http') ? property.images[0] : `http://localhost:5000${property.images[0]}`)
                                : property.images[0])
                            : '/images/rent1.jpg'
                    }
                    alt={property.title}
                    onError={(e) => { e.target.src = '/images/rent1.jpg'; e.target.onerror = null; }}
                    style={{ width: '100%', height: '220px', objectFit: 'cover' }}
                />
                <div className="badge badge-success" style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    backdropFilter: 'blur(8px)',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}>
                    {property.type}
                </div>
            </div>

            <div style={{ padding: '1.5rem' }}>
                <h4 style={{ padding: 0, marginBottom: '0.5rem', fontSize: '1.1rem', color: 'var(--color-text-main)', fontWeight: '700', letterSpacing: '0' }}>{property.title}</h4>

                <div style={{ display: 'flex', alignItems: 'center', color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '1rem', fontWeight: 500 }}>
                    <FaMapMarkerAlt className="text-primary" style={{ marginRight: '6px' }} />
                    {property.location}, {property.city}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--color-border)', paddingTop: '1rem', marginTop: 'auto' }}>
                    <div style={{ display: 'flex', alignItems: 'center', fontSize: '1.2rem', fontWeight: '800', color: 'var(--color-text-main)' }}>
                        <FaRupeeSign size={16} /> {property.price.toLocaleString()}
                        <span style={{ fontSize: '0.85rem', fontWeight: '500', color: 'var(--color-text-muted)', marginLeft: '4px' }}>/mo</span>
                    </div>

                    <div style={{ fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: '700', letterSpacing: '0.5px' }}>
                        DETAILS →
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PropertyCard;
