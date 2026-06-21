import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { AdminProvider } from "./context/AdminContext";
import { SocketProvider } from "./context/SocketContext";
import ErrorBoundary from "./components/common/ErrorBoundary";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AdminProvider>
        <SocketProvider>
          <App />
        </SocketProvider>
      </AdminProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
