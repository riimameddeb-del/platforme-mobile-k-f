import { createContext, useContext, useEffect, useState, ReactNode, createElement } from "react";
import { TokenStorage } from "./storage";

interface SocketContextType {
  socket: any | null;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
});

export function SocketProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<any | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    let io: any;
    let socketInstance: any;

    const connect = async () => {
      try {
        const token = await TokenStorage.getToken("jwt");
        if (!token) return;

        // Dynamically import socket.io-client to avoid SSR issues
        const { io: socketIo } = await import("socket.io-client");

        const SOCKET_URL =
          process.env.EXPO_PUBLIC_SOCKET_URL || "http://localhost:3000";

        socketInstance = socketIo(SOCKET_URL, {
          auth: { token },
          reconnection: true,
          reconnectionAttempts: 5,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 30000,
        });

        socketInstance.on("connect", () => {
          setIsConnected(true);
        });

        socketInstance.on("disconnect", () => {
          setIsConnected(false);
        });

        socketInstance.on("connect_error", (err: Error) => {
          console.warn("Socket connection error:", err.message);
          setIsConnected(false);
        });

        setSocket(socketInstance);
      } catch (err) {
        console.warn("Socket init error:", err);
      }
    };

    connect();

    return () => {
      if (socketInstance) {
        socketInstance.disconnect();
      }
    };
  }, []);

  return createElement(
    SocketContext.Provider,
    { value: { socket, isConnected } },
    children
  );
}

export function useSocket(): SocketContextType {
  return useContext(SocketContext);
}
