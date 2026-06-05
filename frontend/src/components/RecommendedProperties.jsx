import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaMapMarkerAlt, FaTag, FaMagic } from 'react-icons/fa';

const RecommendedProperties = ({ showTitle = true, limit = 6 }) => {
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    setLoading(false);
                    return;
                }
                const res = await fetch("http://localhost:5000/api/recommendations/tenant", {
                    headers: { "x-auth-token": token }
                });
                const data = await res.json();
                if (res.ok) {
                    setRecommendations(data.slice(0, limit));
                }
            } catch (err) {
                console.error("AI Fetch Error:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchRecommendations();
    }, [limit]);

    const trackPropertyView = async (propertyId) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;
            await fetch("http://localhost:5000/api/recommendations/track-view", {
                method: 'POST',
                headers: {
                    "x-auth-token": token,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ propertyId })
            });
        } catch (err) {
            console.error("Track view error:", err);
        }
    };

    if (loading) return (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
            <div className="loader" style={{ width: '30px', height: '30px', border: '3px solid rgba(180,148,81,0.1)', borderTop: '3px solid var(--color-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        </div>
    );

    if (recommendations.length === 0) {
        return (
            <section className="recommended-section" style={{ marginBottom: '4rem' }}>
                <div className="royal-glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏠</div>
                    <h3 style={{ marginBottom: '1rem' }}>No Recommendations Available</h3>
                    <p style={{ opacity: 0.7, marginBottom: '0.5rem' }}>We couldn't find any properties matching your preferences.</p>
                    <p style={{ opacity: 0.6, fontSize: '0.9rem' }}>
                        Make sure there are LIVE properties in the system, or try browsing the Properties page.
                    </p>
                </div>
            </section>
        );
    }

    return (
        <section className="recommended-section" style={{ marginBottom: '4rem' }}>
            {showTitle && (
                <div style={{ marginBottom: '2.5rem', position: 'relative' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '8px' }}>
                        <div className="ai-pulse-icon"><FaMagic /></div>
                        <h2 style={{ fontSize: '2.2rem', fontWeight: 900, margin: 0, letterSpacing: '-0.03em' }} className="royal-text-gradient">Best Suggestions <span>For You</span></h2>
                        <div className="ai-chip">AI POWERED</div>
                    </div>
                    <p style={{ margin: 0, opacity: 0.6, fontSize: '1rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '8px', height: '8px', background: 'var(--color-primary)', borderRadius: '50%', display: 'inline-block' }}></span>
                        📌 These are system-generated recommendations, not search results.
                    </p>
                </div>
            )}

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
                gap: '2.5rem'
            }}>
                {recommendations.map((p, idx) => (
                    <motion.div
                        key={p._id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: idx * 0.1 }}
                        className="recommendation-card"
                        onClick={() => {
                            trackPropertyView(p._id);
                            window.location.href = `/properties/${p._id}`;
                        }}
                        style={{ cursor: 'pointer', position: 'relative', overflow: 'hidden' }}
                    >
                        <div className="match-score-pill">
                            {p.aiScore}% Match
                        </div>

                        <div style={{ height: '240px', overflow: 'hidden', position: 'relative' }}>
                            <img
                                src={p.images?.[0]?.startsWith('http') ? p.images[0] : (p.images?.[0] ? `http://localhost:5000${p.images[0]}` : "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800")}
                                alt={p.title}
                                onError={(e) => { e.target.src = '/images/rent1.jpg'; e.target.onerror = null; }}
                                style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.6s cubic-bezier(0.165, 0.84, 0.44, 1)' }}
                                className="hero-img"
                            />
                            <div className="card-overlay-gradient"></div>
                            <div style={{ position: 'absolute', bottom: '20px', left: '20px', right: '20px' }}>
                                <h4 style={{ color: 'white', margin: '0 0 5px 0', fontSize: '1.25rem', fontWeight: 800 }}>{p.title}</h4>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem' }}>
                                    <FaMapMarkerAlt size={12} /> {p.location}, {p.city}
                                </div>
                            </div>
                        </div>

                        <div style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--color-surface)' }}>
                            <div>
                                <span style={{ color: 'var(--color-primary)', fontSize: '1.5rem', fontWeight: 900 }}>₹{p.price?.toLocaleString()}</span>
                                <span style={{ fontSize: '0.8rem', opacity: 0.5, marginLeft: '4px' }}>/mo</span>
                            </div>
                            <div className="property-type-label">{p.type}</div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <style>{`
                .royal-text-gradient {
                    background: linear-gradient(135deg, var(--color-primary) 0%, #b49451 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }
                .ai-pulse-icon {
                    width: 40px;
                    height: 40px;
                    background: var(--color-primary);
                    color: white;
                    border-radius: 12px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    box-shadow: 0 0 20px rgba(180, 148, 81, 0.4);
                    animation: ai-glow 2s infinite;
                }
                @keyframes ai-glow {
                    0% { box-shadow: 0 0 10px rgba(180, 148, 81, 0.4); }
                    50% { box-shadow: 0 0 25px rgba(180, 148, 81, 0.7); }
                    100% { box-shadow: 0 0 10px rgba(180, 148, 81, 0.4); }
                }
                .ai-chip {
                    font-size: 0.65rem;
                    font-weight: 900;
                    padding: 4px 10px;
                    border-radius: 100px;
                    background: rgba(180, 148, 81, 0.1);
                    color: var(--color-primary);
                    border: 1px solid var(--color-primary);
                    letter-spacing: 1px;
                }
                .recommendation-card {
                    border: 1px solid var(--color-border);
                    border-radius: 24px;
                    overflow: hidden;
                    transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
                    box-shadow: 0 10px 30px rgba(0,0,0,0.05);
                }
                .recommendation-card:hover {
                    transform: translateY(-10px);
                    box-shadow: 0 20px 40px rgba(0,0,0,0.12);
                    border-color: var(--color-primary);
                }
                .recommendation-card:hover .hero-img {
                    transform: scale(1.1);
                }
                .match-score-pill {
                    position: absolute;
                    top: 20px;
                    right: 20px;
                    z-index: 10;
                    background: rgba(0,0,0,0.6);
                    backdrop-filter: blur(8px);
                    color: white;
                    padding: 6px 14px;
                    border-radius: 100px;
                    font-size: 0.75rem;
                    font-weight: 800;
                    border: 1px solid rgba(255,255,255,0.2);
                }
                .card-overlay-gradient {
                    position: absolute;
                    inset: 0;
                    background: linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 60%);
                }
                .property-type-label {
                    background: var(--color-bg);
                    padding: 4px 12px;
                    border-radius: 8px;
                    font-size: 0.7rem;
                    font-weight: 800;
                    text-transform: uppercase;
                    opacity: 0.7;
                    border: 1px solid var(--color-border);
                }
                @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            `}</style>
        </section>
    );
};

export default RecommendedProperties;
