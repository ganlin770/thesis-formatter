import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'sonner';
import HomePage from './pages/HomePage';
import UploadPage from './pages/UploadPage';
import ConfigPage from './pages/ConfigPage';
import ProcessPage from './pages/ProcessPage';
import ResultPage from './pages/ResultPage';
import Header from './components/Header';
import { DocumentProvider } from './contexts/DocumentContext';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
        <DocumentProvider>
          <Router>
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white">
              <Header />
              <main className="container mx-auto px-4 py-8">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/upload" element={<UploadPage />} />
                  <Route path="/config" element={<ConfigPage />} />
                  <Route path="/process" element={<ProcessPage />} />
                  <Route path="/result" element={<ResultPage />} />
                </Routes>
              </main>
              <Toaster 
                theme="dark" 
                position="top-right"
                richColors
              />
            </div>
          </Router>
        </DocumentProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;