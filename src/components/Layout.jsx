import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

// Tüm sayfaların iskeletini (Layout) oluşturan bileşen
export default function Layout() {
  return (
    // Ekranın tamamını kaplayan, arka plan rengine sahip ana kapsayıcı
    <div className="flex h-screen bg-[#F4F7FE] overflow-hidden">
      
      {/* Sol taraftaki sabit navigasyon menüsü */}
      <Sidebar />
      
      {/* Sağ taraftaki ana içerik alanı (Sidebar'ın genişliği kadar soldan boşluk bırakır: ml-64) */}
      <div className="flex-1 flex flex-col ml-64 overflow-hidden">
        
        {/* Üst bilgi çubuğu (Kullanıcı profili, bildirimler vb.) */}
        <Header />
        
        {/* Sayfaların değişen içeriklerinin yüklendiği ana kaydırılabilir alan */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            {/* React Router Outlet: Geçerli url'ye göre değişen sayfayı buraya çizer */}
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
