import React, { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { token } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!token) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setConnected(false);
      }
      return;
    }

    const newSocket = io(
      process.env.REACT_APP_SERVER_URL || "http://localhost:5000",
      {
        auth: { token },
        transports: ["websocket"],
      }
    );

    newSocket.on("connect", () => {
      console.log("🔌 Socket connected:", newSocket.id);
      setConnected(true);
      setSocket(newSocket);
    });

    newSocket.on("disconnect", () => {
      console.log("🔌 Socket disconnected");
      setConnected(false);
    });

    newSocket.on("connect_error", (err) => {
      console.error("Socket error:", err.message);
      setConnected(false);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [token]);

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);