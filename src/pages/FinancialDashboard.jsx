import React, { useContext, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid,
  PieChart, Pie, Cell
} from 'recharts';
import { Download, Info, Wallet, Building2, Plus, X } from 'lucide-react';
import { AppContext } from '../context/AppContext';

export default function FinancialDashboard() {
  const { transactions, addTransaction, residents } = useContext(AppContext);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTx, setNewTx] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'expense',
    category: 'Bakım',
    amount: '',
    method: 'Banka',
    description: ''
  });

  // Başlangıç bakiyeleri ve dinamik hesaplama
  const initialBank = 150000;
  const initialCash = 100000;

  const bankTransactionsSum = transactions.reduce((acc, t) => {
    if (t.method === 'Banka') {
      return acc + (t.type === 'income' ? t.amount : -t.amount);
    }
    return acc;
  }, 0);

  const cashTransactionsSum = transactions.reduce((acc, t) => {
    if (t.method === 'Nakit') {
      return acc + (t.type === 'income' ? t.amount : -t.amount);
    }
    return acc;
  }, 0);

  const bankBalance = initialBank + bankTransactionsSum;
  const cashBalance = initialCash + cashTransactionsSum;
  const totalBalance = bankBalance + cashBalance;

  // Dönem Kalan Para (Toplam Gelir - Toplam Gider)
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const netIncome = totalIncome - totalExpense;

  // Aidat Tahsilat Oranı (Sakin Listesinden dinamik hesaplama)
  const totalRes = residents.length;
  const paidRes = residents.filter(r => r.status === 'paid').length;
  const duesCollectionRate = totalRes > 0 ? Math.round((paidRes / totalRes) * 100) : 100;

  // Ay İsimleri Haritası
  const monthMap = {
    '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr',
    '05': 'May', '06': 'Jun', '07': 'Jul', '08': 'Aug',
    '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dec'
  };

  // Grafikler için Aylık Veri Gruplama
  const monthlyDataMap = {};
  Object.values(monthMap).forEach(m => {
    monthlyDataMap[m] = { name: m, gelir: 0, gider: 0, val: 0, count: 0, paidCount: 0 };
  });

  // Mevcut işlemleri aylara göre dağıt
  transactions.forEach(t => {
    const monthKey = t.date.split('-')[1]; // e.g. '05'
    const monthName = monthMap[monthKey];
    if (monthName && monthlyDataMap[monthName]) {
      if (t.type === 'income') {
        monthlyDataMap[monthName].gelir += t.amount;
        if (t.category === 'Aidat') {
          monthlyDataMap[monthName].val += t.amount;
        }
      } else {
        monthlyDataMap[monthName].gider += t.amount;
      }
    }
  });

  // Recharts için gelir-gider çizgisi verisi
  const gelirGiderData = Object.values(monthMap).map(m => ({
    name: m,
    gelir: monthlyDataMap[m].gelir,
    gider: monthlyDataMap[m].gider
  }));

  // Recharts için aidat tahsilat sütun grafik verisi
  // Gerçekçi görünmesi için varsayılan tahsilat oranlarını ve eklenen aidatları yansıt
  const initialTahsilatRates = {
    'Jan': 90, 'Feb': 85, 'Mar': 95, 'Apr': 92, 'May': 88, 'Jun': duesCollectionRate
  };
  const tahsilatData = Object.values(monthMap).map(m => ({
    name: m,
    val: initialTahsilatRates[m] || (monthlyDataMap[m].gelir > 0 ? Math.min(100, Math.round((monthlyDataMap[m].val / (monthlyDataMap[m].gelir || 1)) * 100)) : 0)
  })).filter(d => d.val > 0 || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].includes(d.name));

  // Pasta Grafiği İçin Gider Dağılımı Hesaplama
  const expenseCategories = {
    'Bakım': { name: 'Bakım', value: 0, color: '#3b82f6' },
    'Personel': { name: 'Personel', value: 0, color: '#10b981' },
    'Ortak Alan': { name: 'Ortak Alan', value: 0, color: '#f59e0b' },
    'Yönetim': { name: 'Yönetim', value: 0, color: '#ef4444' },
  };

  let totalExpenseFiltered = 0;
  transactions.filter(t => t.type === 'expense').forEach(t => {
    if (expenseCategories[t.category]) {
      expenseCategories[t.category].value += t.amount;
      totalExpenseFiltered += t.amount;
    }
  });

  const pieData = Object.values(expenseCategories).map(item => ({
    ...item,
    value: totalExpenseFiltered > 0 ? Math.round((item.value / totalExpenseFiltered) * 100) : 25
  }));

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newTx.amount || isNaN(newTx.amount) || Number(newTx.amount) <= 0) {
      alert('Lütfen geçerli bir tutar giriniz.');
      return;
    }
    addTransaction(newTx);
    setShowAddModal(false);
    setNewTx({
      date: new Date().toISOString().split('T')[0],
      type: 'expense',
      category: 'Bakım',
      amount: '',
      method: 'Banka',
      description: ''
    });
  };

  const downloadCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Tarih,Tip,Kategori,Tutar,Odeme Yontemi,Aciklama\n";
    transactions.forEach(t => {
      csvContent += `${t.date},${t.type === 'income' ? 'Gelir' : 'Gider'},${t.category},${t.amount},${t.method},${t.description}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `finans_raporu_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Sayfanın genel sınırlarını belirleyen beyaz arkaplanlı kart */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col">
         
         {/* Üst Kısım: Sayfa Başlığı ve İşlemler */}
         <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
               <h2 className="text-xl font-bold text-gray-800">Gelir-Gider Dashboard (Mali Durum Özeti)</h2>
               <p className="text-xs text-gray-400">Apartman bütçesi ve güncel harcama/tahsilat durumunu takip edin</p>
            </div>
            <div className="flex gap-2">
               <button 
                  onClick={downloadCSV}
                  className="flex items-center gap-2 text-sm border border-gray-200 rounded-lg px-4 py-2 hover:bg-gray-50 text-gray-600 font-medium transition-colors"
               >
                  <Download size={16} /> Rapor İndir
               </button>
               <button 
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center gap-2 bg-[#1A237E] hover:bg-[#151c66] text-white font-medium text-sm px-4 py-2 rounded-lg transition-colors shadow-sm"
               >
                  <Plus size={16} /> Gelir / Gider Ekle
               </button>
            </div>
         </div>

         {/* Orta Kısım: 3'lü Kritik Veri ve Grafik Grid'i */}
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            
            {/* Widget 1: Dönem Sonu Nakit Mevcudu (Toplam Bakiye Gösterimi) */}
            <div className="bg-gradient-to-br from-[#1A237E] to-blue-900 rounded-2xl p-6 text-white relative overflow-hidden flex flex-col justify-between shadow-lg">
               <div>
                  <h3 className="text-sm font-medium text-white/80 mb-2">Dönem Sonu Toplam Bakiye</h3>
                  <p className="text-4xl font-extrabold tracking-tight">{totalBalance.toLocaleString('tr-TR')} TL</p>
               </div>
               <div className="mt-6 flex justify-between items-center text-xs text-white/70">
                  <span>Banka + Kasa Toplamı</span>
                  <div className="flex gap-1.5">
                     <span className="bg-white/10 px-2 py-0.5 rounded">Aktif</span>
                  </div>
               </div>
               {/* Arkaplan dekoratif ışıltı efekti */}
               <div className="absolute -right-10 -top-10 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
            </div>

            {/* Widget 2: Yıllık Aidat Tahsilatı Oranı (Sütun Grafik / Bar Chart) */}
            <div className="border border-gray-100 rounded-2xl p-6 shadow-sm flex flex-col">
               <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-800">Aidat Tahsilat Oranı</h3>
                    <p className="text-xs text-gray-400">Şu anki aktif dönem: %{duesCollectionRate}</p>
                  </div>
                  <Info size={16} className="text-gray-400" />
               </div>
               <div className="h-32 flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={tahsilatData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                        <YAxis axisLine={false} tickLine={false} domain={[0, 100]} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                        <Tooltip formatter={(value) => `%${value}`} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }} />
                        <Bar dataKey="val" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={20} />
                     </BarChart>
                  </ResponsiveContainer>
               </div>
            </div>

            {/* Widget 3: Aylık Gider Dağılımı (Pasta Grafik / Pie Chart) */}
            <div className="border border-gray-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
               <h3 className="text-sm font-semibold text-gray-800 mb-3">Aylık Gider Dağılımı (Kategori Bazlı)</h3>
               <div className="flex items-center gap-6 flex-1">
                  {/* Sol Kısım: Pasta Grafik Alanı */}
                  <div className="w-24 h-24 flex-shrink-0">
                     <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                           <Pie data={pieData} innerRadius={25} outerRadius={40} paddingAngle={2} dataKey="value">
                              {pieData.map((entry, index) => (
                                 <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                           </Pie>
                           <Tooltip formatter={(value) => `%${value}`} />
                        </PieChart>
                     </ResponsiveContainer>
                  </div>
                  {/* Sağ Kısım: Grafik Renk Açıklamaları (Legend) */}
                  <div className="flex-1 space-y-1.5">
                     {pieData.map((item) => (
                        <div key={item.name} className="flex items-center justify-between text-[11px]">
                           <div className="flex items-center gap-1.5">
                              <div className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: item.color}}></div>
                              <span className="text-gray-600 font-medium">{item.name}</span>
                           </div>
                           <span className="font-bold text-gray-800">%{item.value}</span>
                        </div>
                     ))}
                  </div>
               </div>
            </div>

         </div>

         {/* Alt Kısım: Alt Grafik (Karşılaştırma) ve Ekstra Veriler */}
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Widget 4: Gelir-Gider Karşılaştırması (Çizgi Grafik / Line Chart) - 2 sütun genişliğinde kaplar */}
            <div className="border border-gray-100 rounded-2xl p-6 md:col-span-2 shadow-sm">
               <div className="flex justify-between items-center mb-4">
                  <div>
                     <h3 className="text-sm font-semibold text-gray-800">Gelir - Gider Karşılaştırması (Aylık)</h3>
                     <p className="text-xs text-gray-400">Aylık toplam bütçe girdisi ve çıktıları</p>
                  </div>
                  {/* Grafik Renk Tanımlamaları */}
                  <div className="flex items-center gap-4 text-xs font-semibold">
                     <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-500"></div><span className="text-gray-600">Gelir</span></div>
                     <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-500"></div><span className="text-gray-600">Gider</span></div>
                  </div>
               </div>
               <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                     <LineChart data={gelirGiderData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                        <Tooltip formatter={(value) => `${value} TL`} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                        {/* Gelir Çizgisi (Mavi) */}
                        <Line type="monotone" dataKey="gelir" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                        {/* Gider Çizgisi (Kırmızı) */}
                        <Line type="monotone" dataKey="gider" stroke="#ef4444" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                     </LineChart>
                  </ResponsiveContainer>
               </div>
            </div>

            {/* Widget 5: Yan taraftaki özet bakiyeler listesi (Dönem, Kasa ve Banka Kalan Parası) */}
            <div className="flex flex-col gap-4">
               {/* Dönem Kalan Para (Büyük Vurgulu Kutu) */}
               <div className="border border-gray-100 rounded-2xl p-6 bg-gray-50 flex-1 flex flex-col justify-center shadow-sm">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Dönem Net Kâr / Zarar</h3>
                  <p className={`text-3xl font-extrabold ${netIncome >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                     {netIncome >= 0 ? '+' : ''}{netIncome.toLocaleString('tr-TR')} TL
                  </p>
                  <p className="text-[10px] text-gray-400 mt-2">Dönem içi toplam gelir: {totalIncome.toLocaleString('tr-TR')} TL<br />Dönem içi toplam gider: {totalExpense.toLocaleString('tr-TR')} TL</p>
               </div>
               
               <div className="grid grid-cols-2 gap-4 flex-1">
                  {/* Kasada Kalan Para Detayı */}
                  <div className="border border-gray-100 rounded-2xl p-4 flex flex-col justify-between shadow-sm hover:border-gray-200 transition-colors">
                     <div className="flex justify-between items-start">
                        <h3 className="text-xs font-semibold text-gray-600 leading-snug">Kasa Bakiyesi</h3>
                        <div className="bg-green-50 p-1.5 rounded-lg text-green-600"><Wallet size={14} /></div>
                     </div>
                     <p className="text-lg font-bold text-gray-800 mt-2">{cashBalance.toLocaleString('tr-TR')} TL</p>
                  </div>
                  {/* Bankada Kalan Para Detayı */}
                  <div className="border border-gray-100 rounded-2xl p-4 flex flex-col justify-between shadow-sm hover:border-gray-200 transition-colors">
                     <div className="flex justify-between items-start">
                        <h3 className="text-xs font-semibold text-gray-600 leading-snug">Banka Bakiyesi</h3>
                        <div className="bg-blue-50 p-1.5 rounded-lg text-blue-600"><Building2 size={14} /></div>
                     </div>
                     <p className="text-lg font-bold text-gray-800 mt-2">{bankBalance.toLocaleString('tr-TR')} TL</p>
                  </div>
               </div>
            </div>

         </div>

         {/* Son 5 İşlem Listesi */}
         <div className="mt-8 border border-gray-100 rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-bold text-gray-800 mb-4">Son Finansal Kayıtlar</h3>
            <div className="overflow-x-auto">
               <table className="w-full text-left text-xs text-gray-600">
                  <thead>
                     <tr className="border-b border-gray-100 pb-2 text-gray-400 font-medium">
                        <th className="py-2">Tarih</th>
                        <th className="py-2">Tür</th>
                        <th className="py-2">Kategori</th>
                        <th className="py-2">Açıklama</th>
                        <th className="py-2">Yöntem</th>
                        <th className="py-2 text-right">Tutar</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                     {transactions.slice(0, 5).map((t) => (
                        <tr key={t.id} className="hover:bg-gray-50/50">
                           <td className="py-2.5">{t.date}</td>
                           <td className="py-2.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.type === 'income' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                 {t.type === 'income' ? 'Gelir' : 'Gider'}
                              </span>
                           </td>
                           <td className="py-2.5 font-medium text-gray-800">{t.category}</td>
                           <td className="py-2.5 text-gray-500">{t.description}</td>
                           <td className="py-2.5">{t.method}</td>
                           <td className={`py-2.5 text-right font-bold ${t.type === 'income' ? 'text-green-600' : 'text-red-500'}`}>
                              {t.type === 'income' ? '+' : '-'}{t.amount.toLocaleString('tr-TR')} TL
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>

      </div>

      {/* Gelir / Gider Ekleme Modalı */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
             <button 
                onClick={() => setShowAddModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 rounded-lg transition-colors"
             >
                <X size={20} />
             </button>

             <h3 className="text-lg font-bold text-gray-800 mb-4">Yeni Finansal Kayıt Ekle</h3>
             
             <form onSubmit={handleAddSubmit} className="space-y-4">
                <div>
                   <label className="block text-xs font-semibold text-gray-500 mb-1">İşlem Tipi</label>
                   <div className="grid grid-cols-2 gap-2 bg-gray-50 p-1 rounded-xl">
                      <button
                         type="button"
                         onClick={() => setNewTx({ ...newTx, type: 'income', category: 'Aidat' })}
                         className={`py-2 rounded-lg text-xs font-bold transition-all ${
                            newTx.type === 'income' 
                               ? 'bg-green-600 text-white shadow-sm' 
                               : 'text-gray-500 hover:text-gray-700'
                         }`}
                      >
                         Gelir (Tahsilat)
                      </button>
                      <button
                         type="button"
                         onClick={() => setNewTx({ ...newTx, type: 'expense', category: 'Bakım' })}
                         className={`py-2 rounded-lg text-xs font-bold transition-all ${
                            newTx.type === 'expense' 
                               ? 'bg-red-500 text-white shadow-sm' 
                               : 'text-gray-500 hover:text-gray-700'
                         }`}
                      >
                         Gider (Harcama)
                      </button>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1">Kategori</label>
                      <select
                         value={newTx.category}
                         onChange={(e) => setNewTx({ ...newTx, category: e.target.value })}
                         className="w-full text-sm border border-gray-200 rounded-lg p-2 bg-white text-gray-700 outline-none focus:border-blue-500"
                      >
                         {newTx.type === 'income' ? (
                            <>
                               <option value="Aidat">Aidat</option>
                               <option value="Diğer">Diğer</option>
                            </>
                         ) : (
                            <>
                               <option value="Bakım">Bakım / Onarım</option>
                               <option value="Personel">Personel Gideri</option>
                               <option value="Ortak Alan">Ortak Alan Gideri</option>
                               <option value="Yönetim">Yönetim Gideri</option>
                            </>
                         )}
                      </select>
                   </div>
                   <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1">Ödeme Yöntemi</label>
                      <select
                         value={newTx.method}
                         onChange={(e) => setNewTx({ ...newTx, method: e.target.value })}
                         className="w-full text-sm border border-gray-200 rounded-lg p-2 bg-white text-gray-700 outline-none focus:border-blue-500"
                      >
                         <option value="Banka">Banka Havalesi</option>
                         <option value="Nakit">Nakit (Elden Kasa)</option>
                      </select>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1">Tarih</label>
                      <input
                         type="date"
                         required
                         value={newTx.date}
                         onChange={(e) => setNewTx({ ...newTx, date: e.target.value })}
                         className="w-full text-sm border border-gray-200 rounded-lg p-2 text-gray-700 outline-none focus:border-blue-500"
                      />
                   </div>
                   <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1">Tutar (TL)</label>
                      <input
                         type="number"
                         required
                         min="1"
                         placeholder="Tutar girin"
                         value={newTx.amount}
                         onChange={(e) => setNewTx({ ...newTx, amount: e.target.value })}
                         className="w-full text-sm border border-gray-200 rounded-lg p-2 text-gray-700 outline-none focus:border-blue-500"
                      />
                   </div>
                </div>

                <div>
                   <label className="block text-xs font-semibold text-gray-500 mb-1">Açıklama</label>
                   <input
                      type="text"
                      required
                      placeholder="Örn: A Blok Asansör Kart Onarımı"
                      value={newTx.description}
                      onChange={(e) => setNewTx({ ...newTx, description: e.target.value })}
                      className="w-full text-sm border border-gray-200 rounded-lg p-2 text-gray-700 outline-none focus:border-blue-500"
                   />
                </div>

                <button
                   type="submit"
                   className={`w-full text-white font-bold py-2.5 rounded-lg text-sm transition-colors mt-2 ${
                      newTx.type === 'income' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-500 hover:bg-red-600'
                   }`}
                >
                   Kaydı Oluştur
                </button>
             </form>
          </div>
        </div>
      )}
    </div>
  );
}
