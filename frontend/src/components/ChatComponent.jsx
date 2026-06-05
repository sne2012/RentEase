import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import { FaPaperPlane, FaTimes, FaComments } from "react-icons/fa";

const socket = io.connect("http://localhost:5000");

const ChatComponent = ({ currentUserId, receiverId, receiverName, onClose }) => {
    const [message, setMessage] = useState("");
    const [chatHistory, setChatHistory] = useState([]);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (currentUserId) {
            socket.emit("join_room", currentUserId);
        }

        // Fetch history
        const fetchHistory = async () => {
            if (!receiverId) return;
            try {
                const token = localStorage.getItem("token");
                const res = await fetch(`http://localhost:5000/api/chat/history/${receiverId}`, {
                    headers: { "x-auth-token": token }
                });
                const data = await res.json();
                setChatHistory(data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchHistory();

        // Listen for incoming messages
        socket.on("receive_message", (data) => {
            if (data.senderId === receiverId || data.senderId === currentUserId) {
                setChatHistory((prev) => [...prev, data]);
            }
        });

        return () => {
            socket.off("receive_message");
        };
    }, [currentUserId, receiverId]);

    // Scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [chatHistory]);

    const sendMessage = async (e) => {
        e.preventDefault();
        if (message !== "") {
            const messageData = {
                senderId: currentUserId,
                receiverId: receiverId,
                message: message,
                timestamp: new Date(),
            };

            await socket.emit("send_message", messageData);
            setChatHistory((list) => [...list, messageData]);
            setMessage("");
        }
    };

    return (
        <div style={{
            position: "fixed", bottom: "80px", right: "20px", width: "320px", height: "400px",
            background: "#fff", borderRadius: "12px", boxShadow: "0 5px 15px rgba(0,0,0,0.2)",
            display: "flex", flexDirection: "column", overflow: "hidden", zIndex: 1000
        }}>
            {/* Header */}
            <div style={{ padding: "10px", background: "#6c63ff", color: "white", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h4 style={{ margin: 0 }}>Chat with {receiverName}</h4>
                <FaTimes style={{ cursor: "pointer" }} onClick={onClose} />
            </div>

            {/* Body */}
            <div style={{ flex: 1, padding: "10px", overflowY: "auto", background: "#f3f4f6" }}>
                {chatHistory.map((msg, index) => {
                    const isMe = msg.senderId === currentUserId;
                    return (
                        <div key={index} style={{
                            display: "flex", justifyContent: isMe ? "flex-end" : "flex-start", marginBottom: "8px"
                        }}>
                            <div style={{
                                background: isMe ? "#6c63ff" : "#e5e7eb",
                                color: isMe ? "white" : "black",
                                padding: "8px 12px", borderRadius: "12px",
                                maxWidth: "70%", wordWrap: "break-word", fontSize: "0.9rem"
                            }}>
                                {msg.message}
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Footer */}
            <form onSubmit={sendMessage} style={{ display: "flex", padding: "10px", borderTop: "1px solid #ddd" }}>
                <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type a message..."
                    style={{ flex: 1, padding: "8px", borderRadius: "20px", border: "1px solid #ccc", marginRight: "8px", outline: "none" }}
                />
                <button type="submit" style={{ background: "none", border: "none", color: "#6c63ff", fontSize: "1.2rem", cursor: "pointer" }}>
                    <FaPaperPlane />
                </button>
            </form>
        </div>
    );
};

export default ChatComponent;
