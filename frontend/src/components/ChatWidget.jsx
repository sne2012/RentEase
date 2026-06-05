import React, { useState, useEffect } from "react";
import { FaComments, FaTimes, FaArrowLeft, FaUsers } from "react-icons/fa";
import { useSocket } from "../context/SocketContext";
import ProfessionalChat from "./ProfessionalChat";

const ChatWidget = ({ autoStart }) => {
    const { socket } = useSocket();
    const [isOpen, setIsOpen] = useState(false);
    const [view, setView] = useState("list"); // list | chat
    const [activeContact, setActiveContact] = useState(null);
    const [contacts, setContacts] = useState([]);
    const [myId, setMyId] = useState(null);
    const [hasUnread, setHasUnread] = useState(false);

    // Listen for notifications
    useEffect(() => {
        if (!socket) return;

        const handleNotification = (data) => {
            // Only set unread if widget is closed or on a different view than the message's room
            if (!isOpen || (activeContact && data.roomId !== activeContact.roomId)) {
                setHasUnread(true);
            }
        };

        socket.on("new_notification", handleNotification);
        return () => socket.off("new_notification", handleNotification);
    }, [socket, activeContact, isOpen]);

    // Clear unread when opening
    useEffect(() => {
        if (isOpen) setHasUnread(false);
    }, [isOpen]);

    // Auto-start chat if requested via prop or localStorage
    useEffect(() => {
        const startChat = autoStart || JSON.parse(localStorage.getItem('startChat'));

        if (startChat && socket && myId) {
            setIsOpen(true);
            const ids = [myId, startChat.receiverId].sort();
            const contact = {
                _id: startChat.receiverId,
                username: startChat.name || 'Agent',
                role: 'Agent',
                propertyId: startChat.propertyId,
                roomId: startChat.propertyId
                    ? `prop_${startChat.propertyId}_u1_${ids[0]}_u2_${ids[1]}`
                    : `chat_u1_${ids[0]}_u2_${ids[1]}`
            };
            setActiveContact(contact);
            setView("chat");

            // Clear from localStorage if it was there
            if (!autoStart) {
                localStorage.removeItem('startChat');
            }
        }
    }, [autoStart, socket, myId]);

    useEffect(() => {
        const token = localStorage.getItem("token");
        const role = localStorage.getItem("role");
        const storedId = localStorage.getItem("userId");
        if (storedId) setMyId(storedId);

        if (token) {
            if (!storedId) {
                try {
                    const payload = JSON.parse(atob(token.split('.')[1]));
                    setMyId(payload.id);
                } catch (e) { }
            }
            fetchContacts(token, role);
        }
    }, [isOpen]);

    const fetchContacts = async (token, role) => {
        try {
            // Fetch direct contacts
            const res = await fetch("http://localhost:5000/api/chat/contacts", {
                headers: { "x-auth-token": token }
            });
            const direct = await res.json();

            // Fetch management rooms if staff
            let management = [];
            if (['admin', 'agent', 'owner'].includes(role)) {
                const mRes = await fetch("http://localhost:5000/api/chat/management-rooms", {
                    headers: { "x-auth-token": token }
                });
                management = await mRes.json();
            }

            setContacts([...management, ...(Array.isArray(direct) ? direct : [])]);
        } catch (err) { console.error(err); }
    };

    const handleContactSelect = (contact) => {
        // roomId is already provided by management-rooms API or should be generated for direct chats
        if (!contact.roomId) {
            const ids = [myId, contact._id].sort();
            contact.roomId = contact.propertyId
                ? `prop_${contact.propertyId}_u1_${ids[0]}_u2_${ids[1]}`
                : `chat_u1_${ids[0]}_u2_${ids[1]}`;
        }
        setActiveContact({ ...contact });
        setView("chat");
    };

    const handleBack = () => {
        setActiveContact(null);
        setView("list");
    };

    if (!myId) return null; // Don't show if not logged in

    return (
        <>
            {/* Floating Bubble */}
            <div
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    position: "fixed", bottom: "20px", right: "20px",
                    width: "60px", height: "60px", borderRadius: "50%",
                    background: "var(--color-primary)", color: "white",
                    display: "flex", justifyContent: "center", alignItems: "center",
                    cursor: "pointer", boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
                    zIndex: 2000, transition: "transform 0.2s"
                }}
            >
                {isOpen ? <FaTimes size={24} /> : (
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <FaComments size={24} />
                        {hasUnread && (
                            <div style={{
                                position: 'absolute', top: '-10px', right: '-10px',
                                width: '12px', height: '12px', background: '#f87171',
                                borderRadius: '50%', border: '2px solid white',
                                boxShadow: '0 0 10px rgba(248,113,113,0.5)'
                            }} />
                        )}
                    </div>
                )}
            </div>

            {/* Chat Window */}
            {isOpen && (
                <div style={{
                    position: "fixed", bottom: "90px", right: "20px",
                    width: "350px", height: "500px",
                    background: "var(--color-surface)", borderRadius: "16px",
                    boxShadow: "var(--shadow-lg)",
                    display: "flex", flexDirection: "column",
                    overflow: "hidden", zIndex: 2000,
                    border: "1px solid var(--glass-border)"
                }}>
                    {/* Header */}
                    <div style={{ padding: "1.25rem", background: "var(--color-primary)", color: "white", display: "flex", alignItems: "center", boxShadow: "0 4px 12px rgba(85, 173, 155, 0.2)" }}>
                        {view === "chat" && (
                            <FaArrowLeft onClick={handleBack} style={{ cursor: "pointer", marginRight: "12px", fontSize: "1.1rem" }} />
                        )}
                        <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700, fontFamily: 'Poppins' }}>{view === "chat" ? activeContact?.username : "Messages"}</h3>
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1, overflowY: "auto", background: "var(--color-bg)" }}>
                        {view === "list" ? (
                            contacts.length === 0 ? <p style={{ padding: "20px", textAlign: "center", color: "#666" }}>No conversations yet.</p> : (
                                <div style={{ display: "flex", flexDirection: "column" }}>
                                    {contacts.map(c => (
                                        <div key={c._id} onClick={() => handleContactSelect(c)} style={{
                                            padding: "15px", borderBottom: "1px solid var(--color-border)", cursor: "pointer",
                                            display: "flex", alignItems: "center", transition: "background 0.2s"
                                        }}
                                            onMouseEnter={(e) => e.target.style.background = "rgba(var(--color-primary-rgb), 0.05)"}
                                            onMouseLeave={(e) => e.target.style.background = "transparent"}
                                        >
                                            <div style={{
                                                width: "40px", height: "40px", borderRadius: "50%",
                                                background: c.isGroup ? "rgba(var(--color-primary-rgb), 0.1)" : "var(--color-surface)",
                                                display: "flex", justifyContent: "center", alignItems: "center",
                                                marginRight: "15px", color: c.isGroup ? "var(--color-primary)" : "var(--color-text-muted)",
                                                border: "1px solid var(--glass-border)"
                                            }}>
                                                {c.isGroup ? <FaUsers /> : <span style={{ fontWeight: 'bold' }}>{c.username[0].toUpperCase()}</span>}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: "600", color: "var(--color-text-main)", fontSize: '0.95rem' }}>{c.username}</div>
                                                <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    {c.isGroup && <span style={{ background: 'rgba(var(--color-success-rgb), 0.1)', color: 'var(--color-success)', padding: '1px 4px', borderRadius: '4px', fontSize: '0.65rem' }}>GROUP</span>}
                                                    {c.role}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )
                        ) : (
                            <div style={{ height: "100%" }}>
                                <ProfessionalChat
                                    myId={myId}
                                    contact={activeContact}
                                />
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
};

export default ChatWidget;
