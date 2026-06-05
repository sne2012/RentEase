import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaReply, FaSmile, FaCheckDouble, FaTrash, FaPaperPlane, FaThumbtack, FaBullseye } from "react-icons/fa";
import { useSocket } from "../context/SocketContext";

const ProfessionalChat = ({ myId, contact }) => {
    const { socket } = useSocket();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [replyingTo, setReplyingTo] = useState(null);
    const [isTyping, setIsTyping] = useState(false);
    const [typingUser, setTypingUser] = useState(null);
    const [pinnedMsg, setPinnedMsg] = useState(null);
    const [dealClosed, setDealClosed] = useState(false);
    const [propertyInfo, setPropertyInfo] = useState(null);
    const [showMentions, setShowMentions] = useState(false);
    const bottomRef = useRef(null);
    const typingTimeoutRef = useRef(null);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const token = localStorage.getItem("token");
                const res = await fetch(`http://localhost:5000/api/chat/history/${contact._id}?roomId=${contact.roomId}`, {
                    headers: { "x-auth-token": token },
                });
                const data = await res.json();
                if (Array.isArray(data)) {
                    setMessages(data);
                    const pinned = data.find(m => m.isPinned);
                    if (pinned) setPinnedMsg(pinned);
                }

                // Mark messages as read
                const unreadIds = data.filter(m => !m.readBy?.some(r => r.userId === myId)).map(m => m._id);
                if (unreadIds.length > 0) {
                    socket.emit("mark_as_read", { messageIds: unreadIds, userId: myId, roomId: contact.roomId });
                }

                if (contact.propertyId) {
                    const pRes = await fetch(`http://localhost:5000/api/properties/${contact.propertyId}`, {
                        headers: { "x-auth-token": token }
                    });
                    if (pRes.ok) {
                        const pData = await pRes.json();
                        setPropertyInfo(pData);

                        const bRes = await fetch(`http://localhost:5000/api/bookings/property/${contact.propertyId}`, {
                            headers: { "x-auth-token": token }
                        });
                        const bData = await bRes.json();
                        if (Array.isArray(bData) && bData.some(b => b.status === "confirmed" || b.status === "CONFIRMED")) {
                            setDealClosed(true);
                        }
                    }
                }
            } catch (err) { console.error("Chat fetch error:", err); }
        };
        fetchHistory();

        if (socket && contact.roomId) {
            socket.emit("join_room", contact.roomId);
        }
    }, [contact, socket, myId]);

    useEffect(() => {
        if (!socket) return;

        const handleMsg = (data) => {
            if (data.roomId === contact.roomId) {
                setMessages(prev => [...prev, data]);
                // If message from someone else, mark as read
                if (data.senderId?._id !== myId && data.senderId !== myId) {
                    socket.emit("mark_as_read", { messageIds: [data._id], userId: myId, roomId: contact.roomId });
                }
            }
        };

        const handleTyping = (data) => {
            if (data.roomId === contact.roomId && data.userId !== myId) {
                setTypingUser(data.username);
            }
        };

        const handleStopTyping = (data) => {
            if (data.roomId === contact.roomId && data.userId !== myId) {
                setTypingUser(null);
            }
        };

        const handleReaction = (data) => {
            setMessages(prev => prev.map(m => m._id === data.messageId ? { ...m, reactions: data.reactions } : m));
        };

        const handleRead = (data) => {
            setMessages(prev => prev.map(m =>
                data.messageIds.includes(m._id)
                    ? { ...m, readBy: [...(m.readBy || []), { userId: data.userId, time: new Date() }] }
                    : m
            ));
        };

        const handlePin = (data) => {
            if (data.roomId === contact.roomId) {
                setPinnedMsg(data.isPinned ? data : null);
                setMessages(prev => prev.map(m =>
                    m.roomId === data.roomId ? { ...m, isPinned: m._id === data._id ? data.isPinned : false } : m
                ));
            }
        };

        const handleDecision = (data) => {
            if (data.roomId === contact.roomId) {
                setMessages(prev => prev.map(m => m._id === data._id ? { ...m, isDecision: data.isDecision } : m));
            }
        };

        socket.on("receive_message", handleMsg);
        socket.on("receive_group_message", handleMsg);
        socket.on("user_typing", handleTyping);
        socket.on("user_stop_typing", handleStopTyping);
        socket.on("reaction_updated", handleReaction);
        socket.on("messages_read", handleRead);
        socket.on("message_pinned", handlePin);
        socket.on("decision_made", handleDecision);

        return () => {
            socket.off("receive_message", handleMsg);
            socket.off("receive_group_message", handleMsg);
            socket.off("user_typing", handleTyping);
            socket.off("user_stop_typing", handleStopTyping);
            socket.off("reaction_updated", handleReaction);
            socket.off("messages_read", handleRead);
            socket.off("message_pinned", handlePin);
            socket.off("decision_made", handleDecision);
        };
    }, [socket, contact.roomId, myId]);

    useEffect(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), [messages, typingUser]);

    const handleMessageChange = (e) => {
        const val = e.target.value;
        setNewMessage(val);

        // Mentions logic
        if (val.endsWith('@') && contact.isGroup) {
            setShowMentions(true);
        } else if (!val.includes('@')) {
            setShowMentions(false);
        }

        if (!socket) return;
        if (!isTyping) {
            setIsTyping(true);
            socket.emit("typing", { roomId: contact.roomId, userId: myId, username: localStorage.getItem("username") });
        }

        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            setIsTyping(false);
            socket.emit("stop_typing", { roomId: contact.roomId, userId: myId });
        }, 2000);
    };

    const handleMentionClick = (username) => {
        setNewMessage(prev => prev + username + ' ');
        setShowMentions(false);
    };

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !socket) return;

        const messageData = {
            senderId: myId,
            senderName: localStorage.getItem("username"),
            receiverId: contact.isGroup ? null : contact._id,
            propertyId: contact.propertyId,
            message: newMessage,
            roomId: contact.roomId,
            replyTo: replyingTo?._id,
            type: contact.isGroup ? 'group' : 'direct',
            timestamp: new Date()
        };

        if (contact.isGroup) {
            socket.emit("send_group_message", messageData);
        } else {
            socket.emit("send_message", messageData);
        }

        setNewMessage("");
        setReplyingTo(null);
        setIsTyping(false);
        socket.emit("stop_typing", { roomId: contact.roomId, userId: myId });
    };

    const addReaction = (messageId, emoji) => {
        socket.emit("add_reaction", { messageId, userId: myId, emoji, roomId: contact.roomId });
    };

    const pinMessage = (messageId, unpin = false) => {
        socket.emit("pin_message", { messageId, roomId: contact.roomId, unpin });
    };

    const markAsDecision = (messageId, unmark = false) => {
        socket.emit("mark_as_decision", { messageId, roomId: contact.roomId, unmark });
    };

    const deleteForMe = (messageId) => {
        socket.emit("delete_for_me", { messageId, userId: myId });
        setMessages(prev => prev.filter(m => m._id !== messageId));
    };

    return (
        <div style={containerStyle}>
            {/* Property Info Header */}
            {propertyInfo && propertyInfo.title && (
                <div style={propertyHeaderStyle}>
                    <img
                        src={propertyInfo.images?.[0]
                            ? (propertyInfo.images[0].startsWith('http') ? propertyInfo.images[0] : `http://localhost:5000${propertyInfo.images[0]}`)
                            : "https://via.placeholder.com/40"}
                        style={propertyThumbStyle}
                        alt=""
                    />
                    <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: '800', fontSize: '0.9rem', color: 'var(--color-primary)' }}>{propertyInfo.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: '600' }}>
                            {propertyInfo.location || propertyInfo.city} • ₹{propertyInfo.price?.toLocaleString()}
                        </div>
                    </div>
                    {dealClosed && <div style={{ background: '#10B981', color: 'white', padding: '4px 10px', borderRadius: '8px', fontSize: '0.65rem', fontWeight: '800' }}>DEAL CLOSED</div>}
                </div>
            )}

            {/* Pinned Message Bar */}
            {pinnedMsg && (
                <div style={pinnedBarStyle} onClick={() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' })}>
                    <div style={pinnedBarLineStyle} />
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                        <div style={{ fontSize: '0.65rem', color: 'var(--color-accent)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            Pinned Message
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {pinnedMsg.message}
                        </div>
                    </div>
                    {localStorage.getItem('role') !== 'tenant' && (
                        <div
                            style={unpinButtonStyle}
                            onClick={(e) => { e.stopPropagation(); pinMessage(pinnedMsg._id, true); }}
                        >
                            <FaTimes style={{ fontSize: '0.8rem' }} />
                        </div>
                    )}
                </div>
            )}

            {/* Messages Area */}
            <div style={messageAreaStyle}>
                <AnimatePresence initial={false}>
                    {messages.filter(m => !m.deletedFor?.includes(myId)).map((m, i) => (
                        <MessageBubble
                            key={m._id || i}
                            m={m}
                            myId={myId}
                            isGroup={contact.isGroup}
                            userRole={localStorage.getItem('role')}
                            onReply={() => setReplyingTo(m)}
                            onReact={(emoji) => addReaction(m._id, emoji)}
                            onPin={(curr) => pinMessage(m._id, curr)}
                            onDecision={(curr) => markAsDecision(m._id, curr)}
                            onDelete={() => deleteForMe(m._id)}
                            index={i}
                        />
                    ))}
                </AnimatePresence>
                {typingUser && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={typingIndicatorStyle}>
                        {typingUser} is typing...
                    </motion.div>
                )}
                <div ref={bottomRef} />
            </div>

            {/* Input Area */}
            <div style={inputAreaStyle}>
                {dealClosed && (
                    <div style={{ ...dealClosedOverlayStyle, background: 'var(--color-surface)', opacity: 0.9 }}>Deal Closed ❌ This chat is locked.</div>
                )}

                {showMentions && (
                    <div style={mentionsListStyle}>
                        {['admin', 'agent', 'owner'].map(role => (
                            <div key={role} style={mentionItemStyle} onClick={() => handleMentionClick(role)}>
                                @{role}
                            </div>
                        ))}
                    </div>
                )}

                {replyingTo && (
                    <div style={replyPreviewStyle}>
                        <div style={{ flex: 1, overflow: 'hidden' }}>
                            <div style={{ fontSize: '0.75rem', color: 'var(--color-accent)', fontWeight: 'bold' }}>
                                Replying to {replyingTo.senderId?.username || replyingTo.senderName}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {replyingTo.message}
                            </div>
                        </div>
                        <FaTimes style={{ cursor: 'pointer', opacity: 0.5 }} onClick={() => setReplyingTo(null)} />
                    </div>
                )}
                <form onSubmit={sendMessage} style={{ display: "flex", alignItems: "center", gap: '10px', opacity: dealClosed ? 0.3 : 1 }}>
                    <input
                        value={newMessage}
                        onChange={handleMessageChange}
                        placeholder={dealClosed ? "Chat locked" : "Type a message..."}
                        disabled={dealClosed}
                        style={inputStyle}
                    />
                    <button type="submit" disabled={dealClosed} style={sendButtonStyle}>
                        <FaPaperPlane />
                    </button>
                </form>
            </div>
        </div>
    );
};

