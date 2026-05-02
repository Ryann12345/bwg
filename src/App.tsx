import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navigation } from '@/components';
import { VisitorPage, AdminPage } from '@/pages';
import { RefreshProvider } from '@/contexts';
import './App.scss';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <RefreshProvider>
        <div className="app">
          <Navigation />
          <main className="app__main">
            <Routes>
              <Route path="/" element={<Navigate to="/visitor" replace />} />
              <Route path="/visitor" element={<VisitorPage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Routes>
          </main>
        </div>
      </RefreshProvider>
    </BrowserRouter>
  );
};

export default App;
