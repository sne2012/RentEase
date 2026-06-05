import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaSearch, FaSortAmountDown, FaHome } from 'react-icons/fa';
import PropertyCard from '../components/PropertyCard';
import RecommendedProperties from '../components/RecommendedProperties';
import Navbar from '../components/Navbar';
import '../styles/Dashboard.css';


const Properties = () => {
    const location = useLocation();

    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        city: '',
        type: location.state?.type || '',
        search: location.state?.search || '',
        minPrice: '',
        maxPrice: '',
        sort: 'newest'
    });

    const fetchProperties = React.useCallback(async () => {
        setLoading(true);
        try {
            const activeFilters = Object.fromEntries(
                Object.entries(filters).filter(([_, v]) => v !== '')
            );
            const query = new URLSearchParams(activeFilters).toString();
            const res = await fetch(`http://localhost:5000/api/properties?${query}`);
            const data = await res.json();
            if (Array.isArray(data)) {
                setProperties(data);
            } else {
                setProperties([]);
            }
        } catch (err) {
            console.error(err);
            setProperties([]);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        fetchProperties();
    }, [fetchProperties]);

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchProperties();
    };

    return (
        <div style={{ minHeight: '100vh', background: 'var(--color-bg)', paddingBottom: '80px' }}>
            <Navbar />

            <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px', paddingTop: '120px' }}>
                {/* Header & Search Section */}
                <motion.div
                    initial={{ opacity: 0, y: 50, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 120, damping: 20, delay: 0.1 }}
                    whileHover={{ y: -5, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)" }}
                    className="glass-card"
                    style={{
                        padding: '3.5rem',
                        marginBottom: '4rem',
                        position: 'relative',
                        overflow: 'hidden',
                        border: '1px solid var(--glass-border)'
                    }}
                >
                    <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                        <h1 style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--color-primary)', marginBottom: '15px', letterSpacing: '-0.02em', fontFamily: 'Poppins, sans-serif' }}>Find Your Dream Home</h1>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>Discover perfect rental properties curated just for you with our advanced search.</p>
                    </div>

                    <form onSubmit={handleSearch} style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '1.5rem',
                        background: 'var(--color-surface)',
                        padding: '2rem',
                        borderRadius: '1.8rem',
                        border: '1px solid var(--color-border)'
                    }}>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FaSearch size={14} style={{ color: 'var(--color-primary)' }} /> Keywords
                            </label>
                            <input name="search" placeholder="City, Area, Name..." className="form-control" value={filters.search} onChange={handleFilterChange} />
                        </div>

                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FaHome size={14} style={{ color: 'var(--color-primary)' }} /> Property Type
                            </label>
                            <select name="type" className="form-control" value={filters.type} onChange={handleFilterChange}>
                                <option value="">All Types</option>
                                <option value="Apartment">Apartment</option>
                                <option value="PG / Hostel">PG / Hostel</option>
                                <option value="Independent House">Independent House</option>
                                <option value="Commercial">Commercial</option>
                            </select>
                        </div>

                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                Rent Range (₹)
                            </label>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <input name="minPrice" type="number" placeholder="Min" className="form-control" value={filters.minPrice} onChange={handleFilterChange} />
                                <input name="maxPrice" type="number" placeholder="Max" className="form-control" value={filters.maxPrice} onChange={handleFilterChange} />
                            </div>
                        </div>

                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FaSortAmountDown size={14} style={{ color: 'var(--color-primary)' }} /> Sort By
                            </label>
                            <select name="sort" className="form-control" value={filters.sort} onChange={handleFilterChange}>
                                <option value="newest">Newest First</option>
                                <option value="price_asc">Price: Low to High</option>
                                <option value="price_desc">Price: High to Low</option>
                                <option value="oldest">Oldest First</option>
                            </select>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px' }}>
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                className="btn-primary"
                                style={{
                                    width: '100%',
                                    height: '52px',
                                    fontSize: '1rem',
                                    fontWeight: 800,
                                    boxShadow: '0 10px 20px rgba(var(--color-primary-rgb), 0.2)'
                                }}
                            >
                                Search
                            </motion.button>
                            <button
                                type="button"
                                onClick={() => setFilters({ city: '', type: '', search: '', minPrice: '', maxPrice: '', sort: 'newest' })}
                                style={{
                                    height: '52px',
                                    padding: '0 18px',
                                    background: 'var(--color-surface)',
                                    border: '1.5px solid var(--color-border)',
                                    borderRadius: '14px',
                                    color: 'var(--color-text-muted)',
                                    cursor: 'pointer',
                                    fontWeight: 600,
                                    transition: 'all 0.2s'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.background = 'var(--color-bg)'}
                                onMouseOut={(e) => e.currentTarget.style.background = 'var(--color-surface)'}
                                title="Reset Filters"
                            >
                                Reset
                            </button>
                        </div>
                    </form>
                </motion.div>

                {/* AI Recommendations Section for Tenants */}
                {localStorage.getItem('role') === 'tenant' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <RecommendedProperties limit={3} />

                        <div style={{ margin: '4rem 0', display: 'flex', alignItems: 'center', gap: '20px' }}>
                            <div style={{ flex: 1, h: '1px', background: 'var(--color-border)', height: '1px' }}></div>
                            <span style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '2px', opacity: 0.4 }}>All Property Listings</span>
                            <div style={{ flex: 1, h: '1px', background: 'var(--color-border)', height: '1px' }}></div>
                        </div>
                    </motion.div>
                )}


                {/* Property Grid */}
                <div style={{ position: 'relative', minHeight: '400px' }}>
                    <AnimatePresence mode='wait'>
                        {loading ? (
                            <motion.div
                                key="loader"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '5rem' }}
                            >
                                <div className="loader" style={{ border: '4px solid var(--color-border)', borderTop: '4px solid var(--color-primary)', borderRadius: '50%', width: '40px', height: '40px', animation: 'spin 1s linear infinite' }}></div>
                                <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                            </motion.div>
                        ) : properties.length === 0 ? (
                            <motion.div
                                key="empty"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="glass-card"
                                style={{ textAlign: 'center', padding: '5rem' }}
                            >
                                <h3 style={{ color: 'var(--color-text-muted)', marginBottom: '10px' }}>No properties found</h3>
                                <p style={{ color: 'var(--color-text-muted)', opacity: 0.8 }}>Try adjusting your filters to find more results.</p>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="grid"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                                    gap: '2.5rem'
                                }}
                            >
                                {properties.map((property, index) => (
                                    <motion.div
                                        key={property._id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                    >
                                        <PropertyCard property={property} />
                                    </motion.div>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default Properties;

