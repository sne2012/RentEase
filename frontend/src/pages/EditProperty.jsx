import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { FaEdit, FaImage, FaMapMarkerAlt, FaCity, FaList, FaArrowLeft } from 'react-icons/fa';
import Navbar from '../components/Navbar';
import '../styles/Dashboard.css';

const EditProperty = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '', description: '', price: '', location: '', city: '',
        type: 'Apartment', amenities: '', images: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProperty = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`http://localhost:5000/api/properties/${id}`, {
                    headers: { 'x-auth-token': token }
                });
                const data = await res.json();
                if (res.ok) {
                    if (data.status === 'PENDING_REVIEW' || data.status === 'LIVE') {
                        toast.error("Property is currently under review or live and cannot be edited.");
                        navigate('/agent/dashboard');
                        return;
                    }
                    setFormData({
                        title: data.title || '', description: data.description || '',
                        price: data.price || '', location: data.location || '',
                        city: data.city || '', type: data.type || 'Apartment',
                        bhk: data.bhk || '', bathrooms: data.bathrooms || '',
                        furnishing: data.furnishing || 'Unfurnished', size: data.size || '',
                        amenities: Array.isArray(data.amenities) ? data.amenities.join(', ') : '',
                        images: []
                    });
                } else {
                    toast.error("Error fetching property");
                    navigate('/agent/dashboard');
                }
            } catch (err) { console.error(err); } finally { setLoading(false); }
        };
        fetchProperty();
    }, [id, navigate]);

    const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const onFileChange = (e) => setFormData({ ...formData, images: e.target.files });

    const onSubmit = async (e) => {
        e.preventDefault();
        const data = new FormData();
        Object.keys(formData).forEach(key => {
            if (key !== 'images') data.append(key, formData[key]);
        });
        if (formData.images && formData.images.length > 0) {
            for (let i = 0; i < formData.images.length; i++) {
                data.append('images', formData.images[i]);
            }
        }

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/properties/${id}`, {
                method: 'PUT', headers: { 'x-auth-token': token }, body: data
            });
            if (res.ok) {
                toast.success('Property Updated Successfully');
                navigate('/agent/dashboard');
            } else {
                const err = await res.json();
                toast.error('Error: ' + (err.msg || err.message || 'Unknown error'));
            }
        } catch (err) { console.error(err); toast.error('Server Error'); }
    };

    if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg)', color: 'var(--color-primary)', fontWeight: 600 }}>Loading Property Details...</div>;

    return (
        <div style={{ background: 'var(--color-bg)', minHeight: '100vh', paddingBottom: '40px' }}>
            <Navbar />
            <div className="container" style={{ paddingTop: '100px', display: 'flex', justifyContent: 'center' }}>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card"
                    style={{ maxWidth: '850px', width: '95%', padding: '2.5rem', margin: '0 auto' }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '2.5rem' }}>
                        <button onClick={() => navigate(-1)} style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)', width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--color-text-muted)', transition: 'all 0.2s' }}>
                            <FaArrowLeft />
                        </button>
                        <h2 style={{ color: 'var(--color-primary)', margin: 0, fontFamily: 'Poppins, sans-serif', fontSize: '1.75rem', fontWeight: 800 }}>Edit Property Listing</h2>
                    </div>

                    <form onSubmit={onSubmit} encType="multipart/form-data" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div className="form-group">
                            <label className="form-label">Property Title</label>
                            <input type="text" name="title" value={formData.title} onChange={onChange} required
                                className="form-control" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Detailed Description</label>
                            <textarea name="description" value={formData.description} onChange={onChange} required rows="5"
                                className="form-control" style={{ resize: 'vertical' }} />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                            <div className="form-group">
                                <label className="form-label">Rent Price (₹)</label>
                                <input type="number" name="price" value={formData.price} onChange={onChange} required
                                    className="form-control" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Property Type</label>
                                <select name="type" value={formData.type} onChange={onChange}
                                    className="form-control">
                                    <option value="Apartment">Apartment</option>
                                    <option value="PG / Hostel">PG / Hostel</option>
                                    <option value="Independent House">Independent House</option>
                                    <option value="Commercial">Commercial</option>
                                </select>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '20px' }}>
                            <div className="form-group">
                                <label className="form-label">BHK</label>
                                <input type="number" name="bhk" value={formData.bhk} onChange={onChange} required className="form-control" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Bathrooms</label>
                                <input type="number" name="bathrooms" value={formData.bathrooms} onChange={onChange} required className="form-control" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Size (sqft)</label>
                                <input type="number" name="size" value={formData.size} onChange={onChange} required className="form-control" />
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div className="form-group">
                                <label className="form-label">Furnishing</label>
                                <select name="furnishing" value={formData.furnishing} onChange={onChange} className="form-control">
                                    <option value="Unfurnished">Unfurnished</option>
                                    <option value="Semi-Furnished">Semi-Furnished</option>
                                    <option value="Furnished">Furnished</option>
                                    <option value="Fully Furnished">Fully Furnished</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">City</label>
                                <input type="text" name="city" value={formData.city} onChange={onChange} required
                                    className="form-control" />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Location / Area</label>
                            <input type="text" name="location" value={formData.location} onChange={onChange} required
                                className="form-control" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Amenities (comma separated)</label>
                            <input type="text" name="amenities" placeholder="e.g. WiFi, Parking, Gym" value={formData.amenities} onChange={onChange}
                                className="form-control" />
                        </div>

                        <div className="card-dashed" style={{ padding: '20px', borderRadius: '16px', border: '1.5px dashed var(--color-primary)', background: 'rgba(var(--color-primary-rgb), 0.05)' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px', color: 'var(--color-primary)', fontWeight: 700 }}>
                                <FaImage /> Add New Images
                            </label>
                            <input type="file" name="images" multiple onChange={onFileChange}
                                style={{ width: '100%', cursor: 'pointer' }} />
                            <p style={{ margin: '8px 0 0 0', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Old images will be kept unless you replace all or use an explicit delete.</p>
                        </div>

                        <button type="submit" className="btn-primary" style={{
                            width: '100%',
                            padding: '16px',
                            fontSize: '1.1rem',
                            marginTop: '1rem',
                            boxShadow: '0 8px 25px rgba(var(--color-primary-rgb), 0.2)'
                        }}>
                            Save Changes & Update
                        </button>
                    </form>
                </motion.div>
            </div>
        </div>
    );
};

export default EditProperty;

