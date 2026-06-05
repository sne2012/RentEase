import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { FaBuilding, FaMapMarkerAlt, FaCity, FaList, FaArrowLeft, FaPlus, FaRobot, FaCheckCircle } from 'react-icons/fa';
import Navbar from '../components/Navbar';
import '../styles/Auth.css';
import '../styles/Dashboard.css';

const AddProperty = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        price: '',
        location: '',
        city: '',
        type: 'Apartment',
        amenities: [],
        image: null,
        agentId: '',
        bhk: '',
        bathrooms: '',
        furnishing: 'Unfurnished',
        size: ''
    });
    const [agents, setAgents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [predicting, setPredicting] = useState(false);
    const [predictedRent, setPredictedRent] = useState(null);
    const [priceRange, setPriceRange] = useState(null);

    const role = localStorage.getItem('role');

    // Predefined Amenities for checkboxes
    const amenitiesList = [
        "Parking", "Wifi", "AC", "Power Backup", "Security", "Gym", "Swimming Pool", "Lift"
    ];

    useEffect(() => {
        if (role === 'owner') {
            const fetchAgents = async () => {
                try {
                    const token = localStorage.getItem('token');
                    const res = await fetch('http://localhost:5000/api/users/agents', { headers: { 'x-auth-token': token } });
                    const data = await res.json();
                    if (Array.isArray(data)) setAgents(data);
                } catch (e) { console.error(e); }
            };
            fetchAgents();
        }
    }, [role]);

    const handleChange = (e) => {
        if (e.target.name === 'image') {
            setFormData({ ...formData, image: e.target.files[0] });
        } else {
            setFormData({ ...formData, [e.target.name]: e.target.value });
        }
    };

    const handleAmenityChange = (amenity) => {
        setFormData(prev => {
            const newAmenities = prev.amenities.includes(amenity)
                ? prev.amenities.filter(a => a !== amenity)
                : [...prev.amenities, amenity];
            return { ...prev, amenities: newAmenities };
        });
    };

    const handlePredictRent = async () => {
        if (!formData.size || !formData.location || !formData.bhk) {
            return toast.error("Please fill Size, BHK & Location for prediction");
        }

        setPredicting(true);
        try {
            const payload = {
                size: formData.size,
                location: formData.location, // Ideally this matches CSV location names but passing raw text for now
                bhk: formData.bhk,
                bathrooms: formData.bathrooms || 1,
                furnishing: formData.furnishing,
                amenities: formData.amenities, // backend handles array length
                type: formData.type
            };

            const res = await fetch('http://localhost:5000/api/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (res.ok) {
                setPredictedRent(data.estimatedPrice);
                setPriceRange(data.priceRange);
                toast.success("Rent Predicted Successfully!");
            } else {
                toast.error(data.msg || "Prediction failed");
            }
        } catch (error) {
            console.error(error);
            toast.error("AI Service Error");
        } finally {
            setPredicting(false);
        }
    };

    const applyPrediction = () => {
        if (predictedRent) {
            setFormData({ ...formData, price: predictedRent });
            toast.success("Applied AI Suggested Rent");
            setPredictedRent(null); // Clear suggestion after applying
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (role === 'owner' && !formData.agentId) {
            return toast.error("Please assign an agent to this property");
        }

        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const data = new FormData();
            Object.keys(formData).forEach(key => {
                if (key === 'amenities') {
                    data.append('amenities', formData.amenities.join(','));
                } else if (key === 'image') {
                    if (formData.image) data.append('images', formData.image);
                } else {
                    data.append(key, formData[key]);
                }
            });

            const res = await fetch('http://localhost:5000/api/properties', {
                method: 'POST',
                headers: {
                    'x-auth-token': token
                },
                body: data
            });

            if (res.ok) {
                toast.success('Property Listed Successfully!');
                navigate(role === 'owner' ? '/owner/dashboard' : '/agent/dashboard');
            } else {
                const data = await res.json();
                toast.error(data.msg || 'Failed to list property');
            }
        } catch (err) {
            console.error(err);
            toast.error('Server Error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ background: 'var(--color-bg)', minHeight: '100vh', paddingBottom: '40px' }}>
            <Navbar />
            <div style={{ paddingTop: '100px', display: 'flex', justifyContent: 'center' }}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-card"
                    style={{ maxWidth: '900px', width: '95%', padding: '3rem', margin: '0 auto' }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '3rem' }}>
                        <button onClick={() => navigate(-1)} className="btn-outline-danger" style={{ width: '45px', height: '45px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                            <FaArrowLeft />
                        </button>
                        <h2 style={{ color: 'var(--color-primary)', margin: 0, fontFamily: 'Poppins, sans-serif', fontSize: '2rem', fontWeight: 800 }}>List New Property</h2>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {/* Basic Info */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px', marginBottom: '20px' }}>
                            <div className="form-group">
                                <label className="form-label">Property Title</label>
                                <input name="title" placeholder="e.g. Luxury 2BHK Apartment" required onChange={handleChange} className="form-control" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Property Type</label>
                                <select name="type" onChange={handleChange} value={formData.type} className="form-control">
                                    <option value="Apartment">Apartment</option>
                                    <option value="PG / Hostel">PG / Hostel</option>
                                    <option value="Independent House">Independent House</option>
                                    <option value="Commercial">Commercial</option>
                                </select>
                            </div>
                        </div>

                        {/* Detailed Specs for AI */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', marginBottom: '20px' }}>
                            <div className="form-group">
                                <label className="form-label">BHK</label>
                                <input name="bhk" type="number" placeholder="2" required onChange={handleChange} className="form-control" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Bathrooms</label>
                                <input name="bathrooms" type="number" placeholder="2" required onChange={handleChange} className="form-control" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Size (sqft)</label>
                                <input name="size" type="number" placeholder="1200" required onChange={handleChange} className="form-control" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Furnishing</label>
                                <select name="furnishing" onChange={handleChange} value={formData.furnishing} className="form-control">
                                    <option value="Unfurnished">Unfurnished</option>
                                    <option value="Semi-Furnished">Semi-Furnished</option>
                                    <option value="Furnished">Furnished</option>
                                    <option value="Fully Furnished">Fully Furnished</option>
                                </select>
                            </div>
                        </div>

                        {/* Location */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px', marginBottom: '20px' }}>
                            <div className="form-group">
                                <label className="form-label">Location / Area</label>
                                <input name="location" placeholder="e.g. Bandra West (Matches dataset helps AI)" required onChange={handleChange} className="form-control" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">City</label>
                                <input name="city" placeholder="e.g. Mumbai" required onChange={handleChange} className="form-control" />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description</label>
                            <textarea
                                name="description"
                                placeholder="Describe the property highlights..."
                                required
                                onChange={handleChange}
                                className="form-control"
                                style={{ minHeight: '100px', resize: 'vertical' }}
                            />
                        </div>

                        {/* Amenities Checkboxes */}
                        <div className="form-group" style={{ marginBottom: '25px' }}>
                            <label className="form-label">Amenities</label>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '10px' }}>
                                {amenitiesList.map(amenity => (
                                    <label key={amenity} style={{
                                        display: 'flex', alignItems: 'center', gap: '10px',
                                        padding: '10px', background: 'var(--color-bg)',
                                        borderRadius: '8px', border: '1px solid var(--color-border)', cursor: 'pointer'
                                    }}>
                                        <input
                                            type="checkbox"
                                            checked={formData.amenities.includes(amenity)}
                                            onChange={() => handleAmenityChange(amenity)}
                                            style={{ accentColor: 'var(--color-primary)' }}
                                        />
                                        <span style={{ fontSize: '0.9rem', color: 'var(--color-text-primary)' }}>{amenity}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Rent + AI Predictor */}
                        <div style={{ background: 'rgba(var(--color-primary-rgb), 0.04)', padding: '25px', borderRadius: '18px', border: '1px dashed var(--color-primary)', marginBottom: '30px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                                <label className="form-label" style={{ margin: 0 }}>Monthly Rent (₹)</label>
                                <button type="button" onClick={handlePredictRent} disabled={predicting} style={{
                                    background: 'var(--color-primary)', color: '#fff', border: 'none',
                                    padding: '8px 16px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600,
                                    display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer'
                                }}>
                                    <FaRobot /> {predicting ? 'Analyzing...' : 'Predict AI Rent'}
                                </button>
                            </div>

                            <input
                                name="price"
                                type="number"
                                placeholder="Enter Rent Amount"
                                required
                                value={formData.price}
                                onChange={handleChange}
                                className="form-control"
                                style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-primary)' }}
                            />

                            {predictedRent && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    style={{ marginTop: '15px', padding: '15px', background: '#fff', borderRadius: '12px', border: '1px solid #e1e1e1', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                                >
                                    <div>
                                        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>AI Suggested Range: <b style={{ color: 'var(--color-text-primary)' }}>{priceRange}</b></p>
                                        <p style={{ margin: '5px 0 0', fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                                            ₹ {predictedRent.toLocaleString()}
                                        </p>
                                    </div>
                                    <button type="button" onClick={applyPrediction} style={{
                                        background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', border: 'none',
                                        padding: '8px 16px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer'
                                    }}>
                                        Apply <FaCheckCircle style={{ marginLeft: '5px' }} />
                                    </button>
                                </motion.div>
                            )}
                        </div>

                        {role === 'owner' && (
                            <div className="form-group" style={{ padding: '20px', background: 'var(--color-surface)', borderRadius: '16px', border: '1px solid var(--color-border)', marginBottom: '20px' }}>
                                <label className="form-label" style={{ color: 'var(--color-primary)' }}>Assign Agent for Management</label>
                                <select name="agentId" required onChange={handleChange} className="form-control">
                                    {agents.length > 0 ? (
                                        <>
                                            <option value="">Select an Agent...</option>
                                            {agents.map(agent => (
                                                <option key={agent._id} value={agent._id}>
                                                    {agent.username} ({agent.email})
                                                </option>
                                            ))}
                                        </>
                                    ) : (
                                        <option value="">No active agents available - Please wait for admin approval</option>
                                    )}
                                </select>
                                <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '8px', marginBottom: 0 }}>
                                    {agents.length === 0 ? "⚠️ You cannot list a property without an active agent. Please contact support." : "Required: Agents handle verification and tenant coordination."}
                                </p>
                            </div>
                        )}

                        <div className="card-dashed" style={{ padding: '30px', borderRadius: '18px', marginBottom: '2rem' }}>
                            <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', cursor: 'pointer', color: 'var(--color-primary)' }}>
                                <FaPlus size={30} />
                                <span style={{ fontWeight: 700 }}>Upload Property Photos</span>
                                <input type="file" name="image" accept="image/*" onChange={handleChange} style={{ display: 'none' }} />
                                <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{formData.image ? formData.image.name : 'Click to select high-quality images'}</span>
                            </label>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="btn-primary"
                            disabled={loading}
                            style={{
                                width: '100%',
                                padding: '18px',
                                fontSize: '1.1rem',
                                boxShadow: '0 10px 30px rgba(var(--color-primary-rgb), 0.3)'
                            }}
                        >
                            {loading ? 'Submitting Listing...' : 'List Property Successfully'}
                        </motion.button>
                    </form>
                </motion.div>
            </div>
        </div>
    );
};

export default AddProperty;

