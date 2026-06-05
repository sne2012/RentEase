import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaRobot, FaPaperPlane, FaTimes, FaHome, FaCalculator, FaQuestionCircle, FaMapMarkerAlt, FaRupeeSign } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';


const RentEaseChatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { text: "Hello! I'm your RentEase AI Assistant. 🤖\nAsk me to 'Predict rent for 2BHK in Andheri' or 'Show flats in Bandra'.", sender: 'bot' }
    ]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const bottomRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping, isOpen]);

    // Visibility Logic: Global
    // if (!token && !role) return null; // Uncomment if auth required
    // if (location.pathname === '/admin/login') return null; // Example exclusion

    const sendMessage = async (e) => {
        e?.preventDefault();
        if (!input.trim()) return;

        const userMsg = { text: input, sender: 'user' };
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setIsTyping(true);

        try {
            const res = await fetch('http://localhost:5000/api/chatbot/message', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: userMsg.text,
                    history: messages // Send previous messages for context
                })
            });
            const data = await res.json();

            setIsTyping(false);

            // Handle Bot Response
            if (data.reply) {
                setMessages(prev => [...prev, {
                    text: data.reply,
                    sender: 'bot',
                    type: data.type,
                    data: data.data // Property list etc.
                }]);
            }

        } catch (error) {
            console.error(error);
            setIsTyping(false);
            setMessages(prev => [...prev, { text: "Oops! My brain froze. Please try again.", sender: 'bot' }]);
        }
    };

    const handleQuickAction = (action) => {
        let prompt = "";
        switch (action) {
            case 'predict': prompt = "How much is the rent for 1BHK in Andheri?"; break;
            case 'search': prompt = "Show me apartments in Bandra"; break;
            case 'faq': prompt = "How can I register?"; break;
            default: return;
        }
        setInput(prompt);
        // Optional: Auto submit? No, let user edit.
    };

    return (
        <div style={{ position: 'fixed', bottom: '30px', left: '30px', zIndex: 9999 }}>

            {/* Toggle Button */}
            <AnimatePresence>
                {!isOpen && (
                    <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setIsOpen(true)}
                        style={toggleButtonStyle}
                    >
                        <FaRobot style={{ fontSize: '1.5rem' }} />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 50, scale: 0.9 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        style={chatWindowStyle}
                    >
                        {/* Header */}
                        <div style={headerStyle}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={statusDotStyle} />
                                <span style={{ fontWeight: 'bold', fontSize: '1.1rem', letterSpacing: '0.5px' }}>RentEase AI</span>
                            </div>
                            <FaTimes onClick={() => setIsOpen(false)} style={{ cursor: 'pointer', opacity: 0.8 }} />
                        </div>

                        {/* Messages */}
                        <div style={messageContainerStyle}>
                            {messages.map((msg, idx) => (
                                <div key={idx} style={{ alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                                    <div style={messageStyle(msg.sender)}>
                                        {msg.text}
                                    </div>

                                    {/* Rich Content: Property List */}
                                    {msg.type === 'property_list' && msg.data && (
                                        <div style={propertyScrollStyle}>
                                            {msg.data.map(prop => (
                                                <div key={prop._id}
                                                    className="glass-card property-card"
                                                    style={propertyCardStyle}
                                                    onClick={() => { setIsOpen(false); navigate(`/properties/${prop._id}`); }}
                                                >
                                                    <div style={{ position: 'relative' }}>
                                                        <img
                                                            src={prop.images && prop.images[0] ? (prop.images[0].startsWith('http') ? prop.images[0] : `http://localhost:5000${prop.images[0]}`) : '/images/house.jpg'}
                                                            alt=""
                                                            style={propImgStyle}
                                                        />
                                                        <div className="badge badge-success" style={badgeStyle}>{prop.type || 'Flat'}</div>
                                                    </div>
                                                    <div style={{ padding: '1.2rem' }}>
                                                        <h4 style={propTitleStyle}>{prop.title}</h4>
                                                        <div style={propLocStyle}><FaMapMarkerAlt className="text-primary" style={{ marginRight: '6px' }} /> {prop.location}, {prop.city}</div>

                                                        <div style={propFooterStyle}>
                                                            <div style={propPriceStyle}>
                                                                <FaRupeeSign size={14} /> {prop.price?.toLocaleString()}
                                                                <span style={{ fontSize: '0.75rem', fontWeight: '500', opacity: 0.7, marginLeft: '4px' }}>/mo</span>
                                                            </div>
                                                            <div style={propDetailsLinkStyle}>DETAILS →</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}

                            {isTyping && (
                                <div style={{ alignSelf: 'flex-start' }}>
                                    <motion.div
                                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                        style={typingStyle}
                                    >
                                        Thinking...
                                    </motion.div>
                                </div>
                            )}
                            <div ref={bottomRef} />
                        </div>

                        {/* Quick Actions (Pills) */}
                        <div style={quickActionsStyle}>
                            <div style={pillStyle} onClick={() => handleQuickAction('predict')}><FaCalculator /> Predict Rent</div>
                            <div style={pillStyle} onClick={() => handleQuickAction('search')}><FaHome /> Find Home</div>
                            <div style={pillStyle} onClick={() => handleQuickAction('faq')}><FaQuestionCircle /> Help</div>
                        </div>

                        {/* Input */}
                        <form onSubmit={sendMessage} style={inputContainerStyle}>
                            <input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Ask anything..."
                                style={inputStyle}
                            />
                            <button type="submit" style={sendButtonStyle}>
                                <FaPaperPlane />
                            </button>
                        </form>

                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// --- Styles (CSS-in-JS for encapsulation) ---
const toggleButtonStyle = {
    width: '60px', height: '60px', borderRadius: '50%',
    background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', // Royal Gradient
    color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center',
    cursor: 'pointer', boxShadow: '0 8px 16px rgba(var(--color-primary-rgb), 0.4)',
    border: '2px solid rgba(255, 255, 255, 0.2)'
};

const chatWindowStyle = {
    width: '380px', height: '600px', maxHeight: '80vh',
    background: 'var(--color-surface)',
    backdropFilter: 'blur(30px)',
    borderRadius: '24px', boxShadow: 'var(--shadow-2xl)',
    display: 'flex', flexDirection: 'column', overflow: 'hidden',
    border: '1px solid var(--glass-border)'
};

const headerStyle = {
    padding: '20px', background: 'var(--color-primary)',
    color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
};

const statusDotStyle = {
    width: '10px', height: '10px', background: 'var(--color-success)', borderRadius: '50%',
    boxShadow: '0 0 5px var(--color-success)'
};

const messageContainerStyle = {
    flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column',
    gap: '15px', background: 'var(--color-bg)'
};

const messageStyle = (sender) => ({
    padding: '12px 18px', borderRadius: '18px',
    background: sender === 'user' ? 'var(--color-primary)' : 'var(--color-surface)',
    color: sender === 'user' ? 'white' : 'var(--color-text-main)',
    boxShadow: 'var(--shadow-sm)',
    borderBottomRightRadius: sender === 'user' ? '4px' : '18px',
    borderBottomLeftRadius: sender === 'bot' ? '4px' : '18px',
    maxWidth: '100%', wordWrap: 'break-word', fontSize: '0.95rem',
    border: sender === 'bot' ? '1px solid var(--glass-border)' : 'none'
});

const typingStyle = {
    padding: '8px 15px', background: 'rgba(var(--color-primary-rgb), 0.05)', borderRadius: '15px',
    fontSize: '0.8rem', color: 'var(--color-text-muted)', fontStyle: 'italic'
};

const inputContainerStyle = {
    padding: '15px', background: 'var(--color-surface)', borderTop: '1px solid var(--glass-border)',
    display: 'flex', alignItems: 'center', gap: '10px'
};

const inputStyle = {
    flex: 1, padding: '12px 15px', borderRadius: '25px', border: '1px solid var(--glass-border)',
    outline: 'none', fontSize: '0.95rem', background: 'var(--color-bg)', color: 'var(--color-text-main)'
};

const sendButtonStyle = {
    background: 'var(--color-primary)', color: 'white', width: '40px', height: '40px',
    borderRadius: '50%', border: 'none', cursor: 'pointer',
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    transition: 'transform 0.2s', boxShadow: '0 4px 10px rgba(var(--color-primary-rgb), 0.3)'
};

const quickActionsStyle = {
    display: 'flex', gap: '8px', padding: '10px 15px', overflowX: 'auto',
    background: 'var(--color-surface)', borderTop: '1px solid var(--glass-border)'
};

const pillStyle = {
    padding: '6px 12px', background: 'var(--color-bg)', borderRadius: '20px',
    fontSize: '0.75rem', cursor: 'pointer', whiteSpace: 'nowrap',
    border: '1px solid var(--glass-border)', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '5px',
    transition: 'background 0.2s'
};

const propertyScrollStyle = {
    display: 'flex', gap: '15px', marginTop: '12px', overflowX: 'auto', paddingBottom: '15px',
    scrollbarWidth: 'none', msOverflowStyle: 'none'
};

const propertyCardStyle = {
    minWidth: '260px', borderRadius: '16px', overflow: 'hidden',
    cursor: 'pointer', flexShrink: 0, transition: 'all 0.3s ease',
    border: 'none', padding: 0, background: 'var(--color-surface)'
};

const propImgStyle = { width: '100%', height: '140px', objectFit: 'cover' };

const badgeStyle = {
    position: 'absolute', top: '10px', right: '10px',
    backdropFilter: 'blur(8px)', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
};

const propTitleStyle = {
    fontWeight: '700', fontSize: '1rem', color: 'var(--color-text-main)',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: '0.5rem',
    padding: 0
};

const propLocStyle = {
    fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', marginBottom: '1rem', fontWeight: 500
};

const propFooterStyle = {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    borderTop: '1px solid var(--color-border)', paddingTop: '0.8rem', marginTop: 'auto'
};

const propPriceStyle = {
    display: 'flex', alignItems: 'center', fontWeight: '800', color: 'var(--color-text-main)', fontSize: '1.1rem'
};

const propDetailsLinkStyle = {
    fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: '700', letterSpacing: '0.5px'
};

export default RentEaseChatbot;
