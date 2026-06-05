import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { FaMapMarkerAlt, FaCheckCircle, FaArrowLeft, FaInfoCircle } from 'react-icons/fa';
import Navbar from '../components/Navbar';
import '../styles/Dashboard.css';

const PropertyDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [property, setProperty] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [bookingDate, setBookingDate] = useState('');
    const [processingPayment, setProcessingPayment] = useState(false);

    useEffect(() => {
        const fetchProperty = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`http://localhost:5000/api/properties/${id}`, {
                    headers: { "x-auth-token": token }
                });
                const data = await res.json();
                if (res.ok) {
                    console.log("Property Data Fetched:", data);
                    setProperty(data);
                    // Track view for recommendations
                    const token = localStorage.getItem('token');
                    if (token) {
                        fetch("http://localhost:5000/api/recommendations/track-view", {
                            method: 'POST',
                            headers: { "x-auth-token": token, "Content-Type": "application/json" },
                            body: JSON.stringify({ propertyId: id })
                        }).catch(e => console.error("Track view error:", e));
                    }
                } else {
                    toast.error(data.msg || "Failed to load property details");
                }
            } catch (err) {
                console.error(err);
                toast.error("Failed to load property details");
            } finally {
                setLoading(false);
            }
        };
        fetchProperty();
    }, [id]);

    const handleBookNow = () => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.error("Please login to book this property!");
            navigate('/select-role');
            return;
        }
        setShowModal(true);
    };

