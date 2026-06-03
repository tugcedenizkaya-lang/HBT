import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';

// Sayfaların (Bileşenlerin) içe aktarılması
import Layout from './components/Layout';
import ResidentPanel from './pages/ResidentPanel';
import ResidentsList from './pages/ResidentsList';
import FinancialDashboard from './pages/FinancialDashboard';
import Requests from './pages/Requests';
import Services from './pages/Services';
import Announcements from './pages/Announcements';
import AdminPanel from './pages/AdminPanel';

// Ana Uygulama Bileşeni
function App() {
  return (
    <AppProvider>
      {/* Tarayıcı yönlendirme işlemleri için Router yapısı */}
      <Router>
        <Routes>
          {/* Tüm sayfaları sarmalayan Ana Düzen (Sidebar ve Header içeren Layout) */}
          <Route path="/" element={<Layout />}>
            {/* Kullanıcı siteye girdiğinde varsayılan olarak /resident (Sakin Paneli) sayfasına yönlendirir */}
            <Route index element={<Navigate to="/resident" replace />} />
            
            {/* Sakin Paneli Rotası */}
            <Route path="resident" element={<ResidentPanel />} />
            
            {/* Sakin Listesi (Yönetici) Rotası */}
            <Route path="residents-list" element={<ResidentsList />} />
            
            {/* Finansal Dashboard (Gelir-Gider) Rotası */}
            <Route path="financial" element={<FinancialDashboard />} />

            {/* Talep Takibi Rotası */}
            <Route path="requests" element={<Requests />} />

            {/* Hizmet Takibi Rotası */}
            <Route path="services" element={<Services />} />

            {/* Duyurular Rotası */}
            <Route path="announcements" element={<Announcements />} />

            {/* Yönetim Paneli Rotası */}
            <Route path="admin" element={<AdminPanel />} />
          </Route>
        </Routes>
      </Router>
    </AppProvider>
  );
}

export default App;
