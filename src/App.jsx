import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import BusStops from './pages/BusStops';
import JourneyPlanner from './pages/JourneyPlanner';
import AIChat from './pages/AIChat';
import VoiceAssistant from './pages/VoiceAssistant';
import CrowdAdvisor from './pages/CrowdAdvisor';
import Plugins from './pages/Plugins';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

export default function App() {
  return (
    <Routes>
      {/* Dedicated Authentication Routes (Public) */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Main Transit Application Shell */}
      <Route
        path="/*"
        element={
          <AppLayout>
            <Routes>
              {/* Public Transit Routes */}
              <Route path="/" element={<Dashboard />} />
              <Route path="/stops" element={<BusStops />} />

              {/* Protected Transit Intelligence Routes */}
              <Route
                path="/journey"
                element={
                  <ProtectedRoute>
                    <JourneyPlanner />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/chat"
                element={
                  <ProtectedRoute>
                    <AIChat />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/voice"
                element={
                  <ProtectedRoute>
                    <VoiceAssistant />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/crowd-advisor"
                element={
                  <ProtectedRoute>
                    <CrowdAdvisor />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/plugins"
                element={
                  <ProtectedRoute>
                    <Plugins />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </AppLayout>
        }
      />
    </Routes>
  );
}
