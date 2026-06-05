import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCheckCircle, FaClock, FaBuilding, FaArrowLeft, FaPrint, FaShieldAlt, FaKey, FaHandshake } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import DashboardWrapper from '../components/DashboardWrapper';
import ChatWidget from '../components/ChatWidget';
import '../styles/Dashboard.css';

const BookingStatus = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showSuccessSplash, setShowSuccessSplash] = useState(false);
    const [updatingHandover, setUpdatingHandover] = useState(false);
    const userRole = localStorage.getItem('role');

    const fetchBookingStatus = React.useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/bookings/${id}`, {
                headers: { 'x-auth-token': token }
            });
            const data = await res.json();
            if (res.ok) {
                setBooking(data);
            } else {
                console.error("Failed to fetch booking:", data.msg);
            }
        } catch (err) {
            console.error("Connection error:", err);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        if (location.state?.justPaid) {
            setShowSuccessSplash(true);
            const timer = setTimeout(() => setShowSuccessSplash(false), 4000);
            return () => clearTimeout(timer);
        }
    }, [location]);

    useEffect(() => {
        if (id) fetchBookingStatus();
        const interval = setInterval(() => {
            if (id && (booking?.status === 'pending' || booking?.handoverStatus !== 'completed')) {
                fetchBookingStatus();
            }
        }, 10000);
        return () => clearInterval(interval);
    }, [id, booking?.status, booking?.handoverStatus, fetchBookingStatus]);

    const handleHandoverUpdate = async (newStatus) => {
        setUpdatingHandover(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/bookings/${id}/handover`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify({ handoverStatus: newStatus })
            });
            if (res.ok) {
                await fetchBookingStatus();
            }
        } catch (err) {
            console.error(err);
        } finally {
            setUpdatingHandover(false);
        }
    };

    const handlePrintInvoice = () => {
        window.print();
    };

    const openChat = () => {
        if (!booking) return;

        // Extract robust IDs (handles both object and string)
        const agentId = booking.agentId?._id || booking.agentId;
        const ownerId = booking.ownerId?._id || booking.ownerId;
        const tenantId = booking.tenantId?._id || booking.tenantId;
        const propertyId = booking.propertyId?._id || booking.propertyId;

        let participantId = null;
        let participantName = "";

        if (userRole === 'tenant') {
            participantId = agentId || ownerId;
            participantName = booking.agentId?.username || booking.ownerId?.username || (agentId ? 'Agent' : 'Owner');
        } else {
            participantId = tenantId;
            participantName = booking.tenantId?.username || 'Tenant';
        }

        console.log("Opening Chat with:", { participantId, participantName, propertyId });

        if (participantId) {
            navigate(`/chat?recipient=${participantId}&propertyId=${propertyId}&name=${participantName}`);
        } else {
            toast.error("Unable to identify chat recipient.");
        }
    };

    if (loading) return (
        <DashboardWrapper role={userRole || 'tenant'}>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                <div className="loader" style={{ width: '50px', height: '50px', border: '5px solid rgba(var(--color-primary-rgb), 0.1)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
            </div>
        </DashboardWrapper>
    );

    if (!booking) return (
        <DashboardWrapper role={userRole || 'tenant'}>
            <div style={{ textAlign: 'center', padding: '50px' }}>
                <h2>Booking Not Found</h2>
                <button onClick={() => navigate(`/${userRole}/dashboard`)} className="btn-primary" style={{ marginTop: '20px' }}>Back to Dashboard</button>
            </div>
        </DashboardWrapper>
    );

    const isConfirmed = booking.status === 'confirmed';
    const isPending = booking.status === 'pending';
    const isRejected = booking.status === 'rejected';

    const handoverStepStatus = booking.handoverStatus === 'completed' ? 'completed' :
        booking.handoverStatus === 'processing' ? 'processing' :
            isConfirmed ? 'processing' : 'waiting';

    const handoverIcon = booking.handoverStatus === 'completed' ? <FaCheckCircle /> :
        booking.handoverStatus === 'processing' ? <motion.div animate={{ opacity: [1, 0.5, 1] }} transition={{ repeat: Infinity, duration: 2 }}><FaHandshake /></motion.div> :
            <FaKey />;

    const steps = [
        { label: 'Payment Received', status: 'completed', icon: <FaCheckCircle />, desc: 'Transaction successful' },
        { label: 'Agent Verification', status: isConfirmed ? 'completed' : isRejected ? 'failed' : 'processing', icon: isConfirmed ? <FaCheckCircle /> : isRejected ? <FaShieldAlt /> : <FaClock />, desc: isConfirmed ? 'Booking accepted by agent' : isRejected ? 'Booking declined' : 'Reviewing your request' },
        { label: 'Key Handover', status: handoverStepStatus, icon: handoverIcon, desc: booking.handoverStatus === 'completed' ? 'Possession granted' : booking.handoverStatus === 'processing' ? 'Handover in progress' : 'Waiting for confirmation' }
    ];

    return (
        <DashboardWrapper role={userRole || 'tenant'}>
            <div className="invoice-print-area">
                <AnimatePresence>
                    {showSuccessSplash && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            style={{
                                position: 'fixed', inset: 0, zIndex: 9999,
                                background: 'rgba(var(--color-primary-rgb), 0.95)',
                                display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
                                color: 'white', textAlign: 'center', padding: '20px'
                            }}
                        >
                            <motion.div initial={{ scale: 0.5, y: 50 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', damping: 12 }}>
                                <FaCheckCircle style={{ fontSize: '6rem', color: '#10B981', marginBottom: '30px' }} />
                                <h1 style={{ fontSize: '3rem', fontWeight: 900, marginBottom: '15px' }}>Payment Confirmed!</h1>
                                <p style={{ fontSize: '1.2rem', opacity: 0.8, maxWidth: '600px' }}>
                                    Your reservation for <strong>{booking.propertyId?.title}</strong> is successful.
                                </p>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="animate-fade-up">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <button onClick={() => navigate(`/${userRole}/dashboard`)} className="theme-toggle-btn no-print" style={{ width: '45px', height: '45px' }}>
                                <FaArrowLeft />
                            </button>
                            <div>
                                <h2 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 800 }}>Booking <span className="no-print">Status</span><span className="print-only">Invoice</span></h2>
                                <p style={{ margin: 0, opacity: 0.6 }}>Receipt ID: #{booking._id?.slice(-8).toUpperCase()}</p>
                            </div>
                        </div>
                        <div className="no-print" style={{ display: 'flex', gap: '10px' }}>
                            {isConfirmed && (
                                <div style={{ padding: '8px 15px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)', borderRadius: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <FaShieldAlt /> VERIFIED BY AGENT
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="royal-glass-card no-print" style={{ marginBottom: '30px', padding: '3rem 2rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', position: 'relative', maxWidth: '900px', margin: '0 auto' }}>
                            <div style={{ position: 'absolute', top: '25px', left: '16.6%', right: '16.6%', height: '4px', background: 'var(--color-border)', zIndex: 0 }}>
                                <motion.div initial={{ width: 0 }} animate={{ width: booking.handoverStatus === 'completed' ? '100%' : isConfirmed ? '50%' : '0%' }} style={{ height: '100%', background: 'linear-gradient(90deg, var(--color-success), var(--color-primary))' }} />
                            </div>
                            {steps.map((step, i) => (
                                <div key={i} style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
                                    <div style={{
                                        width: '56px', height: '56px', borderRadius: '50%', margin: '0 auto 15px',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem',
                                        background: step.status === 'completed' ? 'var(--color-success)' : step.status === 'processing' ? 'var(--color-primary)' : step.status === 'failed' ? 'var(--color-error)' : 'var(--color-surface)',
                                        color: step.status === 'waiting' ? 'var(--color-text-muted)' : 'white',
                                        border: `4px solid ${step.status === 'waiting' ? 'var(--color-border)' : 'transparent'}`,
                                        boxShadow: step.status !== 'waiting' ? '0 0 20px rgba(var(--color-primary-rgb), 0.2)' : 'none'
                                    }}>{step.icon}</div>
                                    <h4 style={{ margin: '0 0 5px', fontSize: '1rem', fontWeight: 800 }}>{step.label}</h4>
                                    <p style={{ margin: 0, fontSize: '0.75rem', opacity: 0.6 }}>{step.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px' }}>
                        <div className="royal-glass-card" style={{ borderTop: `6px solid ${isConfirmed ? 'var(--color-success)' : isPending ? 'var(--color-warning)' : 'var(--color-error)'}` }}>
                            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                                <h3 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '10px' }}>Booking Summary</h3>
                                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>Official transaction record for property reservation.</p>
                            </div>

                            <div style={{ background: 'rgba(var(--color-primary-rgb), 0.03)', padding: '25px', borderRadius: '20px', border: '1px solid var(--color-border)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                                    <span style={{ opacity: 0.6, fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase' }}>Tenant Name</span>
                                    <span style={{ fontWeight: 800 }}>{booking.tenantId?.username}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                                    <span style={{ opacity: 0.6, fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase' }}>Financial Status</span>
                                    <span style={{ fontWeight: 800, color: 'var(--color-success)' }}>PAID FULL</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                                    <span style={{ opacity: 0.6, fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase' }}>Amount Transferred</span>
                                    <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>₹{booking.amount?.toLocaleString()}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ opacity: 0.6, fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase' }}>Target Move-in</span>
                                    <span style={{ fontWeight: 800 }}>{new Date(booking.startDate).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
                                </div>
                            </div>

                            <div className="no-print" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '30px' }}>
                                <button onClick={handlePrintInvoice} className="btn-primary" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-text-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                                    <FaPrint /> Get Invoice
                                </button>
                                <button onClick={openChat} className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                                    <FaHandshake /> Chat {userRole === 'agent' ? 'Tenant' : 'Agent'}
                                </button>
                            </div>

                            {userRole === 'agent' && isConfirmed && (
                                <div style={{ marginTop: '30px', padding: '20px', background: 'rgba(var(--color-primary-rgb), 0.05)', borderRadius: '15px', border: '1px dashed var(--color-primary)' }}>
                                    <h4 style={{ margin: '0 0 15px', fontSize: '0.9rem', fontWeight: 800 }}>MANAGE KEY HANDOVER</h4>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button
                                            disabled={updatingHandover || booking.handoverStatus === 'processing'}
                                            onClick={() => handleHandoverUpdate('processing')}
                                            className="btn-primary"
                                            style={{ flex: 1, fontSize: '0.75rem', background: booking.handoverStatus === 'processing' ? 'var(--color-primary)' : 'transparent', color: booking.handoverStatus === 'processing' ? 'white' : 'var(--color-primary)', border: '1px solid var(--color-primary)' }}
                                        >
                                            In Progress
                                        </button>
                                        <button
                                            disabled={updatingHandover || booking.handoverStatus === 'completed'}
                                            onClick={() => handleHandoverUpdate('completed')}
                                            className="btn-success"
                                            style={{ flex: 1, fontSize: '0.75rem', padding: '0.6rem' }}
                                        >
                                            Grant Access
                                        </button>
                                    </div>
                                    {booking.handoverStatus === 'completed' && <p style={{ margin: '10px 0 0', fontSize: '0.7rem', color: 'var(--color-success)', fontWeight: 700 }}>✓ Possession has been granted to tenant.</p>}
                                </div>
                            )}
                        </div>

                        <div className="royal-glass-card">
                            <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <FaBuilding style={{ color: 'var(--color-primary)' }} /> Asset Details
                            </h4>
                            {booking.propertyId?.images?.[0] && (
                                <div className="no-print" style={{ width: '100%', height: '200px', borderRadius: '20px', overflow: 'hidden', marginBottom: '20px' }}>
                                    <img src={booking.propertyId.images[0].startsWith('http') ? booking.propertyId.images[0] : `http://localhost:5000${booking.propertyId.images[0]}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Property" />
                                </div>
                            )}
                            <h3 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '10px', color: 'var(--color-primary)' }}>{booking.propertyId?.title}</h3>
                            <p style={{ opacity: 0.7, fontSize: '0.9rem', marginBottom: '25px' }}>{booking.propertyId?.location}, {booking.propertyId?.city}</p>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                <div style={{ padding: '15px', background: 'rgba(var(--color-primary-rgb), 0.03)', borderRadius: '15px', border: '1px solid var(--color-border)' }}>
                                    <span style={{ display: 'block', fontSize: '0.65rem', opacity: 0.5, fontWeight: 800, textTransform: 'uppercase' }}>Architecture</span>
                                    <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>{booking.propertyId?.bhk} BHK • {booking.propertyId?.size} FT²</span>
                                </div>
                                <div style={{ padding: '15px', background: 'rgba(var(--color-primary-rgb), 0.03)', borderRadius: '15px', border: '1px solid var(--color-border)' }}>
                                    <span style={{ display: 'block', fontSize: '0.65rem', opacity: 0.5, fontWeight: 800, textTransform: 'uppercase' }}>Manager</span>
                                    <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>{booking.agentId?.username || 'Verified Office'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <ChatWidget />
            <style>{`
                @media print {
                    .no-print { display: none !important; }
                    .main-content { padding: 0 !important; margin: 0 !important; }
                    .dashboard-container { background: white !important; }
                    .royal-glass-card { border: 1px solid #eee !important; box-shadow: none !important; background: white !important; }
                    .print-only { display: block !important; }
                    body { background: white !important; color: black !important; }
                    .top-navbar, .sidebar { display: none !important; }
                    @page { margin: 20mm; }
                }
                .print-only { display: none; }
            `}</style>
        </DashboardWrapper>
    );
};

export default BookingStatus;
