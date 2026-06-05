import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from 'react-hot-toast';
import DashboardWrapper from "../components/DashboardWrapper";
import ChatWidget from "../components/ChatWidget";
import { FaBuilding, FaList, FaExclamationTriangle, FaTools, FaHeadset, FaHistory } from "react-icons/fa";
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import RecommendedProperties from "../components/RecommendedProperties";

const TenantDashboard = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get('tab') || 'overview';

    const [bookings, setBookings] = useState([]);
    const [profile, setProfile] = useState({ username: "Guest", email: "N/A" });
    const [loading, setLoading] = useState(true);
    const [issues, setIssues] = useState([]);
    const [isReporting, setIsReporting] = useState(false);
    const [newIssue, setNewIssue] = useState({ title: "", category: "Maintenance Request", severity: "Low", details: "" });

    const activityData = [
        { day: 'Mon', active: 2 }, { day: 'Tue', active: 5 }, { day: 'Wed', active: 3 },
        { day: 'Thu', active: 8 }, { day: 'Fri', active: 6 }, { day: 'Sat', active: 10 }, { day: 'Sun', active: 4 },
    ];

    const COLORS = ['#10B981', '#F59E0B', '#6366F1', '#EF4444'];

    const getBookingDistribution = () => {
        const statusCount = {};
        bookings.forEach(b => {
            statusCount[b.status] = (statusCount[b.status] || 0) + 1;
        });
        return Object.keys(statusCount).map(status => ({
            name: status.toUpperCase(),
            value: statusCount[status]
        }));
    };

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const [bookRes, profRes, issueRes] = await Promise.all([
                fetch("http://localhost:5000/api/bookings", { headers: { "x-auth-token": token } }),
                fetch("http://localhost:5000/api/auth/me", { headers: { "x-auth-token": token } }),
                fetch("http://localhost:5000/api/complaints/me", { headers: { "x-auth-token": token } })
            ]);
            const bookData = await bookRes.json();
            const profData = await profRes.json();
            const issueData = await issueRes.json();
            setBookings(Array.isArray(bookData) ? bookData : []);
            setIssues(Array.isArray(issueData) ? issueData : []);
            if (profRes.ok) setProfile(profData);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const renderOverview = () => (
        <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
                <div className="glass-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h4 className="text-muted mb-1">Total Bookings</h4>
                            <p style={{ fontSize: '2rem', fontWeight: 800 }}>{bookings.length}</p>
                        </div>
                        <div style={{ background: 'var(--color-primary)', color: 'white', padding: '12px', borderRadius: '12px' }}><FaList /></div>
                    </div>
                </div>
                <div className="glass-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h4 className="text-muted mb-1">Active Stays</h4>
                            <p style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-accent)' }}>
                                {bookings.filter(b => b.status === 'confirmed').length}
                            </p>
                        </div>
                        <div style={{ background: 'var(--color-accent)', color: 'white', padding: '12px', borderRadius: '12px' }}><FaBuilding /></div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '2rem' }}>
                <div className="glass-card" style={{ padding: '2rem' }}>
                    <h3 className="mb-4" style={{ fontSize: '1.25rem', fontWeight: 700 }}>Activity Trends</h3>
                    <div style={{ height: '280px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={activityData}>
                                <defs>
                                    <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} />
                                <Tooltip contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '12px' }} />
                                <Area type="monotone" dataKey="active" stroke="var(--color-primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorActive)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: '2rem' }}>
                    <h3 className="mb-4" style={{ fontSize: '1.25rem', fontWeight: 700 }}>Booking Status</h3>
                    <div style={{ height: '280px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={getBookingDistribution()}
                                    innerRadius={70}
                                    outerRadius={90}
                                    paddingAngle={8}
                                    dataKey="value"
                                    animationBegin={0}
                                    animationDuration={1500}
                                >
                                    {getBookingDistribution().map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '12px' }} />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <RecommendedProperties />
        </div>
    );

    const renderBookings = () => (
        <div className="tenant-table-card">
            <h3>My Booking History</h3>
            <div className="table-responsive">
                <table>
                    <thead>
                        <tr><th>Property</th><th>Date</th><th>Status</th><th>Rent</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                        {bookings.map(b => (
                            <tr key={b._id}>
                                <td style={{ fontWeight: 600 }}>
                                    <span
                                        onClick={() => navigate(`/booking-status/${b._id}`)}
                                        style={{ color: 'var(--color-primary)', cursor: 'pointer', textDecoration: 'underline' }}
                                    >
                                        {b.propertyId?.title || 'Property'}
                                    </span>
                                </td>
                                <td>{new Date(b.startDate).toLocaleDateString()}</td>
                                <td><span className={`badge ${b.status === 'confirmed' ? 'badge-success' : 'badge-warning'}`}>{b.status.toUpperCase()}</span></td>
                                <td>₹{b.amount?.toLocaleString() || b.propertyId?.price?.toLocaleString()}</td>
                                <td>
                                    <button
                                        onClick={() => navigate(`/booking-status/${b._id}`)}
                                        className="btn-primary"
                                        style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}
                                    >
                                        View Status
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderIssues = () => (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
            <div className="glass-card" style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '1.5rem' }}>
                    <div style={{ background: 'rgba(var(--color-primary-rgb), 0.1)', color: 'var(--color-primary)', padding: '10px', borderRadius: '10px' }}>
                        <FaExclamationTriangle />
                    </div>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Report New Issue</h3>
                </div>

                <form onSubmit={handleReportIssue} style={{ display: 'grid', gap: '1.2rem' }}>
                    <div>
                        <label style={labelStyle}>Issue Title</label>
                        <input
                            style={inputStyle}
                            placeholder="Brief summary (e.g. Leaking Tap)"
                            required
                            value={newIssue.title}
                            onChange={e => setNewIssue({ ...newIssue, title: e.target.value })}
                        />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Category</label>
                            <select
                                style={inputStyle}
                                value={newIssue.category}
                                onChange={e => setNewIssue({ ...newIssue, category: e.target.value })}
                            >
                                <option>Maintenance Request</option>
                                <option>Service Query</option>
                            </select>
                        </div>
                        <div>
                            <label style={labelStyle}>Severity</label>
                            <select
                                style={inputStyle}
                                value={newIssue.severity}
                                onChange={e => setNewIssue({ ...newIssue, severity: e.target.value })}
                            >
                                <option>Low</option>
                                <option>Medium</option>
                                <option>High</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label style={labelStyle}>Description Details</label>
                        <textarea
                            style={{ ...inputStyle, minHeight: '100px', resize: 'vertical' }}
                            placeholder="Describe the issue in detail..."
                            required
                            value={newIssue.details}
                            onChange={e => setNewIssue({ ...newIssue, details: e.target.value })}
                        />
                    </div>
                    <button type="submit" className="btn-primary" disabled={isReporting} style={{ width: '100%', padding: '1rem' }}>
                        {isReporting ? 'Submitting...' : 'Submit Report'}
                    </button>
                </form>
            </div>

            <div className="glass-card" style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '1.5rem' }}>
                    <div style={{ background: 'rgba(var(--color-accent-rgb), 0.1)', color: 'var(--color-accent)', padding: '10px', borderRadius: '10px' }}>
                        <FaHistory />
                    </div>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Issue History</h3>
                </div>

                <div style={{ display: 'grid', gap: '1rem', maxHeight: '500px', overflowY: 'auto' }}>
                    {issues.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem', opacity: 0.5 }}>
                            <FaTools fontSize="2rem" />
                            <p style={{ marginTop: '1rem' }}>No issues reported yet.</p>
                        </div>
                    ) : issues.map(issue => (
                        <div key={issue._id} style={issueCardStyle}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{issue.title}</span>
                                <span className={`badge ${issue.status === 'resolved' ? 'badge-success' : 'badge-warning'}`} style={{ fontSize: '0.65rem' }}>
                                    {issue.status?.toUpperCase() || 'OPEN'}
                                </span>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    {issue.category === 'Maintenance Request' ? <FaTools size={10} /> : <FaHeadset size={10} />}
                                    {issue.category}
                                </span>
                                <span>•</span>
                                <span style={{ color: issue.severity === 'High' ? 'var(--color-error)' : 'inherit', fontWeight: 600 }}>
                                    {issue.severity} Severity
                                </span>
                            </div>
                            <p style={{ fontSize: '0.8rem', margin: 0, opacity: 0.8, lineHeight: 1.4 }}>{issue.details}</p>
                            <div style={{ fontSize: '0.65rem', marginTop: '0.8rem', opacity: 0.5 }}>
                                Reported on {new Date(issue.createdAt).toLocaleDateString()}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    const handleReportIssue = async (e) => {
        e.preventDefault();
        setIsReporting(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch("http://localhost:5000/api/complaints", {
                method: "POST",
                headers: { "Content-Type": "application/json", "x-auth-token": token },
                body: JSON.stringify(newIssue)
            });
            if (res.ok) {
                toast.success("Issue reported successfully!");
                setNewIssue({ title: "", category: "Maintenance Request", severity: "Low", details: "" });
                fetchData();
            } else {
                toast.error("Failed to submit report.");
            }
        } catch (err) { console.error(err); toast.error("Server error."); }
        finally { setIsReporting(false); }
    };

    const renderProfile = () => (
        <div className="glass-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                <div style={{ width: '100px', height: '100px', background: 'var(--color-primary)', borderRadius: '50%', margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', color: 'white', fontWeight: 800 }}>
                    {profile.username?.[0]?.toUpperCase() || 'U'}
                </div>
                <h2>{profile.username}</h2>
                <p className="text-muted">{profile.email}</p>
            </div>

            <div style={{ display: 'grid', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1.25rem', background: 'rgba(0,0,0,0.02)', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
                    <span>User Role</span>
                    <span className="badge badge-success" style={{ background: 'var(--color-primary)', color: 'white' }}>Tenant</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1.25rem', background: 'rgba(0,0,0,0.02)', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
                    <span>Account Status</span>
                    <span className="badge badge-success">Verified</span>
                </div>
            </div>
        </div>
    );

    if (loading) return <div className="loading-state">Initializing Portal...</div>;

    return (
        <DashboardWrapper role="tenant">
            <div className="dashboard-page-header">
                <h2>Welcome back, <span>{profile.username}</span></h2>
                <p>Overview of your rental activity and recommendations.</p>
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                >
                    {activeTab === 'overview' && renderOverview()}
                    {activeTab === 'bookings' && renderBookings()}
                    {activeTab === 'issues' && renderIssues()}
                    {activeTab === 'profile' && renderProfile()}
                </motion.div>
            </AnimatePresence>

            <ChatWidget />
        </DashboardWrapper>
    );
};


const labelStyle = { display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--color-text-muted)' };
const inputStyle = { width: '100%', padding: '0.8rem 1rem', borderRadius: '10px', background: 'var(--color-bg)', border: '1px solid var(--color-border)', outline: 'none', fontSize: '0.9rem', color: 'var(--color-text-main)' };
const issueCardStyle = { padding: '1.2rem', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--color-border)', position: 'relative' };

export default TenantDashboard;
