import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import DashboardWrapper from "../components/DashboardWrapper";
import ProfessionalChat from "../components/ProfessionalChat";
import { FaArrowLeft } from "react-icons/fa";

const ChatPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const query = new URLSearchParams(location.search);
    const recipientId = query.get("recipient");
    const propertyId = query.get("propertyId");
    const passedName = query.get("name");

    const [recipient, setRecipient] = useState(null);
    const [loading, setLoading] = useState(true);
    const myId = localStorage.getItem("userId");
    const myRole = localStorage.getItem("role");

    useEffect(() => {
        if (!recipientId) {
            setLoading(false);
            return;
        }

        const fetchRecipient = async () => {
            try {
                const token = localStorage.getItem("token");

                // Construct roomId based on context
                const ids = [myId, recipientId].sort();
                const roomId = propertyId
                    ? `prop_${propertyId}_u1_${ids[0]}_u2_${ids[1]}`
                    : `chat_u1_${ids[0]}_u2_${ids[1]}`;

                // Try to find recipient details
                const res = await fetch("http://localhost:5000/api/chat/contacts", {
                    headers: { "x-auth-token": token }
                });
                const contacts = await res.json();
                let found = Array.isArray(contacts) ? contacts.find(c => c._id === recipientId) : null;

                if (!found) {
                    const mRes = await fetch("http://localhost:5000/api/chat/management-rooms", {
                        headers: { "x-auth-token": token }
                    });
                    const management = await mRes.json();
                    found = Array.isArray(management) ? management.find(c => c._id === recipientId) : null;
                }

                if (found) {
                    setRecipient({ ...found, roomId, propertyId: propertyId || found.propertyId });
                } else {
                    // Fetch user details from new endpoint if not in recent lists
                    const uRes = await fetch(`http://localhost:5000/api/users/${recipientId}`, {
                        headers: { "x-auth-token": token }
                    });
                    const userData = await uRes.json();

                    setRecipient({
                        _id: recipientId,
                        username: userData.username || passedName || "Chat Participant",
                        role: userData.role || "User",
                        roomId,
                        propertyId
                    });
                }
            } catch (err) {
                console.error(err);
                // Last ditch fallback
                const ids = [myId, recipientId].sort();
                setRecipient({
                    _id: recipientId,
                    username: passedName || "Chat Participant",
                    roomId: propertyId
                        ? `prop_${propertyId}_u1_${ids[0]}_u2_${ids[1]}`
                        : `chat_u1_${ids[0]}_u2_${ids[1]}`,
                    propertyId
                });
            } finally {
                setLoading(false);
            }
        };

        fetchRecipient();
    }, [recipientId, myId, propertyId, passedName]);

    if (!myId) return <div style={{ padding: '50px', textAlign: 'center' }}>Please login to continue.</div>;

    return (
        <DashboardWrapper role={myRole || "tenant"}>
            <div className="animate-fade-up" style={{ height: "calc(100vh - 150px)", display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "15px", marginBottom: "20px" }}>
                    <button onClick={() => navigate(-1)} className="theme-toggle-btn" style={{ width: '40px', height: '40px' }}>
                        <FaArrowLeft />
                    </button>
                    <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>
                        Chat {recipient ? `with ${recipient.username}` : ""}
                    </h2>
                </div>

                <div className="royal-glass-card" style={{ flex: 1, padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                    {loading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                            <div className="loader" style={{ width: '40px', height: '40px', border: '4px solid rgba(var(--color-primary-rgb), 0.1)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                        </div>
                    ) : recipient ? (
                        <ProfessionalChat myId={myId} contact={recipient} />
                    ) : (
                        <div style={{ padding: "40px", textAlign: "center" }}>
                            <h3>No contact selected</h3>
                            <p>Please select a contact from your dashboard to start chatting.</p>
                        </div>
                    )}
                </div>
            </div>
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </DashboardWrapper>
    );
};

export default ChatPage;
