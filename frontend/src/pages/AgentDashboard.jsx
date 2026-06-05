import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaMagic } from "react-icons/fa";
import { toast } from "react-hot-toast";
import ChatWidget from "../components/ChatWidget";
import DashboardWrapper from "../components/DashboardWrapper";
import "../styles/Dashboard.css";
import {
  Tooltip, ResponsiveContainer, Cell, PieChart, Pie, AreaChart, Area, XAxis, YAxis, BarChart, Bar, Legend,
  Radar, RadarChart, PolarGrid, PolarAngleAxis,
  ComposedChart, Line
} from 'recharts';
import { useTheme } from "../context/ThemeContext";

const AgentDashboard = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';

  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [insights, setInsights] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { "x-auth-token": token };
      const [propRes, bookRes, insightRes] = await Promise.all([
        fetch('http://localhost:5000/api/properties/my-properties', { headers }),
        fetch("http://localhost:5000/api/bookings", { headers }),
        fetch("http://localhost:5000/api/recommendations/insights", { headers })
      ]);
      const [propData, bookData, insightData] = await Promise.all([
        propRes.json(),
        bookRes.json(),
        insightRes.json()
      ]);
      setProperties(Array.isArray(propData) ? propData : []);
      setBookings(Array.isArray(bookData) ? bookData : []);
      setInsights(insightData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAgentStatus = async (id, status) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/properties/${id}/agent-status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setProperties(properties.map(p => p._id === id ? { ...p, agentStatus: status } : p));
        toast.success(`Succesfully ${status === 'ACCEPTED' ? 'Accepted' : 'Rejected'} assignment!`);
      } else {
        const err = await res.json();
        toast.error(err.msg || "Status update failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Connection error");
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/properties/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setProperties(properties.map(p => p._id === id ? { ...p, status } : p));
        toast.success(`Property submitted for review! It's now ${status}`);
      } else {
        const err = await res.json();
        toast.error(err.msg || "Update failed");
      }
    } catch (e) {
      console.error(e);
      toast.error("Submission failed");
    }
  };

  const handleBookingStatus = async (id, status) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/bookings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setBookings(bookings.map(b => b._id === id ? { ...b, status } : b));
        toast.success(`Booking ${status}`);
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteProperty = async (id) => {
    if (!window.confirm("Are you sure you want to delete this property?")) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/properties/${id}`, {
        method: 'DELETE',
        headers: { 'x-auth-token': token }
      });
      if (res.ok) {
        setProperties(properties.filter(p => p._id !== id));
        toast.success("Property removed");
      } else {
        const err = await res.json();
        toast.error(err.msg || "Delete failed");
      }
    } catch (err) { console.error(err); }
  };

  const renderOverview = () => {
    const assignmentsCount = properties.filter(p => p.agentStatus === 'PENDING').length;
    const confirmedBookings = bookings.filter(b => b.status === 'confirmed');
    const totalRevenue = confirmedBookings.reduce((sum, b) => sum + (b.amount || 0), 0);

    const getOperationsPulse = () => [
      { name: 'Mon', assignments: 4, review: 2 },
      { name: 'Tue', assignments: 3, review: 5 },
      { name: 'Wed', assignments: 6, review: 3 },
      { name: 'Thu', assignments: 8, review: 7 },
      { name: 'Fri', assignments: 5, review: 4 },
      { name: 'Sat', assignments: 2, review: 1 },
      { name: 'Sun', assignments: 3, review: 2 },
    ];

    const getYieldProjection = () => [
      { name: 'Week 1', commission: 2500 },
      { name: 'Week 2', commission: 3800 },
      { name: 'Week 3', commission: 4200 },
      { name: 'Week 4', commission: 5100 },
    ];

    const getProductivitySpectrum = () => [
      { subject: 'Speed', A: 120, fullMark: 150 },
      { subject: 'Quality', A: 98, fullMark: 150 },
      { subject: 'Volume', A: 86, fullMark: 150 },
      { subject: 'Support', A: 99, fullMark: 150 },
      { subject: 'Conversion', A: 85, fullMark: 150 },
      { subject: 'Reliability', A: 110, fullMark: 150 },
    ];

    const getMarketReach = () => {
      const types = {};
      properties.forEach(p => types[p.type] = (types[p.type] || 0) + 1);
      return Object.keys(types).map(t => ({ name: t, value: types[t] }));
    };

    const COLORS = theme === 'light'
      ? ['#1E293B', '#8B5CF6', '#10B981', '#F59E0B']
      : ['#38BDF8', '#8B5CF6', '#10B981', '#F59E0B'];


    return (
      <div className="animate-fade-up">
        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
          <div className="glass-card">
            <h4>Active Inventory</h4>
            <p>{properties.filter(p => p.agentStatus === 'ACCEPTED').length}</p>
            <span style={{ fontSize: '0.7rem', color: 'var(--color-success)' }}>● ACCEPTED PROPERTIES</span>
          </div>
          <div className="glass-card">
            <h4>Pipeline Status</h4>
            <p>{assignmentsCount}</p>
            <span style={{ fontSize: '0.7rem', color: 'var(--color-warning)' }}>● PENDING ASSIGNMENTS</span>
          </div>
          <div className="glass-card">
            <h4>Total Revenue</h4>
            <p>₹{(totalRevenue / 1000).toFixed(1)}K</p>
            <span style={{ fontSize: '0.7rem', color: 'var(--color-primary)' }}>● PERIOD YIELD</span>
          </div>
          <div className="glass-card" style={{ background: 'var(--color-primary)', border: 'none' }}>
            <h4 style={{ color: 'rgba(255,255,255,0.7)' }}>Platform Rank</h4>
            <p style={{ color: 'white' }}>#4</p>
            <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.8)' }}>● TOP 5% AGENTS</span>
          </div>
        </div>

        {/* Charts Section */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
          <div className="royal-chart-card" style={{ height: '400px', padding: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', fontWeight: 800 }}>Operations Pulse</h3>
            <ResponsiveContainer width="100%" height="90%">
              <ComposedChart data={getOperationsPulse()}>
                <XAxis dataKey="name" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis hide />
                <Tooltip contentStyle={{ background: 'var(--color-surface)', borderRadius: '16px', border: '1px solid var(--color-border)' }} />
                <Legend />
                <Bar dataKey="assignments" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
                <Line type="monotone" dataKey="review" stroke="var(--color-accent)" strokeWidth={3} dot={{ r: 4 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="royal-chart-card" style={{ height: '400px', padding: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', fontWeight: 800 }}>Yield Projection</h3>
            <ResponsiveContainer width="100%" height="90%">
              <AreaChart data={getYieldProjection()}>
                <defs>
                  <linearGradient id="colorComm" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-success)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--color-success)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: 'var(--color-surface)', borderRadius: '16px', border: '1px solid var(--color-border)' }} />
                <Area type="monotone" dataKey="commission" stroke="var(--color-success)" strokeWidth={4} fill="url(#colorComm)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
          <div className="royal-chart-card" style={{ height: '450px', padding: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: 800 }}>Productivity Spectrum</h3>
            <ResponsiveContainer width="100%" height="85%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={getProductivitySpectrum()}>
                <PolarGrid stroke="var(--color-border)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }} />
                <Radar name="My Performance" dataKey="A" stroke="var(--color-primary)" fill="var(--color-primary)" fillOpacity={0.6} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '12px', border: '1px solid var(--color-border)' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="royal-chart-card" style={{ height: '450px', padding: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: 800 }}>Market Reach</h3>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={getMarketReach()}>
                <XAxis dataKey="name" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(var(--color-primary-rgb), 0.05)' }}
                  contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '12px', border: '1px solid var(--color-border)' }}
                />
                <Bar dataKey="value" radius={[10, 10, 0, 0]} barSize={40}>
                  {getMarketReach().map((entry, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="royal-chart-card" style={{ height: '450px', padding: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: 800 }}>Workload Balance</h3>
            <ResponsiveContainer width="100%" height="85%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Active', value: properties.filter(p => p.agentStatus === 'ACCEPTED').length },
                    { name: 'Pending', value: properties.filter(p => p.agentStatus === 'PENDING').length }
                  ].filter(d => d.value > 0)}
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  <Cell fill="var(--color-primary)" />
                  <Cell fill="var(--color-warning)" />
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '12px', border: '1px solid var(--color-border)' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Global Summary */}
        <div className="glass-card" style={{ padding: '2.5rem', display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: '0.8rem', opacity: 0.6 }}>ACTIVE PROPERTIES</p>
            <h2 style={{ margin: 0, fontSize: '2.5rem', fontWeight: 900 }}>{properties.filter(p => p.status === 'LIVE').length}</h2>
          </div>
          <div style={{ height: '40px', width: '1px', background: 'var(--color-border)' }}></div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: '0.8rem', opacity: 0.6 }}>PENDING REVIEWS</p>
            <h2 style={{ margin: 0, fontSize: '2.5rem', fontWeight: 900, color: 'var(--color-warning)' }}>{properties.filter(p => p.status === 'UNDER_REVIEW').length}</h2>
          </div>
          <div style={{ height: '40px', width: '1px', background: 'var(--color-border)' }}></div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: '0.8rem', opacity: 0.6 }}>CONFIRMED BOOKINGS</p>
            <h2 style={{ margin: 0, fontSize: '2.5rem', fontWeight: 900, color: 'var(--color-success)' }}>{confirmedBookings.length}</h2>
          </div>
        </div>
      </div>
    );
  };

  const renderProperties = () => (
    <div className="tenant-table-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h3>Property Inventory</h3>
      </div>
      <div className="table-responsive">
        <table>
          <thead>
            <tr><th>Property</th><th>Location</th><th>Price</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {properties.filter(p => p.agentStatus === 'ACCEPTED').map(p => {
              const isReadOnly = p.status === 'PENDING_REVIEW' || p.status === 'LIVE';
              return (
                <tr key={p._id}>
                  <td style={{ fontWeight: 600 }}>{p.title}</td>
                  <td style={{ fontSize: '0.85rem' }}>{p.owner?.username}</td>
                  <td>₹{p.price?.toLocaleString()}</td>
                  <td>
                    <span className={`badge ${p.status === 'LIVE' ? 'badge-success' :
                      p.status === 'UNDER_REVIEW' || p.status === 'PENDING_REVIEW' ? 'badge-primary' :
                        p.status === 'DRAFT' ? 'badge-info' :
                          'badge-warning'
                      }`}>
                      {p.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button onClick={() => setSelectedItem({ type: 'property', data: p })} className="btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', background: '#3B82F6', color: 'white' }}>View Details</button>
                      {!isReadOnly && (
                        <>
                          <button onClick={() => navigate(`/edit-property/${p._id}`)} className="btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>Edit</button>
                          <button onClick={() => handleStatusUpdate(p._id, 'PENDING_REVIEW')} className="btn-submit" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>Submit for Review</button>
                        </>
                      )}
                      {p.status === 'DRAFT' && (
                        <button onClick={() => handleDeleteProperty(p._id)} className="btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>Delete</button>
                      )}
                      {isReadOnly && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center' }}>Read-only</span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderAssignments = () => {
    const assignments = properties.filter(p => p.agentStatus === 'PENDING');
    return (
      <div className="tenant-table-card">
        <h3>Pending Assignments</h3>
        <div className="table-responsive">
          <table>
            <thead>
              <tr><th>Property</th><th>Location</th><th>Owner</th><th>Price</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {assignments.map(p => (
                <tr key={p._id}>
                  <td style={{ fontWeight: 600 }}>{p.title}</td>
                  <td>{p.location}</td>
                  <td>{p.owner?.username}</td>
                  <td>₹{p.price?.toLocaleString()}</td>
                  <td><span className="badge badge-warning">PENDING</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => setSelectedItem({ type: 'property', data: p })} className="btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', background: '#3B82F6', color: 'white' }}>View Details</button>
                      <button onClick={() => handleAgentStatus(p._id, 'ACCEPTED')} className="btn-success" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>Accept</button>
                      <button onClick={() => handleAgentStatus(p._id, 'REJECTED')} className="btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>Reject</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderBookings = () => (
    <div className="tenant-table-card">
      <h3>Manage Bookings</h3>
      <div className="table-responsive">
        <table>
          <thead>
            <tr><th>Tenant</th><th>Date</th><th>Amount</th><th>Status</th><th>Action</th></tr>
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
                  <div style={{ fontSize: '0.75rem', opacity: 0.6, fontWeight: 400, marginTop: '4px' }}>Tenant: {b.tenantId?.username || 'Guest'}</div>
                </td>
                <td>{new Date(b.startDate).toLocaleDateString()}</td>
                <td>₹{b.amount?.toLocaleString()}</td>
                <td><span className={`badge badge-${b.status === 'confirmed' ? 'success' : 'warning'}`}>{b.status}</span></td>
                <td>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {b.status === 'pending' ? (
                      <>
                        <button onClick={() => handleBookingStatus(b._id, 'confirmed')} className="btn-success" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Accept</button>
                        <button onClick={() => handleBookingStatus(b._id, 'cancelled')} className="btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Reject</button>
                      </>
                    ) : (
                      <button
                        onClick={() => navigate(`/booking-status/${b._id}`)}
                        className="btn-primary"
                        style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}
                      >
                        Manage
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderInsights = () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
      <div className="glass-card" style={{ padding: '2.5rem' }}>
        <h3 style={{ marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ background: 'var(--color-primary)', color: 'white', padding: '10px', borderRadius: '12px' }}>
            <FaMagic />
          </div>
          Market Demand
        </h3>
        <div style={{ height: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={insights?.trendingLocations || []}>
              <XAxis dataKey="city" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} />
              <Tooltip cursor={{ fill: 'rgba(var(--color-primary-rgb), 0.05)' }} contentStyle={{ background: 'var(--color-surface)', borderRadius: '12px', border: '1px solid var(--color-border)', color: 'var(--color-text-main)' }} itemStyle={{ color: 'var(--color-text-main)' }} />
              <Bar dataKey="count" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '2.5rem' }}>
        <h3 style={{ marginBottom: '2.5rem' }}>Property Type Demand</h3>
        <div style={{ height: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={insights?.demandByType || []}
                innerRadius={70}
                outerRadius={90}
                paddingAngle={5}
                dataKey="count"
                nameKey="_id"
              >
                {(insights?.demandByType || []).map((_, i) => (
                  <Cell key={i} fill={['#10B981', '#F59E0B', '#6366F1', '#8B5CF6'][i % 4]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--color-surface)', borderRadius: '12px', border: '1px solid var(--color-border)', color: 'var(--color-text-main)' }} itemStyle={{ color: 'var(--color-text-main)' }} />
              <Legend verticalAlign="bottom" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '2.5rem', gridColumn: '1 / -1' }}>
        <h3 style={{ marginBottom: '2rem' }}>Platform Performance</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2rem' }}>
          {insights?.weights && Object.entries(insights.weights).map(([k, v]) => (
            typeof v === 'number' && !k.includes('budget') && (
              <div key={k} style={{ padding: '2rem', background: 'rgba(var(--color-primary-rgb), 0.03)', borderRadius: '24px', border: '1px solid var(--color-border)' }}>
                <p style={{ textTransform: 'uppercase', opacity: 0.5, fontWeight: 900, fontSize: '0.7rem', letterSpacing: '1px', marginBottom: '12px' }}>{k}</p>
                <div style={{ height: '6px', background: 'rgba(var(--color-primary-rgb), 0.1)', borderRadius: '10px', overflow: 'hidden' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${v * 100}%` }} style={{ height: '100%', background: 'var(--color-primary)' }} transition={{ duration: 1, ease: 'easeOut' }} />
                </div>
                <p style={{ marginTop: '15px', fontWeight: 800, fontSize: '1.2rem' }}>{(v * 100).toFixed(0)}% <span style={{ fontSize: '0.8rem', opacity: 0.6, fontWeight: 400 }}>Optimization Score</span></p>
              </div>
            )
          ))}
        </div>
      </div>
    </div>
  );

  if (loading) return (
    <DashboardWrapper role="agent">
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div className="loader" style={{ width: '40px', height: '40px', border: '4px solid rgba(var(--color-primary-rgb), 0.1)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 1.1s linear infinite' }}></div>
      </div>
      <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
    </DashboardWrapper>
  );

  return (
    <DashboardWrapper role="agent">
      <motion.div
        className="dashboard-page-header"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        <h2>Agent <span>Dashboard</span></h2>
        <p>Manage your properties and bookings effectively.</p>
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'properties' && renderProperties()}
          {activeTab === 'bookings' && renderBookings()}
          {activeTab === 'assignments' && renderAssignments()}
          {activeTab === 'insights' && renderInsights()}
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
                <h2 style={{ margin: 0, color: 'var(--color-primary)' }}>Property Details</h2>
                <button onClick={() => setSelectedItem(null)} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', fontSize: '2rem', cursor: 'pointer' }}>&times;</button>
              </div>

              {selectedItem.data && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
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
                      <label style={{ display: 'block', fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', fontWeight: 800, marginBottom: '5px' }}>Platform Status</label>
                      <span className={`badge ${selectedItem.data.status === 'LIVE' ? 'badge-success' : 'badge-warning'}`}>{selectedItem.data.status}</span>
                    </div>
                  </div>

                  <div style={{ gridColumn: '1 / -1', background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--color-border)' }}>
                    <label style={{ display: 'block', fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', fontWeight: 800, marginBottom: '10px' }}>Operational Insights</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px' }}>
                      <p style={{ fontSize: '0.9rem' }}><strong>BHK:</strong> {selectedItem.data.bhk}</p>
                      <p style={{ fontSize: '0.9rem' }}><strong>Type:</strong> {selectedItem.data.type}</p>
                      <p style={{ fontSize: '0.9rem' }}><strong>Furnishing:</strong> {selectedItem.data.furnishing}</p>
                      <p style={{ fontSize: '0.9rem' }}><strong>Owner:</strong> {selectedItem.data.owner?.username || 'N/A'}</p>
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

export default AgentDashboard;