const MessageBubble = ({ m, myId, isGroup, userRole, onReply, onReact, onPin, onDecision, onDelete, index }) => {
    const isMe = (m.senderId?._id || m.senderId) === myId;
    const [showReactions, setShowReactions] = useState(false);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    const emojis = ["👍", "❤️", "😂", "😮", "😢", "🙏", "✅", "🔥", "💯", "👏", "🎉", "💡", "🤝", "🏢", "🏘️", "📅", "📍", "✉️"];
    const isStaff = userRole === 'admin' || userRole === 'agent' || userRole === 'owner';

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: isMe ? "flex-end" : "flex-start",
                marginBottom: "12px",
                position: 'relative'
            }}
        >
            {/* Decision Highlight */}
            {m.isDecision && (
                <div style={decisionBadgeStyle}>IMPORTANT DECISION</div>
            )}

            {/* Sender Name for Group */}
            {isGroup && !isMe && (
                <span style={senderNameStyle}>
                    {m.senderId?.username || m.senderName}
                    <span style={roleBadgeStyle(m.senderId?.role || 'User')}>{m.senderId?.role}</span>
                </span>
            )}

            {/* Reply Context */}
            {m.replyTo && (
                <div style={replyContextStyle(isMe)}>
                    <div style={{ fontWeight: '600' }}>{m.replyTo.senderId?.username || "Original Message"}</div>
                    <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>{m.replyTo.message}</div>
                </div>
            )}

            <div
                style={bubbleOuterStyle(isMe)}
                onMouseEnter={() => setShowReactions(true)}
                onMouseLeave={() => setShowReactions(false)}
            >
                <div style={bubbleStyle(isMe, m.isDecision)}>
                    {m.isPinned && <div style={{ fontSize: '0.6rem', color: isMe ? '#ffd700' : '#6c63ff', marginBottom: '4px' }}>📌 Pinned</div>}
                    {m.message}
                    <div style={timeAndStatusStyle(isMe)}>
                        {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {isMe && (
                            <FaCheckDouble style={{
                                marginLeft: '4px',
                                color: m.readBy?.length > 0 ? 'var(--color-primary)' : 'var(--color-text-muted)'
                            }} />
                        )}
                    </div>
                </div>

                {/* Actions Overlay */}
                <div style={bubbleActionsStyle(showReactions, isMe)}>
                    <div style={actionButtonCircleStyle} onClick={onReply} title="Reply">
                        <FaReply style={actionIconStyle} />
                    </div>

                    <div
                        onMouseEnter={() => setShowEmojiPicker(true)}
                        onMouseLeave={() => setShowEmojiPicker(false)}
                        style={{ position: 'relative', display: 'flex' }}
                    >
                        <div style={{ ...actionButtonCircleStyle, background: showEmojiPicker ? 'var(--color-bg)' : 'transparent' }}>
                            <FaSmile style={actionIconStyle} />
                        </div>
                        {showEmojiPicker && (
                            <div style={reactionListStyle(index)}>
                                {emojis.map(e => (
                                    <span
                                        key={e}
                                        onClick={() => { onReact(e); setShowEmojiPicker(false); }}
                                        style={emojiStyle}
                                        onMouseEnter={(e) => e.target.style.transform = 'scale(1.3)'}
                                        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                                    >
                                        {e}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {isStaff && (
                        <>
                            <div
                                style={{ ...actionButtonCircleStyle, color: m.isPinned ? '#6c63ff' : '#64748b', background: m.isPinned ? '#eff6ff' : 'transparent' }}
                                onClick={() => onPin(m.isPinned)}
                                title={m.isPinned ? "Unpin" : "Pin"}
                            >
                                <FaThumbtack style={{ ...actionIconStyle, transform: 'rotate(45deg)' }} />
                            </div>
                            <div
                                style={{ ...actionButtonCircleStyle, color: m.isDecision ? '#f59e0b' : '#64748b', background: m.isDecision ? '#fff7ed' : 'transparent' }}
                                onClick={() => onDecision(m.isDecision)}
                                title={m.isDecision ? "Unmark Decision" : "Mark as Decision"}
                            >
                                <FaBullseye style={actionIconStyle} />
                            </div>
                        </>
                    )}

                    <div style={{ ...actionButtonCircleStyle, color: 'var(--color-error)' }} onClick={onDelete} title="Delete for me">
                        <FaTrash style={actionIconStyle} />
                    </div>
                </div>
            </div>

            {/* Displayed Reactions */}
            {m.reactions?.length > 0 && (
                <div style={reactionBadgeStyle(isMe)}>
                    {Array.from(new Set(m.reactions.map(r => r.emoji))).join('')}
                    <span style={{ fontSize: '0.65rem', marginLeft: '2px' }}>{m.reactions.length}</span>
                </div>
            )}
        </motion.div>
    );
};

// --- Styles ---
const containerStyle = { display: "flex", flexDirection: "column", height: "100%", background: "var(--color-bg)" };
const messageAreaStyle = { flex: 1, padding: "15px", overflowY: "auto", display: 'flex', flexDirection: 'column' };
const inputAreaStyle = { padding: "12px", borderTop: "1px solid var(--color-border)", background: "var(--color-surface)", position: 'relative' };
const inputStyle = {
    flex: 1, padding: "10px 15px", borderRadius: "24px", border: "1px solid var(--color-border)",
    outline: "none", fontSize: "0.9rem", background: "var(--color-bg)", color: "var(--color-text-main)"
};
const sendButtonStyle = {
    background: "var(--color-primary)", color: "white", border: "none", width: "40px", height: "40px",
    borderRadius: "50%", display: "flex", justifyContent: "center", alignItems: "center", cursor: "pointer",
    boxShadow: 'var(--shadow-sm)'
};
const bubbleStyle = (isMe, isDecision) => ({
    background: isDecision ? "rgba(var(--color-warning-rgb), 0.1)" : (isMe ? "var(--color-primary)" : "var(--color-surface)"),
    color: isMe && !isDecision ? "white" : "var(--color-text-main)",
    border: isDecision ? "1.5px solid var(--color-warning)" : (isMe ? "none" : "1px solid var(--color-border)"),
    padding: "10px 14px", borderRadius: isMe ? "18px 18px 0 18px" : "18px 18px 18px 0",
    maxWidth: "100%", fontSize: "0.95rem", boxShadow: "var(--shadow-sm)",
    position: 'relative'
});
const bubbleOuterStyle = (isMe) => ({ display: 'flex', alignItems: 'center', gap: '8px', flexDirection: isMe ? 'row-reverse' : 'row', maxWidth: '85%' });
const senderNameStyle = { fontSize: "0.7rem", color: "var(--color-text-muted)", marginLeft: "8px", marginBottom: "2px", fontWeight: "600" };
const timeAndStatusStyle = (isMe) => ({
    fontSize: "0.65rem", marginTop: "4px", display: "flex", justifyContent: "flex-end", alignItems: "center",
    opacity: 0.8, color: isMe ? "rgba(255,255,255,0.8)" : "var(--color-text-muted)"
});
const typingIndicatorStyle = { fontSize: "0.75rem", color: "var(--color-text-muted)", fontStyle: "italic", marginLeft: "10px", marginTop: "5px" };
const replyPreviewStyle = {
    display: 'flex', alignItems: 'center', padding: '8px 12px', background: 'rgba(var(--color-primary-rgb), 0.05)',
    borderLeft: '4px solid var(--color-primary)', borderRadius: '8px', marginBottom: '8px', gap: '10px'
};
const replyContextStyle = (isMe) => ({
    background: isMe ? "rgba(var(--color-primary-rgb), 0.15)" : "var(--color-bg)",
    padding: "6px 10px", borderRadius: "10px", fontSize: "0.8rem", marginBottom: "-10px",
    paddingBottom: "15px", opacity: 0.9, borderLeft: "3px solid var(--color-primary)", color: isMe ? "white" : "var(--color-text-muted)"
});
const bubbleActionsStyle = (show, isMe) => ({
    display: 'flex', gap: '8px', opacity: show ? 1 : 0, transition: '0.2s',
    background: 'var(--color-surface)', padding: '4px 8px', borderRadius: '12px', boxShadow: 'var(--shadow-md)',
    border: '1px solid var(--glass-border)'
});
const actionIconStyle = { fontSize: '0.85rem' };
const actionButtonCircleStyle = {
    width: '28px', height: '28px', borderRadius: '50%', display: 'flex',
    justifyContent: 'center', alignItems: 'center', cursor: 'pointer',
    transition: 'all 0.2s', color: 'var(--color-text-muted)'
};
const reactionListStyle = (index) => ({
    position: 'absolute',
    [index < 2 ? 'top' : 'bottom']: '100%',
    left: '0',
    display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '4px', background: 'var(--color-surface)',
    padding: '12px', borderRadius: '16px', boxShadow: 'var(--shadow-lg)',
    zIndex: 100, border: '1px solid var(--color-border)',
    [index < 2 ? 'marginTop' : 'marginBottom']: '15px',
    width: '240px'
});
const reactionBadgeStyle = (isMe) => ({
    background: 'var(--color-surface)', padding: '2px 6px', borderRadius: '10px', boxShadow: 'var(--shadow-sm)',
    fontSize: '0.8rem', marginTop: '-8px', zIndex: 5, border: '1px solid var(--color-border)', color: 'var(--color-text-main)'
});
const emojiStyle = { cursor: 'pointer', padding: '2px', fontSize: '1.1rem', transition: 'transform 0.1s' };

const propertyHeaderStyle = {
    display: 'flex', gap: '15px', padding: '15px 20px',
    background: 'rgba(var(--color-primary-rgb), 0.05)',
    borderBottom: '1px solid var(--color-border)',
    alignItems: 'center',
    backdropFilter: 'blur(10px)',
    borderTopLeftRadius: '24px',
    borderTopRightRadius: '24px'
};
const propertyThumbStyle = { width: '48px', height: '48px', borderRadius: '12px', objectFit: 'cover', border: '1px solid var(--color-border)' };
const pinnedBarStyle = {
    padding: '10px 20px', background: 'rgba(var(--color-accent-rgb), 0.05)',
    backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center',
    gap: '12px', borderBottom: '1px solid var(--color-border)', cursor: 'pointer',
    position: 'sticky', top: 0, zIndex: 10, transition: 'background 0.2s'
};
const pinnedBarLineStyle = { width: '4px', height: '24px', background: 'var(--color-accent)', borderRadius: '4px' };
const unpinButtonStyle = { width: '28px', height: '28px', borderRadius: '50%', background: 'var(--color-surface)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--color-text-muted)', cursor: 'pointer', border: '1px solid var(--color-border)' };
const dealClosedOverlayStyle = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(255,255,255,0.8)', zIndex: 10, display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--color-error)', fontWeight: 'bold', borderRadius: '12px' };
const mentionsListStyle = { position: 'absolute', bottom: '100%', left: '10px', background: 'var(--color-surface)', boxShadow: 'var(--shadow-md)', borderRadius: '8px', overflow: 'hidden', padding: '5px', zIndex: 100, border: '1px solid var(--color-border)' };
const mentionItemStyle = { padding: '8px 15px', cursor: 'pointer', fontSize: '0.85rem', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-main)' };
const decisionBadgeStyle = { background: 'rgba(var(--color-warning-rgb), 0.1)', color: 'var(--color-warning)', border: '1px solid var(--color-warning)', padding: '2px 8px', borderRadius: '10px', fontSize: '0.6rem', fontWeight: 'bold', marginBottom: '4px' };
const roleBadgeStyle = (role) => ({ marginLeft: '5px', background: role === 'admin' ? 'rgba(var(--color-error-rgb), 0.1)' : (role === 'agent' ? 'rgba(var(--color-accent-rgb), 0.1)' : 'rgba(var(--color-warning-rgb), 0.1)'), color: role === 'admin' ? 'var(--color-error)' : (role === 'agent' ? 'var(--color-accent)' : 'var(--color-warning)'), padding: '1px 5px', borderRadius: '4px', fontSize: '0.6rem', textTransform: 'uppercase' });

const FaTimes = ({ onClick, style }) => (
    <span onClick={onClick} style={{ ...style, fontSize: '1.2rem', cursor: 'pointer' }}>×</span>
);

export default ProfessionalChat;
