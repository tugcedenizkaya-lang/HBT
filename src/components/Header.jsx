import React, { useContext } from 'react';
import { Menu, MessageSquare, Bell, User, Shield } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

// Uygulamanın üst bilgi çubuğu (Header)
export default function Header() {
  const { currentRole, setCurrentRole, currentUser, announcements, requests } = useContext(AppContext);
  const navigate = useNavigate();

  // Acil duyurular ve beklemedeki taleplerin toplamı bildirim sayısını belirler
  const urgentAnnouncements = announcements.filter(a => a.priority === 'Yüksek' || a.category === 'Acil').length;
  const pendingRequests = requests.filter(r => r.status === 'Beklemede').length;
  const notificationCount = urgentAnnouncements + pendingRequests;

  const handleRoleChange = (role) => {
    setCurrentRole(role);
    // Rol değiştiğinde uygun ana sayfaya yönlendir
    if (role === 'sakin') {
      navigate('/resident');
    } else {
      navigate('/admin');
    }
  };

  return (
    // Sabit konumlu (sticky), gölgeli üst çubuk kapsayıcısı
    <header className="h-16 bg-white flex items-center justify-between px-6 border-b border-gray-100 shadow-sm sticky top-0 z-10">
      
      {/* Sol taraf: Menü açıp/kapama butonu */}
      <div className="flex items-center gap-4">
        <button className="text-gray-500 hover:bg-gray-100 p-2 rounded-lg transition-colors sm:hidden">
          <Menu size={20} />
        </button>
        <div className="hidden sm:flex items-center gap-2">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
            Aktif Görünüm: {currentRole === 'sakin' ? 'Bina Sakini' : 'Bina Yöneticisi'}
          </span>
        </div>
      </div>
      
      {/* Sağ taraf: Profil, Bildirimler ve Rol Seçici */}
      <div className="flex items-center gap-4">
        
        {/* Rol Değiştirici (Sakin / Yönetici) */}
        <div className="flex items-center bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => handleRoleChange('sakin')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              currentRole === 'sakin'
                ? 'bg-white text-blue-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Sakin
          </button>
          <button
            onClick={() => handleRoleChange('yonetici')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              currentRole === 'yonetici'
                ? 'bg-[#1A237E] text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Yönetici
          </button>
        </div>

        {/* Mesajlar butonu */}
        <button className="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-lg hover:bg-gray-50 relative">
          <MessageSquare size={20} />
        </button>
        
        {/* Bildirimler butonu ve okunmamış bildirim uyarı sayısı */}
        <button 
          onClick={() => navigate(currentRole === 'sakin' ? '/announcements' : '/requests')}
          className="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-lg hover:bg-gray-50 relative"
          title={`${urgentAnnouncements} Acil Duyuru, ${pendingRequests} Bekleyen Talep`}
        >
          <Bell size={20} />
          {notificationCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center animate-pulse">
              {notificationCount}
            </span>
          )}
        </button>
        
        {/* Kullanıcı Profili Özeti */}
        <div 
          onClick={() => navigate(currentRole === 'sakin' ? '/resident' : '/admin')}
          className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors border border-gray-100"
        >
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentRole === 'sakin' ? 'bg-blue-100 text-blue-700' : 'bg-indigo-100 text-indigo-700'}`}>
            {currentRole === 'sakin' ? <User size={18} /> : <Shield size={18} />}
          </div>
          <div className="text-left hidden md:block">
            <p className="text-xs font-semibold text-gray-800 leading-tight">
              {currentRole === 'sakin' ? currentUser.name : 'Yönetici'}
            </p>
            <p className="text-[10px] text-gray-500 leading-none">
              {currentRole === 'sakin' ? currentUser.unit : 'Yönetim Modu'}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
