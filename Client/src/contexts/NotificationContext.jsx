import { createContext, useContext, useReducer, useEffect } from "react";
import PropTypes from "prop-types";
import {
  connectSocket,
  requestNotificationPermission,
  setNotificationCallback,
} from "../services/notificationService";

// Helper function to get user info
const getUserInfo = () => {
  try {
    const authUser = localStorage.getItem("authUser");
    if (authUser) {
      return JSON.parse(authUser);
    }
    return null;
  } catch (error) {
    console.error("Error getting user info:", error);
    return null;
  }
};

// Notification context
const NotificationContext = createContext();

// Helper functions for localStorage
const STORAGE_KEY = "notifications";

const saveNotificationsToStorage = (notifications) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  } catch (error) {
    console.error("Error saving notifications to localStorage:", error);
  }
};

const loadNotificationsFromStorage = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Error loading notifications from localStorage:", error);
    return [];
  }
};

// Notification reducer
const notificationReducer = (state, action) => {
  let newState;

  switch (action.type) {
    case "ADD_NOTIFICATION":
      newState = {
        ...state,
        notifications: [action.payload, ...state.notifications],
        count: state.count + 1,
      };
      saveNotificationsToStorage(newState.notifications);
      return newState;

    case "CLEAR_NOTIFICATION":
      newState = {
        ...state,
        notifications: state.notifications.filter(
          (n) => n.id !== action.payload
        ),
        count: Math.max(0, state.count - 1),
      };
      saveNotificationsToStorage(newState.notifications);
      return newState;

    case "CLEAR_ALL_NOTIFICATIONS":
      newState = {
        ...state,
        notifications: [],
        count: 0,
      };
      saveNotificationsToStorage(newState.notifications);
      return newState;

    case "SET_COUNT":
      return {
        ...state,
        count: action.payload,
      };

    case "LOAD_NOTIFICATIONS": {
      const loadedNotifications = action.payload;
      return {
        ...state,
        notifications: loadedNotifications,
        count: loadedNotifications.length,
      };
    }

    default:
      return state;
  }
};

// Notification provider component
export const NotificationProvider = ({ children }) => {
  const [state, dispatch] = useReducer(notificationReducer, {
    notifications: [],
    count: 0,
  });

  // Load notifications from localStorage on startup
  useEffect(() => {
    const savedNotifications = loadNotificationsFromStorage();
    if (savedNotifications.length > 0) {
      dispatch({ type: "LOAD_NOTIFICATIONS", payload: savedNotifications });
    }
  }, []);

  // Initialize socket connection and request notification permission
  useEffect(() => {
    const userInfo = getUserInfo();
    if (userInfo && userInfo._id) {
      // Request notification permission
      requestNotificationPermission();

      // Connect to socket
      connectSocket(userInfo._id);

      // Set up notification callback to integrate with context
      setNotificationCallback((notification) => {
        // Add timestamp if not present
        const notificationWithTimestamp = {
          ...notification,
          timestamp: notification.timestamp || new Date().toISOString(),
          id: notification.id || `notification_${Date.now()}_${Math.random()}`,
        };
        dispatch({
          type: "ADD_NOTIFICATION",
          payload: notificationWithTimestamp,
        });
      });
    }
  }, []);

  // Context value
  const value = {
    notifications: state.notifications,
    count: state.count,
    addNotification: (notification) => {
      const notificationWithTimestamp = {
        ...notification,
        timestamp: notification.timestamp || new Date().toISOString(),
        id: notification.id || `notification_${Date.now()}_${Math.random()}`,
      };
      dispatch({
        type: "ADD_NOTIFICATION",
        payload: notificationWithTimestamp,
      });
    },
    clearNotification: (id) => {
      dispatch({ type: "CLEAR_NOTIFICATION", payload: id });
    },
    clearAllNotifications: () => {
      dispatch({ type: "CLEAR_ALL_NOTIFICATIONS" });
    },
    setCount: (count) => {
      dispatch({ type: "SET_COUNT", payload: count });
    },
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

// PropTypes validation
NotificationProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

// Custom hook to use notification context
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotifications must be used within a NotificationProvider"
    );
  }
  return context;
};
