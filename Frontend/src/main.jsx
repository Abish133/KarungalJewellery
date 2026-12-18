import "./index.css";
import App from "./App.jsx";
import React from "react";
import ReactDOM from "react-dom/client";
import { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { store } from "./store/store";
import { ConfirmHost } from "./components/ui/ConfirmDrawer";

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <ConfirmHost />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#18181b',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 500,
              borderRadius: '10px',
              padding: '10px 14px',
            },
            success: { iconTheme: { primary: '#34d399', secondary: '#18181b' } },
            error: { iconTheme: { primary: '#fb7185', secondary: '#18181b' } },
          }}
        />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>,
)
