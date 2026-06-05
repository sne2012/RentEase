import React, { useRef, useState, useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform, useAnimation } from "framer-motion";
import { FaHome, FaKey, FaShieldAlt, FaChartLine } from "react-icons/fa";

const InteractiveHero = () => {
    const ref = useRef(null);
    const [mounted, setMounted] = useState(false);

    // Mouse position values
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    // Smooth spring animation for the tilt
    const mouseX = useSpring(x, { stiffness: 300, damping: 30 });
    const mouseY = useSpring(y, { stiffness: 300, damping: 30 });

    // Transform mouse values to rotation degrees
    const rotateX = useTransform(mouseY, [-0.5, 0.5], [12, -12]);
    const rotateY = useTransform(mouseX, [-0.5, 0.5], [-12, 12]);

    // Floating animation
    const floatAnimation = useAnimation();

    useEffect(() => {
        setMounted(true);
        floatAnimation.start({
            y: [0, -15, 0],
            transition: {
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
            }
        });
    }, [floatAnimation]);

    const handleMouseMove = (e) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();

        const width = rect.width;
        const height = rect.height;

        const mouseXPos = e.clientX - rect.left;
        const mouseYPos = e.clientY - rect.top;

        const xPct = mouseXPos / width - 0.5;
        const yPct = mouseYPos / height - 0.5;

        x.set(xPct);
        y.set(yPct);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    // Floating particles
    const particles = Array.from({ length: 8 }, (_, i) => ({
        id: i,
        delay: i * 0.3,
        duration: 4 + (i % 3),
    }));

    return (
        <div
            style={{
                perspective: "1500px",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                width: "100%",
                height: "100%",
                position: "relative",
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
        >
            {/* Floating Particles Background */}
            {mounted && particles.map((particle) => (
                <motion.div
                    key={particle.id}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{
                        opacity: [0.3, 0.6, 0.3],
                        scale: [1, 1.2, 1],
                        x: [
                            Math.cos(particle.id) * 100,
                            Math.cos(particle.id + 2) * 120,
                            Math.cos(particle.id) * 100,
                        ],
                        y: [
                            Math.sin(particle.id) * 100,
                            Math.sin(particle.id + 2) * 120,
                            Math.sin(particle.id) * 100,
                        ],
                    }}
                    transition={{
                        duration: particle.duration,
                        repeat: Infinity,
                        delay: particle.delay,
                        ease: "easeInOut",
                    }}
                    style={{
                        position: "absolute",
                        width: "12px",
                        height: "12px",
                        borderRadius: "50%",
                        background: `radial-gradient(circle, ${particle.id % 2 === 0 ? 'var(--color-primary)' : 'var(--color-accent)'
                            }, transparent)`,
                        pointerEvents: "none",
                        opacity: 0.4
                    }}
                />
            ))}

            {/* Main 3D Card */}
            <motion.div
                ref={ref}
                animate={floatAnimation}
                style={{
                    rotateX,
                    rotateY,
                    transformStyle: "preserve-3d",
                    width: "420px",
                    height: "420px",
                    position: "relative",
                    cursor: "grab",
                }}
                whileTap={{ cursor: "grabbing", scale: 0.97 }}
            >
                {/* Main Floating Glass House Card */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    style={{
                        position: "absolute",
                        inset: 0,
                        background: "var(--glass-bg)",
                        border: "1px solid var(--glass-border)",
                        borderRadius: "32px",
                        backdropFilter: "blur(20px)",
                        boxShadow: "var(--glass-shadow)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        transform: "translateZ(60px)",
                        overflow: "hidden",
                    }}
                >
                    {/* Gradient Overlay */}
                    <div
                        style={{
                            position: "absolute",
                            inset: 0,
                            background: "radial-gradient(circle at 30% 30%, var(--color-accent), transparent 70%)",
                            pointerEvents: "none",
                            opacity: 0.3
                        }}
                    />

                    {/* Main Icon */}
                    <motion.div
                        animate={{
                            scale: [1, 1.05, 1],
                            rotate: [0, 2, -2, 0],
                        }}
                        transition={{
                            duration: 4,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                    >
                        <FaHome
                            style={{
                                fontSize: "7rem",
                                color: "var(--color-primary)",
                                marginBottom: "1.5rem",
                                filter: "drop-shadow(0 15px 25px var(--color-accent))",
                            }}
                        />
                    </motion.div>

                    <h3
                        style={{
                            fontFamily: "Poppins, sans-serif",
                            fontSize: "1.8rem",
                            color: "var(--color-text-main)",
                            fontWeight: "700",
                            marginBottom: "0.5rem",
                        }}
                    >
                        Find Your Space
                    </h3>
                    <p
                        style={{
                            color: "var(--color-text-muted)",
                            fontSize: "1rem",
                            fontWeight: "500",
                        }}
                    >
                        Trusted. Transparent. Simple.
                    </p>
                </motion.div>

                {/* Floating Element 1 - Key (Top Right) */}
                <motion.div
                    initial={{ opacity: 0, x: 20, y: -20 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.6 }}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    style={{
                        position: "absolute",
                        top: "-30px",
                        right: "-30px",
                        width: "80px",
                        height: "80px",
                        background: "var(--glass-bg)",
                        borderRadius: "20px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "var(--shadow-lg)",
                        transform: "translateZ(130px)",
                        backdropFilter: "blur(15px)",
                        border: "1px solid var(--glass-border)",
                    }}
                >
                    <FaKey style={{ fontSize: "2rem", color: "#F59E0B" }} />
                </motion.div>

                {/* Floating Element 2 - Shield (Bottom Left) */}
                <motion.div
                    initial={{ opacity: 0, x: -20, y: 20 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.6 }}
                    whileHover={{ scale: 1.1, rotate: -5 }}
                    style={{
                        position: "absolute",
                        bottom: "-20px",
                        left: "-30px",
                        width: "90px",
                        height: "90px",
                        background: "var(--glass-bg)",
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "var(--shadow-lg)",
                        transform: "translateZ(140px)",
                        backdropFilter: "blur(15px)",
                        border: "1px solid var(--glass-border)",
                    }}
                >
                    <FaShieldAlt style={{ fontSize: "2.5rem", color: "#3B82F6" }} />
                </motion.div>

                {/* Floating Element 3 - Chart (Bottom Right) */}
                <motion.div
                    initial={{ opacity: 0, x: 20, y: 20 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{ delay: 0.7, duration: 0.6 }}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    style={{
                        position: "absolute",
                        bottom: "50px",
                        right: "-40px",
                        width: "80px",
                        height: "80px",
                        background: "var(--glass-bg)",
                        borderRadius: "18px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "var(--shadow-lg)",
                        transform: "translateZ(120px)",
                        backdropFilter: "blur(15px)",
                        border: "1px solid var(--glass-border)",
                    }}
                >
                    <FaChartLine style={{ fontSize: "1.8rem", color: "var(--color-primary)" }} />
                </motion.div>
            </motion.div>
        </div>
    );
};

export default InteractiveHero;
