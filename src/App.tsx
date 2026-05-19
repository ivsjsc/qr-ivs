import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { auth } from './lib/firebase';
import { useUserData } from './hooks/useUserData';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import CustomerDashboard from './components/CustomerDashboard';

const App = () => {
  const { userData, loading } = useUserData();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        <span className="ml-3 text-gray-600">Đang tải thông tin người dùng...</span>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
<<<<<<< HEAD
        <Route
          path="/login"
          element={auth.currentUser && userData ? <Navigate to="/" replace /> : <Login />}
        />
=======
        <Route path="/login" element={userData ? <Navigate to="/" replace /> : <Login />} />
>>>>>>> 63d36b7352149c30cf81d2a0ec1cef557193af80
        
        {/* Route bảo vệ cho authenticated users */}
        <Route 
          path="/*" 
          element={
            auth.currentUser ? (
              userData ? (
                userData.role === 'admin' || userData.role === 'owner' ? (
                  <AdminDashboard />
                ) : userData.role === 'seller' || userData.role === 'moderator' ? (
                  <Dashboard />
                ) : (
                  <CustomerDashboard />
                )
              ) : (
                <Navigate to="/login" replace />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;