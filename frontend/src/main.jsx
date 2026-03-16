import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './index.css';
import './i18n';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { Login } from './components/Login.jsx';
import { Register } from './components/Register.jsx';
import { PrivateRoute } from './components/PrivateRoute.jsx';

/**
 * Unauthorized page component.
 * @return {React.JSX.Element}
 */
const Unauthorized = () => (
  <div className="flex items-center justify-center min-h-screen bg-slate-50">
    <div className="text-center">
      <h1 className="text-4xl font-black text-slate-900 mb-4">403</h1>
      <p className="text-slate-600 mb-6">You are not authorized to view this page.</p>
      <a href="/" className="text-sky-600 font-bold hover:underline">Go Back Home</a>
    </div>
  </div>
);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route 
            path="/" 
            element={
              <PrivateRoute>
                <App />
              </PrivateRoute>
            } 
          />
          {/* Catch all - redirect to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
);