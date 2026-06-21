import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAdmin } from './AdminContext';
import { authService } from '../services/authService';
import { AlertCircle, X, MapPin, Droplets, Calendar } from 'lucide-react';

const SocketContext = createContext();

const SOCKET_URL = import.meta.env.VITE_API_BASE_URL 
  ? import.meta.env.VITE_API_BASE_URL.replace('/api', '') 
  : 'http://localhost:3000';

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useAdmin();
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [compatibility, setCompatibility] = useState({});
  const compatibilityRef = useRef({});

  // Maintain the latest compatibility map inside a ref to avoid stale closure in socket listener
  compatibilityRef.current = compatibility;

  useEffect(() => {
    const fetchCompatibilities = async () => {
      try {
        const bloodGroups = await authService.getBloodGroups();
        const map = {};
        bloodGroups.forEach(bg => {
          map[bg.name] = bg.donatesTo;
        });
        setCompatibility(map);
      } catch (err) {
        console.error('Failed to load blood compatibility in SocketContext:', err);
        // Fallback
        setCompatibility({
          'O': ['O', 'O+', 'A', 'A+', 'B', 'B+', 'AB', 'AB+'],
          'O+': ['O+', 'A+', 'B+', 'AB+'],
          'A': ['A', 'A+', 'AB', 'AB+'],
          'A+': ['A+', 'AB+'],
          'B': ['B', 'B+', 'AB', 'AB+'],
          'B+': ['B+', 'AB+'],
          'AB': ['AB', 'AB+'],
          'AB+': ['AB+']
        });
      }
    };
    fetchCompatibilities();
  }, []);

  useEffect(() => {
    if (!user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    const socketInstance = io(SOCKET_URL, {
      transports: ['websocket', 'polling']
    });

    socketInstance.on('connect', () => {
      console.log('🔌 Connected to Socket.io server with ID:', socketInstance.id);
      
      // Register user with backend socket mapping
      socketInstance.emit('register', {
        userId: user.userId,
        role: user.role,
        district: user.district
      });
    });

    // Listen for emergency requests
    socketInstance.on('emergency_request', (data) => {
      console.log('🚨 Emergency request received:', data);
      
      // Only alert if the logged-in user is a donor and blood types are compatible
      if (user.role === 'donor') {
        const donorBloodGroup = user.bloodGroup;
        const requestedBloodGroup = data.bloodGroup;
        
        const isCompatible = compatibilityRef.current[donorBloodGroup]?.includes(requestedBloodGroup);
        
        if (isCompatible) {
          // Add alert to local list
          const alertId = `${data.requestId}-${Date.now()}`;
          const newAlert = { ...data, alertId };
          
          setActiveAlerts(prev => [newAlert, ...prev]);

          // Automatically play notification sound if possible
          try {
            const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-84.wav');
            audio.volume = 0.5;
            audio.play().catch(() => {});
          } catch (e) {}
        }
      }
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [user]);

  const dismissAlert = (alertId) => {
    setActiveAlerts(prev => prev.filter(alert => alert.alertId !== alertId));
  };

  return (
    <SocketContext.Provider value={{ socket, activeAlerts, dismissAlert }}>
      {children}
      
      {/* Floating Emergency Alert Container */}
      <div className="fixed top-6 right-6 z-[9999] flex flex-col gap-4 w-full max-w-sm pointer-events-none">
        {activeAlerts.map((alert) => (
          <div
            key={alert.alertId}
            className="pointer-events-auto bg-white/95 dark:bg-slate-900/95 border-2 border-red-500 rounded-2xl shadow-2xl p-4 flex flex-col gap-3 backdrop-filter backdrop-blur-md animate-in slide-in-from-right duration-300 relative overflow-hidden"
          >
            {/* Warning gradient strip */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 via-pink-500 to-red-500 animate-pulse" />

            <button
              onClick={() => dismissAlert(alert.alertId)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors p-1"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-2">
              <div className="bg-red-100 dark:bg-red-950/50 p-2 rounded-xl text-red-500 flex-shrink-0">
                <AlertCircle size={20} className="animate-bounce" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-red-500 uppercase tracking-widest">
                  🚨 Urgent Emergency Request
                </h4>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {alert.patientName || 'Patient'} needs blood
                </p>
              </div>
            </div>

            <hr className="border-slate-100 dark:border-slate-800" />

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                <Droplets size={14} className="text-red-500" />
                <span>
                  Group: <strong className="text-red-500">{alert.bloodGroup}</strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                <Calendar size={14} className="text-blue-500" />
                <span>Units: <strong>{alert.unitsNeeded}</strong></span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 col-span-2">
                <MapPin size={14} className="text-green-500" />
                <span className="truncate">Hospital: {alert.location}</span>
              </div>
            </div>

            <div className="flex gap-2 mt-1">
              <button
                onClick={() => {
                  dismissAlert(alert.alertId);
                  window.location.href = '/donor/blood-requests';
                }}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-xl text-xs transition-colors flex items-center justify-center gap-1 shadow-md hover:shadow-lg"
              >
                <span>Respond Now</span>
              </button>
              <button
                onClick={() => dismissAlert(alert.alertId)}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-xs transition-colors"
              >
                Dismiss
              </button>
            </div>
          </div>
        ))}
      </div>
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
