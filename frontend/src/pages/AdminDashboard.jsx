import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import { FaUsers, FaBuilding, FaMagic, FaChartLine } from "react-icons/fa";
import {
    AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend, BarChart, Bar,
    Radar, RadarChart, PolarGrid, PolarAngleAxis,
    ComposedChart, Line
} from 'recharts';
import DashboardWrapper from "../components/DashboardWrapper";
import ChatWidget from "../components/ChatWidget";
import { useTheme } from "../context/ThemeContext";

const AdminDashboard = () => {
    const { theme } = useTheme();
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get('tab') || 'overview';

    const [stats, setStats] = useState({ users: 0, properties: 0, bookings: 0, revenue: 0 });
    const [users, setUsers] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [pendingProperties, setPendingProperties] = useState([]);
    const [complaints, setComplaints] = useState([]);
    const [aiWeights, setAiWeights] = useState({ location: 50, budget: 50, type: 50, amenities: 50, popularity: 50 });
    const [loading, setLoading] = useState(true);
    const [selectedItem, setSelectedItem] = useState(null);

    const chartData = [
        { name: 'Jan', revenue: 4000, users: 240 },
        { name: 'Feb', revenue: 3000, users: 139 },
        { name: 'Mar', revenue: 2000, users: 980 },
        { name: 'Apr', revenue: 2780, users: 390 },
        { name: 'May', revenue: 1890, users: 480 },
        { name: 'Jun', revenue: 2390, users: 380 },
        { name: 'Jul', revenue: 3490, users: 430 },
    ];

    const getUserDistribution = () => {
        const roles = {};
        users.forEach(u => roles[u.role] = (roles[u.role] || 0) + 1);
        return Object.keys(roles).map(role => ({ name: role.toUpperCase(), value: roles[role] }));
    };

    const getBookingTrends = () => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const data = months.map(m => ({ name: m, revenue: 0, bookings: 0 }));

        // Fill some mock variations for visual appeal if real data is low
        const mockRevenue = [4000, 3000, 5000, 2780, 1890, 2390, 3490];
        const mockBookings = [40, 30, 60, 45, 30, 35, 50];

        return data.slice(0, 7).map((d, i) => ({
            ...d,
            revenue: mockRevenue[i] || 0,
            bookings: mockBookings[i] || 0
        }));
    };

    const getRegionalIntensity = () => {
        return [
            { subject: 'Mumbai', A: 120, fullMark: 150 },
            { subject: 'Delhi', A: 98, fullMark: 150 },
            { subject: 'Bangalore', A: 86, fullMark: 150 },
            { subject: 'Pune', A: 99, fullMark: 150 },
            { subject: 'Hyderabad', A: 85, fullMark: 150 },
            { subject: 'Chennai', A: 65, fullMark: 150 },
        ];
    };

    const getAssetPortfolio = () => {
        return [
            { name: '1 BHK', value: 45, fill: '#8B5CF6' },
            { name: '2 BHK', value: 35, fill: '#10B981' },
            { name: '3 BHK', value: 15, fill: '#F59E0B' },
            { name: '4+ BHK', value: 5, fill: '#EF4444' },
        ];
    };

    // getComplaintMetrics was unused after last dashboard refinement

    const COLORS = theme === 'light'
        ? ['#1E293B', '#8B5CF6', '#10B981', '#F59E0B']
        : ['#38BDF8', '#8B5CF6', '#10B981', '#F59E0B'];

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const headers = { "x-auth-token": token };

            const fetchSafe = async (url) => {
                try {
                    const res = await fetch(url, { headers });
                    if (!res.ok) return null;
                    return await res.json();
                } catch (e) { return null; }
            };

            const [sData, uData, bData, pData, cData, aiData] = await Promise.all([
                fetchSafe("http://localhost:5000/api/admin/stats"),
                fetchSafe("http://localhost:5000/api/admin/users"),
                fetchSafe("http://localhost:5000/api/bookings"),
                fetchSafe("http://localhost:5000/api/properties/admin/pending"),
                fetchSafe("http://localhost:5000/api/complaints"),
                fetchSafe("http://localhost:5000/api/recommendations/insights")
            ]);

            setStats(sData || { users: 0, properties: 0, bookings: 0, revenue: 0 });
            setUsers(Array.isArray(uData) ? uData : []);
            setBookings(Array.isArray(bData) ? bData : []);
            setPendingProperties(Array.isArray(pData) ? pData : []);
            setComplaints(Array.isArray(cData) ? cData : []);
            if (aiData?.weights) setAiWeights(aiData.weights);
        } catch (e) {
            console.error(e);
            toast.error("Failed to fetch dashboard data");
        } finally {
            setLoading(false);
        }
    };

    const toggleBlockUser = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/admin/users/${id}/block`, {
                method: 'PUT',
                headers: { "x-auth-token": token }
            });
            const updatedUser = await res.json();
            setUsers(users.map(u => u._id === id ? { ...u, status: updatedUser.status } : u));
            toast.success(`User ${updatedUser.status === 'blocked' ? 'Blocked' : 'Unblocked'}`);
        } catch (e) { console.error(e); }
    };

    const handleAgentApproval = async (id, status) => {
        try {
            const token = localStorage.getItem('token');
            await fetch(`http://localhost:5000/api/admin/agents/${id}/approve`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', "x-auth-token": token },
                body: JSON.stringify({ status })
            });
            setUsers(users.map(u => u._id === id ? { ...u, agentStatus: status } : u));
            toast.success(`Agent ${status}`);
        } catch (e) { console.error(e); }
    };

    const handlePropertyApproval = async (id, status) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/properties/${id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', "x-auth-token": token },
                body: JSON.stringify({ status })
            });
            if (res.ok) {
                setPendingProperties(pendingProperties.filter(p => p._id !== id));
                toast.success(`Property ${status === 'LIVE' ? 'Approved' : 'Rejected'}`);
            }
        } catch (e) { console.error(e); }
    };

    const resolveComplaint = async (id) => {
        try {
            const token = localStorage.getItem('token');
            await fetch(`http://localhost:5000/api/complaints/${id}/resolve`, {
                method: 'PUT',
                headers: { "x-auth-token": token }
            });
            setComplaints(complaints.map(c => c._id === id ? { ...c, status: 'resolved' } : c));
            toast.success("Complaint Resolved");
        } catch (e) { console.error(e); }
    };

    const handleUpdateWeights = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch("http://localhost:5000/api/recommendations/weights", {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    "x-auth-token": token
                },
                body: JSON.stringify(aiWeights)
            });
            if (res.ok) {
                toast.success("AI Recommendation Weights Updated!");
            }
        } catch (e) {
            console.error(e);
            toast.error("Failed to update weights");
        }
    };

    const renderOverview = () => (
        <div className="animate-fade-up">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                <div className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ background: 'var(--color-accent)', color: 'white', padding: '12px', borderRadius: '12px' }}><FaUsers /></div>
                    <div><p style={{ margin: 0, opacity: 0.7, fontSize: '0.8rem', fontWeight: 600 }}>Total Users</p><h3 style={{ margin: 0 }}>{stats.users}</h3></div>
                </div>
                <div className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ background: 'var(--color-primary)', color: 'white', padding: '12px', borderRadius: '12px' }}><FaBuilding /></div>
                    <div><p style={{ margin: 0, opacity: 0.7, fontSize: '0.8rem', fontWeight: 600 }}>Total Assets</p><h3 style={{ margin: 0 }}>{stats.properties}</h3></div>
                </div>
                <div className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ background: 'var(--color-warning)', color: 'white', padding: '12px', borderRadius: '12px' }}><FaMagic /></div>
                    <div><p style={{ margin: 0, opacity: 0.7, fontSize: '0.8rem', fontWeight: 600 }}>Pending Review</p><h3 style={{ margin: 0 }}>{pendingProperties.length}</h3></div>
                </div>
                <div className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px', background: 'var(--color-primary)', color: 'white', border: 'none' }}>
                    <div style={{ background: 'rgba(255,255,255,0.2)', color: 'white', padding: '12px', borderRadius: '12px' }}><FaChartLine /></div>
                    <div><p style={{ margin: 0, opacity: 0.8, fontSize: '0.8rem', color: 'white' }}>Yield</p><h3 style={{ margin: 0, color: 'white' }}>₹{(stats.revenue / 1000).toFixed(0)}K</h3></div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
                {/* Chart 1: Revenue Momentum */}
                <div className="glass-card" style={{ height: '400px', padding: '2.5rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', fontWeight: 800 }}>Financial Momentum</h3>
                    <ResponsiveContainer width="100%" height="90%">
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="var(--color-warning)" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="var(--color-warning)" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="name" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis hide />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'var(--color-surface)',
                                    borderRadius: '16px',
                                    border: '1px solid var(--color-border)',
                                    boxShadow: 'var(--glass-shadow)',
                                    color: 'var(--color-text-main)'
                                }}
                            />
                            <Area type="monotone" dataKey="revenue" stroke="var(--color-warning)" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Chart 2: Growth Pulse (Composed) */}
                <div className="glass-card" style={{ height: '400px', padding: '2.5rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', fontWeight: 800 }}>Growth Pulse</h3>
                    <ResponsiveContainer width="100%" height="90%">
                        <ComposedChart data={getBookingTrends()}>
                            <XAxis dataKey="name" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '16px', border: '1px solid var(--color-border)' }}
                            />
                            <Legend />
                            <Bar dataKey="revenue" fill="rgba(var(--color-primary-rgb), 0.6)" radius={[6, 6, 0, 0]} />
                            <Area type="monotone" dataKey="bookings" fill="rgba(var(--color-accent-rgb), 0.2)" stroke="var(--color-accent)" strokeWidth={3} />
                            <Line type="monotone" dataKey="bookings" stroke="var(--color-accent)" strokeWidth={3} dot={{ r: 4, fill: 'var(--color-accent)' }} />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
                {/* Chart 3: Regional Intensity (Radar) */}
                <div className="glass-card" style={{ height: '450px', padding: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: 800 }}>Regional Intensity</h3>
                    <ResponsiveContainer width="100%" height="85%">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={getRegionalIntensity()}>
                            <PolarGrid stroke="var(--color-border)" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} />
                            <Radar
                                name="Market Depth"
                                dataKey="A"
                                stroke="var(--color-accent)"
                                fill="var(--color-accent)"
                                fillOpacity={0.5}
                            />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '12px', border: '1px solid var(--color-border)' }}
                            />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>

                {/* Chart 4: Asset Portfolio (Bar) */}
                <div className="glass-card" style={{ height: '450px', padding: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: 800 }}>Asset Portfolio</h3>
                    <ResponsiveContainer width="100%" height="85%">
                        <BarChart data={getAssetPortfolio()}>
                            <XAxis dataKey="name" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip
                                cursor={{ fill: 'rgba(var(--color-primary-rgb), 0.05)' }}
                                contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '12px', border: '1px solid var(--color-border)' }}
                            />
                            <Bar dataKey="value" radius={[10, 10, 0, 0]} barSize={40}>
                                {getAssetPortfolio().map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Chart 5: System Health (Pie) */}
                <div className="glass-card" style={{ height: '450px', padding: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: 800 }}>Platform Distribution</h3>
                    <ResponsiveContainer width="100%" height="85%">
                        <PieChart>
                            <Pie
                                data={getUserDistribution()}
                                innerRadius={70}
                                outerRadius={90}
                                paddingAngle={5}
                                dataKey="value"
                                stroke="none"
                            >
                                {getUserDistribution().map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '12px', border: '1px solid var(--color-border)' }}
                            />
                            <Legend verticalAlign="bottom" height={36} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );

    const renderUsers = () => (
        <div className="tenant-table-card animate-fade-up">
            <h3>User Base Management</h3>
            <div className="table-responsive">
                <table>
                    <thead>
                        <tr><th>Username</th><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u._id}>
                                <td style={{ fontWeight: 600 }}>{u.username}</td>
                                <td style={{ fontSize: '0.9rem' }}>{u.email}</td>
                                <td style={{ textTransform: 'capitalize', fontSize: '0.9rem' }}>{u.role}</td>
                                <td><span className={`badge ${u.status === 'blocked' ? 'badge-danger' : 'badge-success'}`}>{u.status || 'active'}</span></td>
                                <td>
                                    {u.role !== 'admin' && (
                                        <button onClick={() => toggleBlockUser(u._id)} className={u.status === 'blocked' ? 'btn-success' : 'btn-danger'} style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                                            {u.status === 'blocked' ? 'Unblock' : 'Block'}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderAgents = () => {
        const pendingAgents = users.filter(u => u.role === 'agent' && u.agentStatus === 'PENDING');
        return (
            <div className="tenant-table-card animate-fade-up">
                <h3>Agent Verifications</h3>
                {pendingAgents.length === 0 ? <p className="text-muted">Current agent network is fully verified.</p> : (
                    <div className="table-responsive">
                        <table>
                            <thead>
                                <tr><th>Agent</th><th>Email</th><th>Agency</th><th>Action</th></tr>
                            </thead>
                            <tbody>
                                {pendingAgents.map(u => (
                                    <tr key={u._id}>
                                        <td style={{ fontWeight: 600 }}>{u.username}</td>
                                        <td>{u.email}</td>
                                        <td>{u.agencyName || 'Independent'}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button onClick={() => setSelectedItem({ type: 'agent', data: u })} className="btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>View</button>
                                                <button onClick={() => handleAgentApproval(u._id, 'ACTIVE')} className="btn-success" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Approve</button>
                                                <button onClick={() => handleAgentApproval(u._id, 'REJECTED')} className="btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Reject</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        );
    };

    const renderApprovals = () => (
        <div className="tenant-table-card animate-fade-up">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3>Property Review Pipeline</h3>
                <span className="badge badge-warning" style={{ fontSize: '0.8rem' }}>{pendingProperties.length} Pending</span>
            </div>
            {pendingProperties.length === 0 ? <p className="text-muted">All submissions have been processed.</p> : (
                <div className="table-responsive">
                    <table>
                        <thead>
                            <tr><th>Property</th><th>Owner</th><th>Price</th><th>Action</th></tr>
                        </thead>
                        <tbody>
                            {pendingProperties.map(p => (
                                <tr key={p._id}>
                                    <td style={{ fontWeight: 700 }}>{p.title}</td>
                                    <td>{p.owner?.username}</td>
                                    <td>₹{p.price.toLocaleString()}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button onClick={() => setSelectedItem({ type: 'property', data: p })} className="btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>View Details</button>
                                            <button onClick={() => handlePropertyApproval(p._id, 'LIVE')} className="btn-success" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Approve</button>
                                            <button onClick={() => handlePropertyApproval(p._id, 'CHANGES_REQUIRED')} className="btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Reject</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );

    const renderComplaints = () => (
        <div className="tenant-table-card animate-fade-up">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3>System Integrity / Complaints</h3>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <span className="badge badge-warning">{complaints.filter(c => c.status === 'open').length} Open</span>
                    <span className="badge badge-success">{complaints.filter(c => c.status === 'resolved').length} Resolved</span>
                </div>
            </div>

            {complaints.length === 0 ? <p className="text-muted">No active grievances in the system.</p> : (
                <div className="table-responsive">
                    <table>
                        <thead>
                            <tr>
                                <th>Reported By</th>
                                <th>Category</th>
                                <th>Issue / Severity</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {complaints.map(c => (
                                <tr key={c._id}>
                                    <td style={{ fontWeight: 600 }}>
                                        {c.userId?.username || 'Unknown'}
                                        <div style={{ fontSize: '0.7rem', opacity: 0.6 }}>{c.userId?.email}</div>
                                    </td>
                                    <td>
                                        <span style={{
                                            background: c.category === 'Maintenance Request' ? 'rgba(99, 102, 241, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                                            color: c.category === 'Maintenance Request' ? '#6366F1' : '#10B981',
                                            padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600
                                        }}>
                                            {c.category || 'General'}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{c.title || 'No Title'}</div>
                                        <div style={{ fontSize: '0.8rem', opacity: 0.7, maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={c.details}>
                                            {c.details}
                                        </div>
                                        <span style={{
                                            fontSize: '0.65rem', fontWeight: 800,
                                            color: c.severity === 'High' ? '#EF4444' : (c.severity === 'Medium' ? '#F59E0B' : '#64748B'),
                                            textTransform: 'uppercase', marginTop: '4px', display: 'inline-block'
                                        }}>
                                            • {c.severity || 'Low'} Priority
                                        </span>
                                    </td>
                                    <td><span className={`badge ${c.status === 'resolved' ? 'badge-success' : 'badge-warning'}`}>{c.status?.toUpperCase() || 'OPEN'}</span></td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button onClick={() => setSelectedItem({ type: 'complaint', data: c })} className="btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>View</button>
                                            {c.status === 'open' && (
                                                <button onClick={() => resolveComplaint(c._id)} className="btn-success" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Resolve</button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );

    const renderAI = () => (
        <div className="animate-fade-up">
            <div className="glass-card" style={{ padding: '2.5rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <FaMagic style={{ color: 'var(--color-primary)' }} /> Recommendation Engine Weights
                    </h3>
                    <button onClick={handleUpdateWeights} className="btn-primary" style={{ padding: '0.6rem 1.5rem' }}>Save Changes</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
                    {Object.entries(aiWeights).map(([key, val]) => {
                        const isPercentage = !key.toLowerCase().includes('budget');
                        return (
                            <div key={key} className="glass-card" style={{ padding: '1.5rem', background: 'rgba(var(--color-primary-rgb), 0.03)' }}>
                                <label style={{ display: 'block', textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 800, opacity: 0.6, marginBottom: '15px' }}>{key}</label>
                                <input
                                    type="range"
                                    min={isPercentage ? "0" : "0"}
                                    max={isPercentage ? "1" : "100000"}
                                    step={isPercentage ? "0.05" : "500"}
                                    value={val}
                                    onChange={(e) => setAiWeights({ ...aiWeights, [key]: parseFloat(e.target.value) })}
                                    style={{ width: '100%', marginBottom: '15px', accentColor: 'var(--color-primary)' }}
                                />
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                                        {isPercentage ? `${(val * 100).toFixed(0)}%` : `₹${val.toLocaleString()}`}
                                    </p>
                                    <span style={{ fontSize: '0.7rem', opacity: 0.5 }}>{isPercentage ? 'Relevance' : 'Limit'}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );

    if (loading) return (
        <DashboardWrapper role="admin">
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                <div className="loader" style={{ width: '40px', height: '40px', border: '4px solid rgba(var(--color-primary-rgb), 0.1)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 1.1s linear infinite' }}></div>
            </div>
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </DashboardWrapper>
    );

    return (
        <DashboardWrapper role="admin">
            <div className="dashboard-page-header">
                <h2>Admin <span>Governance</span></h2>
                <p>Platform intelligence and operational control.</p>
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.3 }}
                >
                    {activeTab === 'overview' && renderOverview()}
                    {activeTab === 'users' && renderUsers()}
                    {activeTab === 'agents' && renderAgents()}
                    {activeTab === 'approvals' && renderApprovals()}
                    {activeTab === 'complaints' && renderComplaints()}
                    {activeTab === 'ai' && renderAI()}
                    {activeTab === 'bookings' && (
                        <div className="tenant-table-card">
                            <h3>Global Transaction Log</h3>
                            <div className="table-responsive">
                                <table>
                                    <thead><tr><th>Tenant</th><th>Property</th><th>Date</th><th>Status</th></tr></thead>
                                    <tbody>
                                        {bookings.map(b => (
                                            <tr key={b._id}>
                                                <td style={{ fontWeight: 600 }}>{b.tenantId?.username}</td>
                                                <td>{b.propertyId?.title}</td>
                                                <td>{new Date(b.startDate).toLocaleDateString()}</td>
                                                <td><span className={`badge ${b.status === 'confirmed' ? 'badge-success' : 'badge-warning'}`}>{b.status}</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>

            <ChatWidget />

            <AnimatePresence>
                {selectedItem && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedItem(null)}
                        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={e => e.stopPropagation()}
                            className="glass-card"
                            style={{ maxWidth: '800px', width: '100%', padding: '3rem', maxHeight: '90vh', overflowY: 'auto' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                <h2 style={{ margin: 0, color: 'var(--color-primary)' }}>{selectedItem.type === 'agent' ? 'Agent Profile' : 'Property Master Record'}</h2>
                                <button onClick={() => setSelectedItem(null)} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', fontSize: '2rem', cursor: 'pointer' }}>&times;</button>
                            </div>

                            {selectedItem.type === 'property' ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                                    {/* ... property view ... */}
                                    {selectedItem.data.images && selectedItem.data.images.length > 0 && (
                                        <div style={{ display: 'flex', gap: '15px', overflowX: 'auto', paddingBottom: '10px' }}>
                                            {selectedItem.data.images.map((img, i) => (
                                                <img
                                                    key={i}
                                                    src={img.startsWith('http') ? img : `http://localhost:5000${img.startsWith('/') ? '' : '/'}${img}`}
                                                    alt="Property"
                                                    onError={(e) => { e.target.src = '/images/rent1.jpg'; e.target.onerror = null; }}
                                                    style={{ height: '180px', width: 'auto', minWidth: '240px', borderRadius: '12px', objectFit: 'cover', border: '2px solid var(--color-border)' }}
                                                />
                                            ))}
                                        </div>
                                    )}
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '25px' }}>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', fontWeight: 800, marginBottom: '5px' }}>Property Title</label>
                                            <p style={{ margin: 0, fontWeight: 700, fontSize: '1.2rem' }}>{selectedItem.data.title}</p>
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', fontWeight: 800, marginBottom: '5px' }}>Market Price</label>
                                            <p style={{ margin: 0, fontWeight: 900, fontSize: '1.4rem', color: 'var(--color-primary)' }}>₹{selectedItem.data.price?.toLocaleString()}</p>
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', fontWeight: 800, marginBottom: '5px' }}>Location / City</label>
                                            <p style={{ margin: 0, fontWeight: 600 }}>{selectedItem.data.location || selectedItem.data.city || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', fontWeight: 800, marginBottom: '5px' }}>Assignment Status</label>
                                            <span className={`badge ${selectedItem.data.agentStatus === 'ACCEPTED' ? 'badge-success' : 'badge-warning'}`}>{selectedItem.data.agentStatus || 'PENDING'}</span>
                                        </div>
                                    </div>

                                    <div style={{ gridColumn: '1 / -1', background: 'rgba(var(--color-primary-rgb), 0.03)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--color-border)' }}>
                                        <label style={{ display: 'block', fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', fontWeight: 800, marginBottom: '10px' }}>Operational Insights</label>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px' }}>
                                            <p style={{ fontSize: '0.9rem' }}><strong>BHK:</strong> {selectedItem.data.bhk}</p>
                                            <p style={{ fontSize: '0.9rem' }}><strong>Type:</strong> {selectedItem.data.type}</p>
                                            <p style={{ fontSize: '0.9rem' }}><strong>Furnishing:</strong> {selectedItem.data.furnishing}</p>
                                            <p style={{ fontSize: '0.9rem' }}><strong>Agent:</strong> {selectedItem.data.agent?.username || 'Unassigned'}</p>
                                        </div>
                                    </div>

                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', fontWeight: 800, marginBottom: '8px' }}>Property Narrative</label>
                                        <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: '1.6', opacity: 0.9 }}>{selectedItem.data.description}</p>
                                    </div>

                                    {selectedItem.data.amenities && selectedItem.data.amenities.length > 0 && (
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', fontWeight: 800, marginBottom: '10px' }}>Amenities & Features</label>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                                                {selectedItem.data.amenities.map((a, i) => (
                                                    <span key={i} style={{ background: 'rgba(var(--color-primary-rgb), 0.1)', color: 'var(--color-primary)', padding: '6px 14px', borderRadius: '30px', fontSize: '0.8rem', fontWeight: 600, border: '1px solid rgba(var(--color-primary-rgb), 0.2)' }}>{a}</span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : selectedItem.type === 'complaint' ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '25px' }}>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', fontWeight: 800, marginBottom: '5px' }}>Reported By</label>
                                            <p style={{ margin: 0, fontWeight: 700, fontSize: '1.2rem' }}>{selectedItem.data.userId?.username}</p>
                                            <p style={{ margin: 0, opacity: 0.6, fontSize: '0.9rem' }}>{selectedItem.data.userId?.email}</p>
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', fontWeight: 800, marginBottom: '5px' }}>Category</label>
                                            <p style={{ margin: 0, fontWeight: 700 }}>{selectedItem.data.category}</p>
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', fontWeight: 800, marginBottom: '5px' }}>Severity</label>
                                            <p style={{
                                                margin: 0, fontWeight: 900, fontSize: '1.2rem',
                                                color: selectedItem.data.severity === 'High' ? 'var(--color-error)' : (selectedItem.data.severity === 'Medium' ? '#F59E0B' : 'inherit')
                                            }}>
                                                {selectedItem.data.severity}
                                            </p>
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', fontWeight: 800, marginBottom: '5px' }}>Current Status</label>
                                            <span className={`badge ${selectedItem.data.status === 'resolved' ? 'badge-success' : 'badge-warning'}`}>{selectedItem.data.status?.toUpperCase()}</span>
                                        </div>
                                    </div>

                                    <div style={{ background: 'rgba(var(--color-primary-rgb), 0.03)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--color-border)' }}>
                                        <label style={{ display: 'block', fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', fontWeight: 800, marginBottom: '10px' }}>Issue Title</label>
                                        <p style={{ margin: 0, fontWeight: 700, fontSize: '1.1rem' }}>{selectedItem.data.title}</p>
                                    </div>

                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', fontWeight: 800, marginBottom: '8px' }}>Detailed Description</label>
                                        <p style={{ margin: 0, fontSize: '1rem', lineHeight: '1.6', opacity: 0.9 }}>{selectedItem.data.details}</p>
                                    </div>

                                    <div style={{ fontSize: '0.8rem', opacity: 0.5 }}>
                                        Incident ID: {selectedItem.data._id} • Reported on {new Date(selectedItem.data.createdAt).toLocaleString()}
                                    </div>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                    <div style={{ background: 'rgba(0,0,0,0.2)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--color-border)' }}>
                                        <h4 style={{ marginTop: 0 }}>System Object Metadata</h4>
                                        <pre style={{ margin: 0, fontSize: '0.85rem', overflowX: 'auto', color: 'var(--color-text-main)' }}>
                                            {JSON.stringify(selectedItem.data, null, 2)}
                                        </pre>
                                    </div>
                                </div>
                            )}

                            <div style={{ display: 'flex', gap: '15px', marginTop: '3rem' }}>
                                <button onClick={() => setSelectedItem(null)} className="btn-primary" style={{ flex: 1, padding: '1rem' }}>Dismiss Portal</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </DashboardWrapper>
    );
};

export default AdminDashboard;
