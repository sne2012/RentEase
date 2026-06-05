import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const [connected, setConnected] = useState(false);

    const initSocket = React.useCallback(() => {
        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId');
        const role = localStorage.getItem('role');

        setSocket(prevSocket => {
            if (prevSocket) prevSocket.close();

            if (token && userId) {
                const newSocket = io('http://localhost:5000', {
                    auth: { token }
                });

                newSocket.on('connect', () => {
                    setConnected(true);
                    console.log('Socket Connected');
                    newSocket.emit('join_user', { userId, role });
                });

                newSocket.on('disconnect', () => {
                    setConnected(false);
                    console.log('Socket Disconnected');
                });

                return newSocket;
            }
            return null;
        });
    }, []);

    useEffect(() => {
        initSocket();
        return () => {
            if (socket) socket.close();
        };
    }, [initSocket]);

    return (
        <SocketContext.Provider value={{ socket, connected, initSocket }}>
            {children}
        </SocketContext.Provider>
    );
};
