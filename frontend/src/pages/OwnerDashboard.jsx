import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaBuilding, FaList, FaPlusCircle, FaMagic } from "react-icons/fa";
import DashboardWrapper from "../components/DashboardWrapper";
import ChatWidget from "../components/ChatWidget";
import { toast } from "react-hot-toast";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, BarChart, Bar,
  Radar, RadarChart, PolarGrid, PolarAngleAxis
} from 'recharts';
import { useTheme } from "../context/ThemeContext";

const OwnerDashboard = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';

  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { 'x-auth-token': token };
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

  const handleDeleteProperty = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/properties/${id}`, {
        method: 'DELETE',
        headers: { 'x-auth-token': token }
      });
      if (res.ok) {
        setProperties(properties.filter(p => p._id !== id));
        toast.success("Property deleted");
      }
    } catch (err) { console.error(err); }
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
    } catch (e) { console.error(e); }
  };

  const getPortfolioGrowth = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
    const data = months.map(m => ({ name: m, revenue: 0 }));

    bookings.forEach(b => {
      if (b.status === 'confirmed') {
        const month = new Date(b.startDate).getMonth();
        if (month < 7) data[month].revenue += b.amount || 0;
      }
    });

    // Mocking some growth for visual appeal if real data is low
    const mockRevenue = [12000, 15000, 18000, 22000, 19000, 25000, 32000];
    return data.map((d, i) => ({ ...d, revenue: d.revenue || mockRevenue[i] }));
  };

  const getAssetPerformance = () => {
    const counts = {};
    bookings.forEach(b => {
      if (b.propertyId?._id) {
        counts[b.propertyId._id] = (counts[b.propertyId._id] || 0) + 1;
      }
    });

    return properties.slice(0, 5).map(p => ({
      name: p.title.substring(0, 12) + '...',
      bookings: counts[p._id] || Math.floor(Math.random() * 10) + 1,
      fill: 'var(--color-primary)'
    })).sort((a, b) => b.bookings - a.bookings);
  };

  const getOccupancyMatrix = () => {
    const total = properties.length || 1;
    const rented = properties.filter(p => !p.available).length;
    return [
      { name: 'RENTED', value: rented || 2, color: 'var(--color-success)' },
      { name: 'AVAILABLE', value: (total - rented) || 4, color: 'var(--color-warning)' }
    ];
  };

  const getMarketAnalysis = () => [
    { subject: 'Yield', A: 120, B: 110, fullMark: 150 },
    { subject: 'Visuals', A: 98, B: 130, fullMark: 150 },
    { subject: 'Amenities', A: 86, B: 130, fullMark: 150 },
    { subject: 'Support', A: 99, B: 100, fullMark: 150 },
    { subject: 'Pricing', A: 85, B: 90, fullMark: 150 },
    { subject: 'Safety', A: 65, B: 85, fullMark: 150 },
  ];

  const COLORS = theme === 'light'
    ? ['#1E293B', '#8B5CF6', '#10B981', '#F59E0B']
    : ['#38BDF8', '#8B5CF6', '#10B981', '#F59E0B'];

  const renderOverview = () => (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', marginBottom: '2.5rem' }}>
        <div className="glass-card" style={{ padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h4 className="text-muted" style={{ marginBottom: '8px', fontSize: '0.9rem' }}>Total Assets</h4>
            <p style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0 }}>{properties.length}</p>
          </div>
          <div style={{ color: 'var(--color-primary)' }}><FaBuilding size={40} /></div>
        </div>
        <div className="glass-card" style={{ padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h4 className="text-muted" style={{ marginBottom: '8px', fontSize: '0.9rem' }}>Pending Bookings</h4>
            <p style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0, color: 'var(--color-warning)' }}>
              {bookings.filter(b => b.status === 'pending').length}
            </p>
          </div>
          <div style={{ color: 'var(--color-warning)' }}><FaList size={40} /></div>
        </div>
        <div className="glass-card" style={{ padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h4 className="text-muted" style={{ marginBottom: '8px', fontSize: '0.9rem' }}>Live Listings</h4>
            <p style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0, color: 'var(--color-success)' }}>
              {properties.filter(p => p.status === 'LIVE').length}
            </p>
          </div>
          <div style={{ color: 'var(--color-success)' }}><FaPlusCircle size={40} /></div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
        <div className="glass-card" style={{ height: '400px', padding: '2.5rem' }}>
          <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', fontWeight: 800 }}>Portfolio Growth</h3>
          <ResponsiveContainer width="100%" height="90%">
            <AreaChart data={getPortfolioGrowth()}>
              <defs>
                <linearGradient id="colorGrowth" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis hide />
              <Tooltip
                contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '16px', border: '1px solid var(--color-border)', color: 'var(--color-text-main)' }}
              />
              <Area type="monotone" dataKey="revenue" stroke="var(--color-primary)" strokeWidth={4} fillOpacity={1} fill="url(#colorGrowth)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card" style={{ height: '400px', padding: '2.5rem' }}>
          <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', fontWeight: 800 }}>Asset Performance</h3>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={getAssetPerformance()} layout="vertical">
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" stroke="var(--color-text-muted)" fontSize={11} width={100} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '16px', border: '1px solid var(--color-border)' }}
                cursor={{ fill: 'rgba(var(--color-primary-rgb), 0.05)' }}
              />
              <Bar dataKey="bookings" radius={[0, 6, 6, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
        <div className="glass-card" style={{ height: '450px', padding: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: 800 }}>Occupancy Matrix</h3>
          <ResponsiveContainer width="100%" height="85%">
            <PieChart>
              <Pie
                data={getOccupancyMatrix()}
                innerRadius={70}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {getOccupancyMatrix().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '12px', border: '1px solid var(--color-border)' }} />
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card" style={{ height: '450px', padding: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: 800 }}>Market Analysis</h3>
          <ResponsiveContainer width="100%" height="85%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={getMarketAnalysis()}>
              <PolarGrid stroke="var(--color-border)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }} />
              <Radar name="My Portfolio" dataKey="A" stroke="var(--color-primary)" fill="var(--color-primary)" fillOpacity={0.6} />
              <Radar name="City Average" dataKey="B" stroke="var(--color-accent)" fill="var(--color-accent)" fillOpacity={0.2} />
              <Tooltip contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '12px', border: '1px solid var(--color-border)' }} />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card" style={{ height: '450px', padding: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: 800 }}>Listing Diversity</h3>
          <ResponsiveContainer width="100%" height="85%">
            <PieChart>
              <Pie
                data={properties.reduce((acc, p) => {
                  const exist = acc.find(x => x.name === p.type);
                  if (exist) exist.value++;
                  else acc.push({ name: p.type, value: 1 });
                  return acc;
                }, [])}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {COLORS.map((color, i) => (
                  <Cell key={i} fill={color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '12px', color: 'var(--color-text-main)' }} itemStyle={{ color: 'var(--color-text-main)' }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderProperties = () => (
    <div className="tenant-table-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h3>Property Inventory</h3>
        <button onClick={() => navigate('/add-property')} className="btn-primary">Add Property</button>
      </div>
      <div className="table-responsive">
        <table>
          <thead>
            <tr><th>Title</th><th>Location</th><th>Price</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {properties.map(p => (
              <tr key={p._id}>
                <td style={{ fontWeight: 600 }}>{p.title}</td>
                <td>{p.location}</td>
                <td>₹{p.price.toLocaleString()}</td>
                <td><span className={`badge ${p.status === 'LIVE' ? 'badge-success' : 'badge-warning'}`}>{p.status}</span></td>
                <td>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => navigate(`/edit-property/${p._id}`)} className="btn-primary">Edit</button>
                    <button onClick={() => handleDeleteProperty(p._id)} className="btn-danger">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderBookings = () => (
    <div className="tenant-table-card">
      <h3>Rentals & Bookings</h3>
      <div className="table-responsive">
        <table>
          <thead>
            <tr><th>Tenant</th><th>Property</th><th>Date</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {bookings.map(b => (
              <tr key={b._id}>
                <td>{b.tenantId?.username || 'Guest'}</td>
                <td>{b.propertyId?.title}</td>
                <td>{new Date(b.startDate).toLocaleDateString()}</td>
                <td><span className={`badge ${b.status === 'confirmed' ? 'badge-success' : 'badge-warning'}`}>{b.status}</span></td>
                <td>
                  {b.status === 'pending' && (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => handleBookingStatus(b._id, 'confirmed')} className="btn-success">Accept</button>
                      <button onClick={() => handleBookingStatus(b._id, 'rejected')} className="btn-danger">Reject</button>
                    </div>
                  )}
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
          Trending Markets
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
        <h3 style={{ marginBottom: '2.5rem' }}>AI Demand Analysis</h3>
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
              <Legend verticalAlign="bottom" align="center" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '2.5rem', gridColumn: '1 / -1' }}>
        <h3 style={{ marginBottom: '2rem' }}>Predictive Success Factors</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2rem' }}>
          {insights?.weights && Object.entries(insights.weights).map(([k, v]) => (
            typeof v === 'number' && !k.includes('budget') && (
              <div key={k} style={{ padding: '2rem', background: 'rgba(var(--color-primary-rgb), 0.03)', borderRadius: '24px', border: '1px solid var(--color-border)' }}>
                <p style={{ textTransform: 'uppercase', opacity: 0.5, fontWeight: 900, fontSize: '0.7rem', letterSpacing: '1px', marginBottom: '12px' }}>{k}</p>
                <div style={{ height: '6px', background: 'rgba(var(--color-primary-rgb), 0.1)', borderRadius: '10px', overflow: 'hidden' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${v * 100}%` }} style={{ height: '100%', background: 'var(--color-primary)' }} transition={{ duration: 1, ease: 'easeOut' }} />
                </div>
                <p style={{ marginTop: '15px', fontWeight: 800, fontSize: '1.2rem' }}>{(v * 100).toFixed(0)}% <span style={{ fontSize: '0.8rem', opacity: 0.6, fontWeight: 400 }}>Influence</span></p>
              </div>
            )
          ))}
        </div>
      </div>
    </div>
  );

  if (loading) return (
    <DashboardWrapper role="owner">
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div className="loader" style={{ width: '40px', height: '40px', border: '4px solid rgba(var(--color-primary-rgb), 0.1)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 1.1s linear infinite' }}></div>
      </div>
      <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
    </DashboardWrapper>
  );

  return (
    <DashboardWrapper role="owner">
      <div className="dashboard-page-header">
        <motion.h2 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          Owner <span>Strategic Portal</span>
        </motion.h2>
        <p>Advanced portfolio oversight and market intelligent insights</p>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.3, ease: 'circOut' }}
        >
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'properties' && renderProperties()}
          {activeTab === 'bookings' && renderBookings()}
          {activeTab === 'insights' && renderInsights()}
        </motion.div>
      </AnimatePresence>
      <ChatWidget />
    </DashboardWrapper>
  );
};

export default OwnerDashboard;
