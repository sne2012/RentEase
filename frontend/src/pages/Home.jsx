import { useNavigate } from "react-router-dom";
import { FaUser, FaBed, FaWarehouse, FaSearch } from "react-icons/fa";
import { GiModernCity, GiHomeGarage } from "react-icons/gi";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import InteractiveHero from "../components/InteractiveHero";
import RecommendedProperties from "../components/RecommendedProperties";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/Home.css";

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  // Fetch Featured Properties
  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/properties");
        const data = await res.json();
        if (res.ok && Array.isArray(data)) {
          setFeatured(data.slice(0, 3));
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    navigate("/properties", { state: { search: searchTerm } });
  };

  return (
    <div className="home">
      <Navbar />

      {/* ===== HERO ===== */}
      <section className="hero-wrapper" id="home" style={{ paddingTop: '80px' }}> {/* Fix overlap */}
        <div className="section hero-container">
          <div className="hero-text">
            <motion.h1
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              Find Real Estate <br />and Get Your <span>Dream Space</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
            >
              Discover comfortable and beautiful houses in many places with RentEase.
              Verified listings and seamless booking at your fingertips.
            </motion.p>

            <motion.form
              className="hero-search-box"
              onSubmit={handleSearch}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
            >
              <input
                type="text"
                placeholder="Search by city, area, or landmark..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit">
                <FaSearch />
                <span>Search Now</span>
              </button>
            </motion.form>
          </div>

          <div className="hero-visual">
            <motion.div
              className="hero-image-container"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1, borderRadius: ["60% 40% 30% 70% / 60% 30% 70% 40%", "30% 60% 70% 40% / 50% 60% 30% 60%", "60% 40% 30% 70% / 60% 30% 70% 40%"] }}
              transition={{
                duration: 1,
                borderRadius: { duration: 8, repeat: Infinity, ease: "easeInOut" }
              }}
              style={{
                overflow: 'hidden',
                boxShadow: '0 20px 50px rgba(0,0,0,0.15)',
                background: 'transparent',
                border: '4px solid rgba(255, 255, 255, 0.5)'
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80"
                alt="Modern Luxury Home"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />

              <div className="property-badge" style={{ backdropFilter: 'blur(10px)', background: 'rgba(255, 255, 255, 0.9)', borderRadius: '16px', top: '20%', right: '10%' }}>
                <p style={{ margin: 0, fontWeight: 800, color: 'var(--color-primary)' }}>Premium Choice</p>
                <p style={{ margin: 0, fontSize: '0.8rem', opacity: 0.8, color: '#333' }}>⭐ Top Rated</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===== FEATURE HIGHLIGHT (Animation Section) ===== */}
      <section className="feature-highlight">
        <div className="feature-container">
          <div className="feature-visual">
            <InteractiveHero />
          </div>
          <div className="feature-info">
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h6 style={{ color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '3px', fontWeight: 700, marginBottom: '1rem', display: 'block' }}>
                Advanced Experience
              </h6>
              <h2 style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.2, marginBottom: '1.5rem', color: 'var(--color-text-main)' }}>
                Seamless Property<br />Management
              </h2>
              <p className="feature-description" style={{ fontSize: '1.05rem', lineHeight: '1.8', color: 'var(--color-text-muted)', maxWidth: '550px' }}>
                Experience the future of real estate with RentEase. We provide a completely verified, zero-brokerage ecosystem where every listing is quality-checked. From our secure integrated chat system to dedicated dashboards for every user role, we ensure a transparent, efficient, and premium rental journey that eliminates the hassle of traditional property management.
              </p>

              <div style={{ marginTop: '2.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <button className="btn-primary" style={{ padding: '1rem 2.5rem', borderRadius: '100px', fontWeight: 600 }} onClick={() => navigate('/properties')}>
                  Explore Features
                </button>
                <button style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  Learn More <FaSearch size={12} />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===== AI RECOMMENDATIONS FOR TENANTS ===== */}
      {role === 'tenant' && (
        <section className="section-featured" style={{ background: 'var(--color-bg)', paddingTop: '0' }}>
          <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
            <RecommendedProperties limit={3} />
          </div>
        </section>
      )}

      {/* ===== CATEGORIES ===== */}
      <section id="categories" className="section-categories">
        <div className="section-header-business">
          <div className="header-content">
            <h6>Our Portfolio</h6>
            <h2>Explore Categories</h2>
          </div>
          <a href="/properties" className="view-all-btn">
            View All Categories <FaSearch />
          </a>
        </div>

        <div className="categories-business-grid">
          {[
            { name: "Apartment", icon: <GiModernCity />, count: "120+ Listings" },
            { name: "PG / Hostel", icon: <FaBed />, count: "85+ Listings" },
            { name: "Independent House", icon: <GiHomeGarage />, count: "45+ Listings" },
            { name: "Commercial", icon: <FaWarehouse />, count: "30+ Listings" },
          ].map((c, i) => (
            <motion.div
              whileHover={{ y: -5 }}
              whileInView={{ opacity: 1, y: 0 }}
              initial={{ opacity: 0, y: 20 }}
              transition={{ delay: i * 0.1 }}
              className="cat-business-card"
              key={i}
              onClick={() => navigate("/properties", { state: { type: c.name } })}
            >
              <div className="cat-icon-box">{c.icon}</div>
              <div className="cat-info-meta">
                <h3>{c.name}</h3>
                <span>{c.count}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== STATS RIBBON ===== */}
      <section className="stats-ribbon">
        <div className="stats-glass-container">
          {[
            { label: "Active Listings", value: "850+" },
            { label: "Happy Tenants", value: "2.4k+" },
            { label: "Verified Agents", value: "120+" },
            { label: "Cities Covered", value: "15+" },
          ].map((stat, index) => (
            <motion.div
              key={index}
              className="stat-block"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <h3>{stat.value}</h3>
              <p>{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== FEATURED PROPERTIES ===== */}
      <section id="featured" className="section-featured">
        <div className="section-header-business">
          <div className="header-content">
            <h6>Exclusive Offers</h6>
            <h2>Featured Properties</h2>
          </div>
          <a href="/properties" className="view-all-btn">
            Browse All Properties <FaSearch />
          </a>
        </div>

        <div className="property-business-grid">
          {featured.length === 0 ? (
            <div style={{ textAlign: 'center', gridColumn: '1/-1', padding: '4rem' }}>
              <p>Curating elite properties for you...</p>
            </div>
          ) : (
            featured.map((p, i) => (
              <motion.div
                key={p._id}
                whileInView={{ opacity: 1, y: 0 }}
                initial={{ opacity: 0, y: 40 }}
                transition={{ delay: i * 0.1 }}
                className="pro-card"
                onClick={() => navigate(`/properties/${p._id}`)}
                style={{ cursor: "pointer" }}
              >
                <div className="pro-card-image">
                  <div className="pro-badge">Featured</div>
                  <img
                    src={
                      p.images && p.images.length > 0
                        ? (p.images[0].startsWith('/uploads') || p.images[0].startsWith('http')
                          ? (p.images[0].startsWith('http') ? p.images[0] : `http://localhost:5000${p.images[0]}`)
                          : p.images[0])
                        : `${process.env.PUBLIC_URL}/images/house.jpg`
                    }
                    alt={p.title}
                  />
                </div>
                <div className="pro-card-content">
                  <span className="property-type">{p.category || 'Resident'}</span>
                  <h3>{p.title}</h3>
                  <div className="pro-location">
                    <span>📍 {p.location}, {p.city}</span>
                  </div>

                  <div className="pro-specs">
                    <div className="spec-item"><FaBed /> 3 Beds</div>
                    <div className="spec-item"><FaUser /> 2 Baths</div>
                    <div className="spec-item"><GiModernCity /> 1.2k Sqft</div>
                  </div>

                  <div className="pro-footer">
                    <div className="pro-price">
                      ₹{p.price.toLocaleString()} <span>/ month</span>
                    </div>
                    <div className="detail-btn">
                      <FaSearch size={18} />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </section>

      {/* ===== TRUST CENTER ===== */}
      <section id="about" className="section-trust">
        <div className="trust-content">
          <div className="trust-left">
            <motion.h2
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
            >
              The Most Trusted <br />Real Estate Partner
            </motion.h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '1.2rem', lineHeight: '1.8', marginBottom: '3rem' }}>
              We've spent years refining our platform to ensure that finding your dream home is as
              simple, safe, and transparent as possible.
            </p>
            <div style={{ display: 'flex', gap: '2rem' }}>
              <button className="btn-primary" onClick={() => navigate('/select-role')} style={{ padding: '1rem 3rem', borderRadius: '14px' }}>Get Started</button>
              <button className="btn-secondary" style={{ border: '1px solid var(--color-border)', padding: '1rem 3rem', borderRadius: '14px' }}>Learn More</button>
            </div>
          </div>

          <div className="trust-card-grid">
            {[
              { title: "100% Verified", desc: "Every property listing undergoes a rigorous manual verification check." },
              { title: "Zero Brokerage", desc: "Direct owner/agent interaction means no hidden middleman markups." },
              { title: "Secure Payments", desc: "Our integrated platform handles all rent transactions with bank-grade security." },
              { title: "24/7 Support", desc: "Our dedicated concierge team is always here to help you find your dream space." }
            ].map((item, i) => (
              <motion.div
                key={i}
                className="trust-pill"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }}
              >
                <h4>{item.title}</h4>
                <p>{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}


