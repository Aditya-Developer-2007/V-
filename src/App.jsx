import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/navbar';
import Home from './pages/Home';
import MapView from './pages/MapView';
import BillAudit from './pages/BillAudit';
import SavingsWall from './pages/SavingsWall';
import MedicineSearch from './pages/MedicineSearch';
import './index.css';

function App() {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/map" element={<MapView />} />
            <Route path="/bill-audit" element={<BillAudit />} />
            <Route path="/savings" element={<SavingsWall />} />
            <Route path="/search" element={<MedicineSearch />} />
          </Routes>
        </main>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { fontFamily: 'Inter, sans-serif', borderRadius: '12px' },
            success: { iconTheme: { primary: '#10B981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#EF4444', secondary: '#fff' } },
          }}
        />
      </div>
    </Router>
  );
}

export default App;