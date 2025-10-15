import { io } from "socket.io-client";
import { toast } from "react-toastify";

const SOCKET_URL = "http://localhost:9000"; // Backend server

let socket;
let reconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_DELAY = 3000;
let notificationCallback = null;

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

// Set notification callback from context
export const setNotificationCallback = (callback) => {
  notificationCallback = callback;
};

// Notification handler for socket notifications
export const handleSocketNotification = (notification) => {
  console.log("🔔 Processing notification:", notification);

  // Show toast notification
  showNotificationToast(notification);

  // Update notification count in the UI
  updateNotificationCount();

  // Call the notification callback if set (for context integration)
  if (notificationCallback) {
    notificationCallback(notification);
  }
};

// Helper function to show a toast notification
const showNotificationToast = (notification) => {
  // Show toast using react-toastify
  toast.info(notification.message || notification.title, {
    position: "top-right",
    autoClose: 5000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    title: notification.title,
  });

  // Also show browser notification if permission is granted
  if (Notification.permission === "granted") {
    new Notification(notification.title || "New Notification", {
      body: notification.message,
      icon: "/favicon.ico", // You can change this to your app icon
    });
  }
};

// Update notification count in the UI
const updateNotificationCount = () => {
  // Find the notification count element and update it
  const notificationCountElement = document.querySelector(
    "[data-notification-count]"
  );
  if (notificationCountElement) {
    const currentCount = parseInt(notificationCountElement.textContent) || 0;
    notificationCountElement.textContent = currentCount + 1;
  }
};

// Request notification permission
export const requestNotificationPermission = () => {
  if ("Notification" in window) {
    Notification.requestPermission();
  }
};

export const connectSocket = (userId) => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      withCredentials: true,
      transports: ["polling"], // Use only HTTP polling, no WebSocket
      upgrade: false, // Disable WebSocket upgrade
      rememberUpgrade: false, // Don't remember WebSocket upgrade
      forceNew: true, // Force new connection
    });

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
      reconnectAttempts = 0; // Reset reconnect attempts on successful connection
      socket.emit("join-notifications", userId);
      console.log(`User ${userId} joined notifications room`);
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected");
      handleReconnect();
    });

    socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
      handleReconnect();
    });

    // Listen for notifications
    socket.on("notification", handleSocketNotification);

    // Listen for license request notifications
    socket.on("license-request-created", (notification) => {
      console.log("🔔 License request notification received:", notification);

      // Check if current user should receive this notification
      const userInfo = getUserInfo();
      if (
        userInfo &&
        notification.targetRoles &&
        notification.targetRoles.includes(userInfo.role)
      ) {
        handleSocketNotification(notification);
      }
    });

    // Listen for admin-specific notifications
    socket.on("admin-notification", (notification) => {
      console.log("🔔 Admin notification received:", notification);
      handleSocketNotification(notification);
    });
  }
  return socket;
};

// Handle reconnection logic
const handleReconnect = () => {
  if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
    reconnectAttempts++;
    console.log(
      `Attempting to reconnect... (${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})`
    );

    setTimeout(() => {
      if (socket) {
        socket.connect();
      }
    }, RECONNECT_DELAY);
  } else {
    console.error("Max reconnection attempts reached");
    toast.error("Connection lost. Please refresh the page.");
  }
};

export const onNotification = (callback) => {
  if (socket) {
    socket.on("notification", callback);
  }
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    reconnectAttempts = 0;
    console.log("Socket disconnected and cleaned up");
  }
};

// Export the socket instance for direct access if needed
export const getSocket = () => socket;

// Function to emit notifications to specific user roles
export const emitNotificationToRoles = (notification, targetRoles) => {
  const socket = getSocket();
  if (socket) {
    const notificationWithRoles = {
      ...notification,
      targetRoles: targetRoles,
      timestamp: notification.timestamp || new Date().toISOString(),
    };

    console.log(
      "Emitting notification to roles:",
      targetRoles,
      notificationWithRoles
    );
    socket.emit("admin-notification", notificationWithRoles);
  } else {
    console.warn("Socket not connected, cannot emit notification");
  }
};

// Function to emit license request notifications
export const emitLicenseRequestNotification = (licenseRequestData) => {
  const notification = {
    type: "info",
    title: "New License Request",
    message: `Company ${licenseRequestData.company_name} has submitted a new ${licenseRequestData.type} license request`,
    data: {
      licenseRequestId: licenseRequestData.id,
      companyName: licenseRequestData.company_name,
      licenseType: licenseRequestData.type,
      status: licenseRequestData.status,
    },
  };

  emitNotificationToRoles(notification, [
    "SUPER_ADMIN_ABSHORE",
    "ADMIN_ABSHORE",
  ]);
};
