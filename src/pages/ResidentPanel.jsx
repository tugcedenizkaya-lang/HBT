import React, { useContext, useState } from 'react';
import { 
  ChevronRight, Calendar, User, Wrench, Shield, Check, Info, AlertTriangle, Play, X, Trash2
} from 'lucide-react';
import { AppContext } from '../context/AppContext';

export default function ResidentPanel() {
  const { 
    residents, requests, announcements, reservations, currentUser,
    payResidentDues, addRequest, addReservation, cancelReservation
  } = useContext(AppContext);

  // Mevcut kullanıcının aidat bilgisini al
  const currentResidentData = residents.find(r => r.id === currentUser.id) || currentUser;
  const duesAmount = currentResidentData.dues || 0;

  // Modallar için State'ler
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

  // Ödeme Form State'leri
  const [paymentData, setPaymentData] = useState({ name: currentUser.name, cardNumber: '', expiry: '', cvv: '' });
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Talep Form State'leri
  const [requestData, setRequestData] = useState({ title: '', category: 'Arıza', priority: 'Orta', description: '' });

  // Rezervasyon Form State'leri
  const [reserveData, setReserveData] = useState({
    facility: 'Spor Salonu',
    date: new Date().toISOString().split('T')[0],
    timeSlot: '10:00 - 12:00'
  });
  const [reserveError, setReserveError] = useState('');

  // Kullanıcının kendi talepleri ve rezervasyonları
  const userRequests = requests.filter(r => r.residentName === currentUser.name || r.unit === currentUser.unit);
  const userReservations = reservations.filter(r => r.residentName === currentUser.name || r.unit === currentUser.unit);

  // Dues Ödeme İşlemi
  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    if (paymentData.cardNumber.replace(/\s/g, '').length < 16) {
      alert('Lütfen 16 haneli geçerli bir kart numarası giriniz.');
      return;
    }
    setPaymentLoading(true);
    setTimeout(() => {
      setPaymentLoading(false);
      setPaymentSuccess(true);
      setTimeout(() => {
        payResidentDues(currentUser.id, duesAmount, 'Banka');
        setShowPaymentModal(false);
        setPaymentSuccess(false);
        setPaymentData({ name: currentUser.name, cardNumber: '', expiry: '', cvv: '' });
      }, 1500);
    }, 2000);
  };

  // Talep Gönderme İşlemi
  const handleRequestSubmit = (e) => {
    e.preventDefault();
    if (!requestData.title || !requestData.description) {
      alert('Lütfen tüm alanları doldurunuz.');
      return;
    }
    addRequest(requestData);
    setShowRequestModal(false);
    setRequestData({ title: '', category: 'Arıza', priority: 'Orta', description: '' });
  };

  // Rezervasyon Gönderme İşlemi
  const handleReserveSubmit = (e) => {
    e.preventDefault();
    setReserveError('');

    // Çakışma kontrolü
    const isConflict = reservations.some(
      r => r.facility === reserveData.facility && r.date === reserveData.date && r.timeSlot === reserveData.timeSlot
    );

    if (isConflict) {
      setReserveError('Bu tarih ve saat aralığında zaten dolu. Lütfen başka bir slot seçin.');
      return;
    }

    addReservation(reserveData);
    setShowReserveModal(false);
  };

  // Kart numarasını biçimlendirme helperı
  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Bina Sakini Paneli</h2>
        <p className="text-xs text-gray-400">Daireniz ile ilgili finansal durum, aktif talepler ve ortak alan rezervasyonlarını yönetin</p>
      </div>

      {/* Üst Kısım: 3'lü Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Modül 1: Kişisel Mali Durum Kartı */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-gray-800">Kişisel Mali Durum</h3>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${duesAmount > 0 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                {duesAmount > 0 ? 'Borçlu' : 'Borçsuz'}
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-4 my-6">
              <div>
                <p className="text-xs text-gray-400 mb-1">Bekleyen Aidat</p>
                <p className={`text-2xl font-bold ${duesAmount > 0 ? 'text-red-500' : 'text-gray-800'}`}>{duesAmount} TL</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">Son Ödeme</p>
                <p className="text-sm font-semibold text-gray-800 mt-1">15/06/2026</p>
              </div>
            </div>
          </div>
          
          <button 
            disabled={duesAmount === 0}
            onClick={() => setShowPaymentModal(true)}
            className={`w-full font-bold py-3 rounded-xl transition-all ${
              duesAmount > 0 
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md cursor-pointer' 
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            {duesAmount > 0 ? 'Aidat Ödeme Yap' : 'Ödenecek Borç Yok'}
          </button>
        </div>

        {/* Modül 2: Aktif Taleplerim Kartı */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between h-[230px]">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-base font-bold text-gray-800">Aktif Taleplerim</h3>
            <button 
              onClick={() => setShowRequestModal(true)}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Yeni Talep
            </button>
          </div>
          
          <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
            {userRequests.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-gray-400 italic">
                Aktif talebiniz bulunmuyor.
              </div>
            ) : (
              userRequests.map((req) => (
                <div key={req.id} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl hover:bg-gray-100/70 transition-colors">
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <div className={`w-2 h-2 rounded-full shrink-0 ${
                      req.status === 'Beklemede' ? 'bg-orange-400' : req.status === 'İşlemde' ? 'bg-blue-500' : 'bg-green-500'
                    }`}></div>
                    <div className="truncate">
                      <p className="text-xs font-bold text-gray-800 truncate">{req.title}</p>
                      <p className="text-[10px] text-gray-400 capitalize">{req.status.toLowerCase()}</p>
                    </div>
                  </div>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                    req.priority === 'Yüksek' ? 'bg-red-50 text-red-600' : req.priority === 'Orta' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {req.priority}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Modül 3: Duyuru Panosu Kartı */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between h-[230px]">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-base font-bold text-gray-800">Duyuru Panosu</h3>
            <ChevronRight size={16} className="text-gray-400" />
          </div>
          
          <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
            {announcements.map((ann) => (
              <div 
                key={ann.id} 
                onClick={() => setSelectedAnnouncement(ann)}
                className="p-2.5 border border-gray-100 rounded-xl hover:bg-blue-50/20 cursor-pointer hover:border-blue-200 transition-all flex flex-col gap-1"
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${
                    ann.priority === 'Yüksek' ? 'bg-red-50 text-red-500' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {ann.category}
                  </span>
                  <span className="text-[9px] text-gray-400">{ann.date}</span>
                </div>
                <h4 className="text-xs font-bold text-gray-700 truncate">{ann.title}</h4>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Alt Kısım: Sakin Bilgisi, Rezervasyonlar ve Takvim */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Modül 4: Sakin Bilgileri */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
          <span className="bg-green-50 text-green-700 text-[10px] font-bold px-2.5 py-1 rounded-md mb-4 uppercase">
            {currentResidentData.type}
          </span>
          <div className="w-16 h-16 bg-blue-100 rounded-full mb-3 flex items-center justify-center text-blue-600 font-extrabold text-xl border-2 border-blue-200">
            {currentUser.name.split(' ').map(n => n[0]).join('')}
          </div>
          <h4 className="text-sm font-bold text-gray-800">{currentUser.name}</h4>
          <p className="text-xs text-gray-400 mt-1">{currentUser.unit}</p>
          <div className="w-full border-t border-gray-50 mt-4 pt-3 text-[11px] text-gray-500 space-y-1">
             <p>{currentUser.email}</p>
             <p>{currentUser.phone}</p>
          </div>
        </div>

        {/* Modül 5: Hizmet Rezervasyonları Listesi */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 md:col-span-2 flex flex-col justify-between min-h-[250px]">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-base font-bold text-gray-800">Ortak Alan Rezervasyonlarım</h3>
              <p className="text-[10px] text-gray-400">Gym, otopark ve havuz kullanım haklarınız</p>
            </div>
            <button 
              onClick={() => setShowReserveModal(true)}
              className="bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
            >
              Rezervasyon Yap
            </button>
          </div>

          <div className="space-y-2.5 overflow-y-auto flex-1 max-h-[160px] pr-1">
            {userReservations.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-xs text-gray-400 italic">
                Aktif rezervasyonunuz bulunmuyor.
              </div>
            ) : (
              userReservations.map((res) => (
                <div key={res.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-red-50/20 group transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm">
                      {res.facility[0]}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-800">{res.facility}</p>
                      <p className="text-[10px] text-gray-400">{res.date} • {res.timeSlot}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => cancelReservation(res.id)}
                    className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                    title="İptal Et"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Modül 6: Hizmet Takvimi */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Hizmet Takvimi</h3>
              <span className="text-[10px] font-bold text-blue-600">Haziran 2026</span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-gray-400 mb-2">
              <div>Pz</div><div>Sa</div><div>Ça</div><div>Pe</div><div>Cu</div><div>Ct</div><div>Pa</div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-gray-700">
               <div className="text-gray-300">28</div><div className="text-gray-300">29</div><div className="text-gray-300">30</div><div className="text-gray-300">31</div>
               <div>1</div><div>2</div><div>3</div>
               <div>4</div><div>5</div><div>6</div>
               {/* Aktif olarak seçili/rezervasyonlu gün */}
               <div className="bg-blue-600 text-white rounded-full w-5 h-5 mx-auto flex items-center justify-center font-bold">7</div>
               <div>8</div><div>9</div><div>10</div>
               <div>11</div><div>12</div><div>13</div><div>14</div>
               <div>15</div><div>16</div><div>17</div>
            </div>
          </div>
          <div className="border-t border-gray-50 mt-4 pt-3 flex gap-2 items-center text-[10px] text-gray-400">
             <div className="w-2.5 h-2.5 bg-blue-600 rounded-full"></div>
             <span>7 Haziran (Rezerve Gün)</span>
          </div>
        </div>

      </div>

      {/* MODAL 1: Aidat Ödeme Modalı */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setShowPaymentModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>

            {paymentSuccess ? (
              <div className="flex flex-col items-center justify-center py-8 space-y-4">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-3xl font-extrabold animate-bounce">
                  <Check size={32} />
                </div>
                <h3 className="text-lg font-bold text-gray-800">Ödeme Başarılı!</h3>
                <p className="text-xs text-gray-500 text-center">Ödemeniz alındı ve aidat borcunuz kapatıldı. Teşekkür ederiz.</p>
              </div>
            ) : (
              <>
                <h3 className="text-lg font-bold text-gray-800 mb-2">Aidat Borcu Öde</h3>
                <p className="text-xs text-gray-400 mb-6">Kart bilgilerini girerek {duesAmount} TL borcunuzu ödeyin.</p>
                
                <form onSubmit={handlePaymentSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Kart Sahibinin Adı</label>
                    <input 
                      type="text" 
                      required
                      value={paymentData.name}
                      onChange={(e) => setPaymentData({ ...paymentData, name: e.target.value })}
                      placeholder="Ad Soyad"
                      className="w-full text-sm border border-gray-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-gray-700"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Kart Numarası</label>
                    <input 
                      type="text" 
                      required
                      maxLength="19"
                      value={paymentData.cardNumber}
                      onChange={(e) => setPaymentData({ ...paymentData, cardNumber: formatCardNumber(e.target.value) })}
                      placeholder="0000 0000 0000 0000"
                      className="w-full text-sm border border-gray-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-gray-700"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Son Kullanma</label>
                      <input 
                        type="text" 
                        required
                        maxLength="5"
                        placeholder="AA/YY"
                        value={paymentData.expiry}
                        onChange={(e) => setPaymentData({ ...paymentData, expiry: e.target.value })}
                        className="w-full text-sm border border-gray-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-gray-700 text-center"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">CVC / CVV</label>
                      <input 
                        type="password" 
                        required
                        maxLength="3"
                        placeholder="***"
                        value={paymentData.cvv}
                        onChange={(e) => setPaymentData({ ...paymentData, cvv: e.target.value })}
                        className="w-full text-sm border border-gray-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-gray-700 text-center"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={paymentLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors mt-4 flex items-center justify-center gap-2"
                  >
                    {paymentLoading ? (
                      <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      `Ödemeyi Tamamla (${duesAmount} TL)`
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* MODAL 2: Yeni Talep Ekleme Modalı */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setShowRequestModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>

            <h3 className="text-lg font-bold text-gray-800 mb-1">Yeni Hizmet / Arıza Talebi Bildir</h3>
            <p className="text-xs text-gray-400 mb-6">Yönetime iletmek istediğiniz temizlik, arıza veya diğer konuları bildirin.</p>

            <form onSubmit={handleRequestSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Talep Başlığı</label>
                <input 
                  type="text" 
                  required
                  placeholder="Sorunu kısaca tanımlayın"
                  value={requestData.title}
                  onChange={(e) => setRequestData({ ...requestData, title: e.target.value })}
                  className="w-full text-sm border border-gray-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-gray-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Kategori</label>
                  <select
                    value={requestData.category}
                    onChange={(e) => setRequestData({ ...requestData, category: e.target.value })}
                    className="w-full text-sm border border-gray-200 rounded-lg p-2.5 outline-none focus:border-blue-500 bg-white text-gray-700"
                  >
                    <option value="Arıza">Arıza / Onarım</option>
                    <option value="Temizlik">Temizlik</option>
                    <option value="Güvenlik">Güvenlik</option>
                    <option value="Peyzaj">Peyzaj / Çevre</option>
                    <option value="Diğer">Diğer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Öncelik</label>
                  <select
                    value={requestData.priority}
                    onChange={(e) => setRequestData({ ...requestData, priority: e.target.value })}
                    className="w-full text-sm border border-gray-200 rounded-lg p-2.5 outline-none focus:border-blue-500 bg-white text-gray-700"
                  >
                    <option value="Düşük">Düşük</option>
                    <option value="Orta">Orta</option>
                    <option value="Yüksek">Yüksek (Acil)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Açıklama / Detaylar</label>
                <textarea 
                  required
                  rows="3"
                  placeholder="Detaylı açıklama yazın..."
                  value={requestData.description}
                  onChange={(e) => setRequestData({ ...requestData, description: e.target.value })}
                  className="w-full text-sm border border-gray-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-gray-700"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl transition-colors mt-2"
              >
                Talebi Gönder
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Yeni Rezervasyon Modalı */}
      {showReserveModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setShowReserveModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>

            <h3 className="text-lg font-bold text-gray-800 mb-1">Ortak Alan Rezervasyonu</h3>
            <p className="text-xs text-gray-400 mb-6">Sosyal tesisler veya otopark için yerinizi ayırtın.</p>

            <form onSubmit={handleReserveSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Rezervasyon Alanı</label>
                <select
                  value={reserveData.facility}
                  onChange={(e) => setReserveData({ ...reserveData, facility: e.target.value })}
                  className="w-full text-sm border border-gray-200 rounded-lg p-2.5 outline-none focus:border-blue-500 bg-white text-gray-700"
                >
                  <option value="Spor Salonu">Spor Salonu (Gym)</option>
                  <option value="Misafir Otoparkı">Misafir Otoparkı</option>
                  <option value="Toplantı Odası">Toplantı Odası</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Tarih</label>
                <input 
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={reserveData.date}
                  onChange={(e) => setReserveData({ ...reserveData, date: e.target.value })}
                  className="w-full text-sm border border-gray-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-gray-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Saat Aralığı</label>
                <select
                  value={reserveData.timeSlot}
                  onChange={(e) => setReserveData({ ...reserveData, timeSlot: e.target.value })}
                  className="w-full text-sm border border-gray-200 rounded-lg p-2.5 outline-none focus:border-blue-500 bg-white text-gray-700"
                >
                  <option value="08:00 - 10:00">08:00 - 10:00</option>
                  <option value="10:00 - 12:00">10:00 - 12:00</option>
                  <option value="12:00 - 14:00">12:00 - 14:00</option>
                  <option value="14:00 - 16:00">14:00 - 16:00</option>
                  <option value="16:00 - 18:00">16:00 - 18:00</option>
                  <option value="18:00 - 20:00">18:00 - 20:00</option>
                  <option value="20:00 - 22:00">20:00 - 22:00</option>
                </select>
              </div>

              {reserveError && (
                <div className="flex gap-2 p-3 bg-red-50 text-red-600 rounded-xl text-xs font-medium">
                  <AlertTriangle size={16} className="shrink-0" />
                  <span>{reserveError}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl transition-colors mt-2"
              >
                Rezervasyonu Tamamla
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: Duyuru Detayı Modalı */}
      {selectedAnnouncement && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setSelectedAnnouncement(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                selectedAnnouncement.priority === 'Yüksek' ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'
              }`}>
                {selectedAnnouncement.category}
              </span>
              <span className="text-[10px] text-gray-400">{selectedAnnouncement.date}</span>
            </div>
            
            <h3 className="text-base font-bold text-gray-800 mb-4">{selectedAnnouncement.title}</h3>
            <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{selectedAnnouncement.content}</p>
            
            <button
              onClick={() => setSelectedAnnouncement(null)}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2 rounded-xl text-xs transition-colors mt-6"
            >
              Kapat
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