const loadRazorpay = () => {
    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
};

    const confirmBooking = async () => {
        if (!bookingDate) return toast.error("Please select a move-in date!");

        setProcessingPayment(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch("http://localhost:5000/api/payment/create-order", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-auth-token": token
                },
                body: JSON.stringify({ amount: property.price })
            });
            
            let orderData;
            try {
                orderData = await res.json();
            } catch (parseErr) {
                console.error("Failed to parse order response:", parseErr);
                toast.error("Failed to connect to the payment server. Please restart your backend server to apply the changes.");
                setProcessingPayment(false);
                return;
            }

            if (!res.ok) {
                toast.error(orderData.msg || "Order creation failed. Check your Razorpay keys.");
                setProcessingPayment(false);
                return;
            }

            const resLoaded = await loadRazorpay();
            if (!resLoaded) {
                toast.error("Razorpay SDK failed to load");
                setProcessingPayment(false);
                return;
            }

            const options = {
                key: "rzp_test_SRZsO7VGZvLFz3", // Using the key provided
                amount: orderData.amount,
                currency: orderData.currency,
                name: "RentEase",
                description: `Booking for ${property.title}`,
                order_id: orderData.id,
                handler: async function (response) {
                    try {
                        const bookRes = await fetch("http://localhost:5000/api/bookings", {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json",
                                "x-auth-token": token
                            },
                            body: JSON.stringify({
                                propertyId: id,
                                ownerId: property.owner?._id || property.owner,
                                agentId: property.agent?._id || property.agent,
                                startDate: bookingDate,
                                amount: property.price,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_signature: response.razorpay_signature
                            })
                        });
                        if (bookRes.ok) {
                            const data = await bookRes.json();
                            toast.success("Payment Successful! Your home is booked.");
                            setShowModal(false);
                            navigate(`/booking-status/${data.id || data._id}`, { state: { justPaid: true } });
                        } else {
                            const errData = await bookRes.json();
                            toast.error(errData.msg || "Booking failed verification");
                        }
                    } catch (err) {
                        toast.error("Server Connection Error after payment");
                    }
                },
                prefill: {
                    name: "Tenant",
                    email: "tenant@rentease.com",
                    contact: "9999999999"
                },
                theme: {
                    color: "#10B981"
                }
            };
            
            const paymentObject = new window.Razorpay(options);
            paymentObject.on('payment.failed', function (response){
                toast.error("Payment failed. Please try again.");
            });
            paymentObject.open();
        } catch (err) {
            console.error(err);
            toast.error("Server Connection Error");
        } finally {
            setProcessingPayment(false);
        }
    };

    if (loading) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg)' }}>
            <div className="loader" style={{ border: '4px solid #f3f3f3', borderTop: '4px solid var(--color-primary)', borderRadius: '50%', width: '50px', height: '50px', animation: 'spin 1s linear infinite' }}></div>
        </div>
    );

    if (!property) return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg)' }}>
            <h2 style={{ color: '#64748B' }}>Property Not Found</h2>
            <button onClick={() => navigate('/properties')} className="btn-primary" style={{ marginTop: '20px' }}>Back to Search</button>
        </div>
    );

    return (
        <div style={{ minHeight: '100vh', background: 'var(--color-bg)', paddingBottom: '100px' }}>
            {console.log("Rendering PropertyDetails with State:", property)}
            <Navbar />

            <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px 0' }}>
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    {/* Hero Section */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                        style={{ position: 'relative', marginBottom: '30px', borderRadius: '2rem', overflow: 'hidden', boxShadow: 'var(--shadow-lg)' }}
                    >
                        <button
                            onClick={() => navigate(-1)}
                            className="glass-panel"
                            style={{
                                position: 'absolute', top: '30px', left: '30px', zIndex: 10,
                                borderRadius: '50%', width: '50px', height: '50px',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                cursor: 'pointer', border: 'none'
                            }}
                        >
                            <FaArrowLeft className="text-primary" size={20} />
                        </button>
                        <img
                            src={(property?.images && property.images.length > 0 && typeof property.images[0] === 'string')
                                ? (property.images[0].startsWith('http') || property.images[0].startsWith('/uploads')
                                    ? (property.images[0].startsWith('http') ? property.images[0] : `http://localhost:5000${property.images[0]}`)
                                    : property.images[0])
                                : `${process.env.PUBLIC_URL}/images/house.jpg`
                            }
                            alt={property?.title || "Property Image"}
                            style={{ width: '100%', height: '500px', objectFit: 'cover' }}
                        />
                        <div style={{
                            position: 'absolute', bottom: '30px', left: '30px',
                            background: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(10px)',
                            padding: '10px 25px', borderRadius: '100px', fontWeight: 800,
                            color: 'var(--color-primary)', boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
                        }}>
                            {property?.type}
                        </div>
                    </motion.div>

                    {/* Header Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card"
                        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '30px', padding: '2.5rem' }}
                    >
                        <div>
                            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--color-primary)', marginBottom: '10px', lineHeight: 1.2 }}>{property?.title}</h1>
                            <p style={{ fontSize: '1.2rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <FaMapMarkerAlt className="text-primary" /> {property?.location}, {property?.city}
                            </p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <span style={{ display: 'block', fontSize: '1rem', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Monthly Rent</span>
                            <span style={{ fontSize: '3rem', fontWeight: 900, color: 'var(--color-primary)' }}>₹{property?.price?.toLocaleString()}</span>
                        </div>
                    </motion.div>

                    {/* Main Content Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '30px', alignItems: 'start' }}>

                        {/* Left Column */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>

                            {/* Key Stats Grid */}
                            <div className="glass-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px', textAlign: 'center' }}>
                                <div style={{ padding: '10px' }}>
                                    <span style={{ display: 'block', color: 'var(--color-primary)', fontSize: '1.2rem', fontWeight: 800 }}>{property?.bhk || '-'}</span>
                                    <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>BHK</span>
                                </div>
                                <div style={{ padding: '10px', borderLeft: '1px solid var(--color-border)' }}>
                                    <span style={{ display: 'block', color: 'var(--color-primary)', fontSize: '1.2rem', fontWeight: 800 }}>{property?.bathrooms || '-'}</span>
                                    <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Baths</span>
                                </div>
                                <div style={{ padding: '10px', borderLeft: '1px solid var(--color-border)' }}>
                                    <span style={{ display: 'block', color: 'var(--color-primary)', fontSize: '1.2rem', fontWeight: 800 }}>{property?.size ? property.size.toLocaleString() : '-'}</span>
                                    <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Sq Ft</span>
                                </div>
                                <div style={{ padding: '10px', borderLeft: '1px solid var(--color-border)' }}>
                                    <span style={{ display: 'block', color: 'var(--color-primary)', fontSize: '1.2rem', fontWeight: 800 }}>{property?.furnishing === 'Semi-Furnished' ? 'Semi' : (property?.furnishing || '-')}</span>
                                    <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Furnishing</span>
                                </div>
                            </div>

                            <div className="glass-card">
                                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <FaInfoCircle className="text-primary" /> Overview
                                </h3>
                                <p style={{ color: 'var(--color-text-main)', lineHeight: '1.8', fontSize: '1.05rem', whiteSpace: 'pre-line', opacity: 0.9 }}>
                                    {property?.description}
                                </p>
                            </div>

                            <div className="glass-card">
                                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <FaCheckCircle className="text-primary" /> Amenities
                                </h3>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                                    {Array.isArray(property?.amenities) ? property.amenities.map(am => (
                                        <span key={am} className="badge" style={{
                                            padding: '10px 20px',
                                            background: 'var(--color-bg)',
                                            color: 'var(--color-text-main)',
                                            border: '1px solid var(--color-border)',
                                            fontSize: '0.9rem'
                                        }}>
                                            {am}
                                        </span>
                                    )) : <span style={{ color: 'var(--color-text-muted)' }}>No amenities specified</span>}
                                </div>
                            </div>
                        </div>

                        {/* Right Column (Sticky) */}
                        <div style={{ position: 'sticky', top: '100px', display: 'flex', flexDirection: 'column', gap: '25px' }}>
                            <div className="glass-card" style={{ border: '2px solid var(--color-primary)', background: 'var(--color-surface)' }}>
                                <h4 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '25px', textAlign: 'center', color: 'var(--color-primary)' }}>Interested?</h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                    <button onClick={handleBookNow} className="btn-primary" style={{ width: '100%', fontSize: '1.1rem', padding: '1rem' }}>Instant Booking</button>
                                    <button onClick={() => {
                                        const token = localStorage.getItem('token');
                                        if (!token) return navigate('/select-role');
                                        const finalContactId = property.agent?._id || property.agent || property.owner?._id || property.owner;
                                        const finalName = property.agent?.username || property.owner?.username || (property.agent ? 'Agent' : 'Owner');
                                        navigate(`/chat?recipient=${finalContactId}&propertyId=${property._id}&name=${finalName}`);
                                    }} className="btn-primary" style={{ width: '100%', background: 'transparent', border: '2px solid var(--color-primary)', color: 'var(--color-primary)', fontSize: '1.1rem', padding: '1rem' }}>
                                        💬 Chat with Agent
                                    </button>
                                </div>
                            </div>

                            {property?.agent && (
                                <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '20px', padding: '20px' }}>
                                    <div style={{ width: '60px', height: '60px', background: 'var(--color-bg)', borderRadius: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)', fontWeight: 800, fontSize: '1.5rem', border: '1px solid var(--color-border)' }}>
                                        {property.agent?.username?.charAt(0) || 'A'}
                                    </div>
                                    <div>
                                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Listed By</p>
                                        <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-text-main)' }}>{property.agent?.username}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Modal */}
            <AnimatePresence>
                {showModal && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="glass-modal-overlay"
                        style={{ backdropFilter: 'blur(12px)', background: 'rgba(0, 0, 0, 0.6)' }}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="glass-modal-content"
                            style={{
                                width: '100%',
                                maxWidth: '480px',
                                padding: '0',
                                borderRadius: '24px',
                                overflow: 'hidden',
                                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                                background: 'var(--color-surface)',
                                border: '1px solid rgba(255, 255, 255, 0.1)'
                            }}
                        >
                            {/* Modal Header with Secure Badge */}
                            <div style={{
                                padding: '30px 30px 20px',
                                background: 'linear-gradient(to right, rgba(var(--color-primary-rgb), 0.05), rgba(var(--color-primary-rgb), 0.0))',
                                borderBottom: '1px solid var(--color-border)'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                                    <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0, color: 'var(--color-primary)' }}>Secure Booking</h2>
                                    <div style={{
                                        display: 'flex', alignItems: 'center', gap: '6px',
                                        padding: '6px 12px', background: 'rgba(16, 185, 129, 0.1)',
                                        color: '#10b981', borderRadius: '100px', fontSize: '0.8rem', fontWeight: 700
                                    }}>
                                        <FaCheckCircle size={12} /> RAZORPAY SECURE
                                    </div>
                                </div>
                                <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
                                    Complete your reservation for <span style={{ fontWeight: 700, color: 'var(--color-text-main)' }}>{property?.title || 'this property'}</span>
                                </p>
                            </div>

                            <div style={{ padding: '30px' }}>
                                <div style={{ marginBottom: '25px' }}>
                                    <label className="form-label" style={{ marginBottom: '10px', display: 'block', fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-text-main)' }}>Select Move-in Date</label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            type="date"
                                            min={new Date().toISOString().split('T')[0]}
                                            onChange={(e) => setBookingDate(e.target.value)}
                                            className="form-control"
                                            style={{
                                                width: '100%',
                                                padding: '14px 16px',
                                                borderRadius: '12px',
                                                border: '2px solid var(--color-border)',
                                                fontSize: '1rem',
                                                transition: 'all 0.3s ease',
                                                background: 'var(--color-bg)',
                                                color: 'var(--color-text-main)'
                                            }}
                                        />
                                        <FaCheckCircle style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', color: bookingDate ? 'var(--color-primary)' : 'transparent', transition: 'all 0.3s ease' }} />
                                    </div>
                                </div>

                                <div style={{
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                    padding: '20px', background: 'var(--color-bg)',
                                    borderRadius: '16px', border: '1px solid var(--color-border)',
                                    marginBottom: '30px'
                                }}>
                                    <div>
                                        <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Amount</span>
                                        <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Due Confirm</span>
                                    </div>
                                    <span style={{ color: 'var(--color-primary)', fontWeight: 800, fontSize: '1.8rem', letterSpacing: '-0.5px' }}>₹{property?.price?.toLocaleString() || '0'}</span>
                                </div>

                                {processingPayment ? (
                                    <div style={{ textAlign: 'center', padding: '10px' }}>
                                        <div className="loader" style={{ margin: '0 auto', border: '3px solid var(--color-border)', borderTop: '3px solid var(--color-primary)', width: '30px', height: '30px' }}></div>
                                        <p style={{ marginTop: '15px', color: 'var(--color-text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>Processing secure payment...</p>
                                    </div>
                                ) : (
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '15px' }}>
                                        <button
                                            onClick={() => setShowModal(false)}
                                            style={{
                                                padding: '14px', borderRadius: '12px', cursor: 'pointer',
                                                background: 'transparent', color: 'var(--color-text-muted)',
                                                border: '1px solid var(--color-border)', fontWeight: 600,
                                                fontSize: '1rem', transition: 'all 0.2s'
                                            }}
                                            onMouseOver={(e) => e.currentTarget.style.background = 'var(--color-bg)'}
                                            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={confirmBooking}
                                            className="btn-primary"
                                            style={{
                                                padding: '14px', borderRadius: '12px', fontSize: '1rem',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                                                boxShadow: '0 4px 12px rgba(var(--color-primary-rgb), 0.3)'
                                            }}
                                        >
                                            Pay & Confirm <FaCheckCircle size={16} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } } .loader { border-radius: 50%; animation: spin 1s linear infinite; }`}</style>
        </div>
    );
};

export default PropertyDetails;
