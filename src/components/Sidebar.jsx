import React from 'react';
import { NavLink } from 'react-router-dom';
// İkonların içe aktarılması
import { 
  Building, 
  Wallet, 
  Users, 
  ClipboardList, 
  Wrench, 
  Bell, 
  LayoutDashboard 
} from 'lucide-react';
import clsx from 'clsx'; // Koşullu sınıf isimleri oluşturmak için yardımcı kütüphane

// Sol menüde yer alacak yönlendirme linklerinin verisi
const navItems = [
  { name: 'Finans', icon: Wallet, path: '/financial' },
  { name: 'Sakin Paneli', icon: Users, path: '/resident' },
  { name: 'Sakin Listesi', icon: ClipboardList, path: '/residents-list' },
  { name: 'Talep Takibi', icon: Wrench, path: '/requests' },
  { name: 'Hizmet Takibi', icon: Building, path: '/services' },
  { name: 'Duyurular', icon: Bell, path: '/announcements' },
  { name: 'Yönetim Paneli', icon: LayoutDashboard, path: '/admin' },
];

// Uygulamanın sol tarafındaki gezinme menüsü (Sidebar)
export default function Sidebar() {
  return (
    // Sabit pozisyonlu, yüksekliği ekran kadar olan yan menü kapsayıcısı
    <aside className="w-64 bg-[#1A237E] text-white h-screen flex flex-col fixed left-0 top-0">
      
      {/* Logo ve Uygulama İsmi Kısmı */}
      <div className="p-6 flex items-center gap-3 border-b border-white/10">
        <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
          <Building size={20} className="text-white" />
        </div>
        <h1 className="text-xl font-bold tracking-wide">Dijital Yönetim</h1>
      </div>
      
      {/* Menü Linklerinin Listelendiği Alan */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map((item) => (
          // NavLink: Tıklandığında sayfa yenilemeden rotayı değiştirir ve aktif rotayı tespit eder
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              clsx(
                // Temel buton stilleri
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                // Eğer sayfa aktifse uygulanacak stiller, değilse varsayılan stiller
                isActive 
                  ? "bg-white/10 text-white font-medium" 
                  : "text-white/70 hover:bg-white/5 hover:text-white"
              )
            }
          >
            {/* Dinamik olarak menü ikonunu oluşturur */}
            <item.icon size={20} />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
