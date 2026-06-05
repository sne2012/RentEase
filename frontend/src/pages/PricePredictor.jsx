import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaCalculator, FaHome, FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import '../styles/Dashboard.css';

const PricePredictor = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        bhk: '',
        size: '',
        location: 'City Center'
    });
    const [prediction, setPrediction] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('http://localhost:5000/api/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            setPrediction(data.estimatedPrice);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ background: 'var(--color-bg)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', top: '30px', left: '30px' }}>
                <button
                    onClick={() => navigate('/')}
                    style={{
                        background: 'var(--color-surface)',
                        border: '1px solid var(--color-border)',
                        color: 'var(--color-text-muted)',
                        padding: '10px 20px',
                        borderRadius: '100px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontWeight: 600,
                        boxShadow: 'var(--shadow-sm)'
                    }}
                >
                    <FaArrowLeft /> Back to Home
                </button>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card"
                style={{ width: '100%', maxWidth: '450px', padding: '2.5rem' }}
            >
                <h2 style={{ textAlign: 'center', marginBottom: '2rem', color: 'var(--color-primary)', fontFamily: 'Poppins', fontWeight: 700 }}>
                    <FaCalculator size={24} style={{ marginRight: '12px', verticalAlign: 'middle' }} />
                    AI Rent Predictor
                </h2>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div className="form-group">
                        <label className="form-label">Bedrooms (BHK)</label>
                        <input name="bhk" type="number" placeholder="e.g. 2" required onChange={handleChange} className="form-control" />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Size (Sq Ft)</label>
                        <input name="size" type="number" placeholder="e.g. 900" required onChange={handleChange} className="form-control" />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Location Type</label>
                        <select name="location" onChange={handleChange} className="form-control">
                            <option value="City Center">City Center</option>
                            <option value="Suburbs">Suburbs</option>
                            <option value="Outskirts">Outskirts</option>
                        </select>
                    </div>

                    <button type="submit" className="btn-primary" disabled={loading} style={{
                        marginTop: '10px',
                        width: '100%',
                        fontSize: '1rem',
                        boxShadow: '0 4px 15px rgba(var(--color-primary-rgb), 0.3)'
                    }}>
                        {loading ? 'Analyzing Data...' : 'Predict AI Rent'}
                    </button>
                </form>

                {prediction && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{ marginTop: '25px', padding: '20px', background: 'rgba(var(--color-primary-rgb), 0.05)', borderRadius: '16px', textAlign: 'center', border: '1.5px dashed var(--color-primary)' }}
                    >
                        <h4 style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Estimated Monthly Rent</h4>
                        <h2 style={{ margin: '10px 0 0 0', color: 'var(--color-primary)', fontSize: '2.5rem', fontWeight: 800 }}>₹ {prediction.toLocaleString()}</h2>
                    </motion.div>
                )}
            </motion.div>
        </div>
    );
};

export default PricePredictor;

