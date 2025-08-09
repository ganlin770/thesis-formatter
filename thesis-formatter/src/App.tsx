import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'sonner';
import HomePage from './pages/HomePage';
import UploadPage from './pages/UploadPage';
import ConfigPage from './pages/ConfigPage';
import ProcessPage from './pages/ProcessPage';
import ResultPage from './pages/ResultPage';
import AuthPage from './pages/AuthPage';
import HeaderWithAuth from './components/HeaderWithAuth';
import ProtectedRoute from './components/ProtectedRoute';
import { DocumentProvider } from './contexts/DocumentContext';
import { AuthProvider } from './contexts/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
        <Router>
          <AuthProvider>
            <DocumentProvider>
              <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white">
                <HeaderWithAuth />
                <main className="container mx-auto px-4 py-8">
                  <Routes>
                    <Route path="/auth" element={<AuthPage />} />
                    <Route path="/" element={
                      <ProtectedRoute>
                        <HomePage />
                      </ProtectedRoute>
                    } />
                    <Route path="/upload" element={
                      <ProtectedRoute>
                        <UploadPage />
                      </ProtectedRoute>
                    } />
                    <Route path="/config" element={
                      <ProtectedRoute>
                        <ConfigPage />
                      </ProtectedRoute>
                    } />
                    <Route path="/process" element={
                      <ProtectedRoute>
                        <ProcessPage />
                      </ProtectedRoute>
                    } />
                    <Route path="/result" element={
                      <ProtectedRoute>
                        <ResultPage />
                      </ProtectedRoute>
                    } />
                  </Routes>
                </main>
                <Toaster 
                  theme="dark" 
                  position="top-right"
                  richColors
                />
              </div>
            </DocumentProvider>
          </AuthProvider>
        </Router>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;