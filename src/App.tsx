import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Plus, 
  Database, 
  Cpu, 
  History, 
  User, 
  CheckCircle2, 
  XCircle, 
  Search,
  Zap,
  Box,
  Hash,
  Clock,
  ExternalLink,
  Activity,
  Layers,
  Lock,
  ArrowRight,
  LayoutDashboard,
  Users,
  SearchCode,
  Settings,
  Menu,
  X,
  Key
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Block, StudentRecord, BlockData } from './types';

// Utility for SHA-256 Hashing
async function calculateHash(
  index: number, 
  previousHash: string, 
  timestamp: number, 
  data: BlockData, 
  nonce: number
): Promise<string> {
  const msgUint8 = new TextEncoder().encode(
    index + previousHash + timestamp + JSON.stringify(data) + nonce
  );
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

const DIFFICULTY = 2;
const ADMIN_KEY = 'ACAD-2026';

type View = 'dashboard' | 'search' | 'explorer' | 'admin';

export default function App() {
  const [chain, setChain] = useState<Block[]>([]);
  const [isValid, setIsValid] = useState<boolean>(true);
  const [mining, setMining] = useState<boolean>(false);
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  // Auth state - Defaulted to false for security as requested
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authInput, setAuthInput] = useState('');
  const [authError, setAuthError] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [secondaryInput, setSecondaryInput] = useState('');
  const SECONDARY_KEY = 'ROOT-SEC-77';

  // Identity Mapping (Off-chain / Secure storage)
  const [identityMap, setIdentityMap] = useState<Record<string, string>>({});

  // Helper to generate anonymous ID
  const generateStudentId = (name: string) => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = ((hash << 5) - hash) + name.charCodeAt(i);
        hash |= 0;
    }
    return 'GK-' + Math.abs(hash).toString(16).substring(0, 6).toUpperCase();
  };

  // Search & Form State
  const [searchQuery, setSearchQuery] = useState('');
  const [newName, setNewName] = useState('');
  const [newActivity, setNewActivity] = useState('');

  // Initialize Chain
  useEffect(() => {
    async function initChain() {
      const genesisData: BlockData = { records: [] };
      const genesisHash = await calculateHash(0, "0", Date.now(), genesisData, 0);
      const genesisBlock: Block = {
        index: 0, timestamp: Date.now(), data: genesisData,
        previousHash: "0", hash: genesisHash, nonce: 0
      };

      let currentChain = [genesisBlock];
      const initialIdentities: Record<string, string> = {};

      const addBlock = async (prevChain: Block[], name: string, activities: string[]) => {
        const id = generateStudentId(name);
        initialIdentities[id] = name; // Off-chain mapping

        const prev = prevChain[prevChain.length - 1];
        const data: BlockData = { 
          records: [{ 
            studentId: id, 
            activities, 
            timestamp: Date.now(), 
            signedBy: 'ROOT_AUTHORITY' 
          }] 
        };
        let nonce = 0, hash = "", ts = Date.now();
        while (true) {
          hash = await calculateHash(prev.index + 1, prev.hash, ts, data, nonce);
          if (hash.substring(0, DIFFICULTY) === "0".repeat(DIFFICULTY)) break;
          nonce++;
        }
        return [...prevChain, { index: prev.index + 1, timestamp: ts, data, previousHash: prev.hash, hash, nonce }];
      };

      currentChain = await addBlock(currentChain, "Doruk Erşen", ["Masa Tenisi Turnuvası Katılımı", "Game Jam Katılımı", "Teknofest Ön Başvuru"]);
      currentChain = await addBlock(currentChain, "Mehmet Halit Kaçar", ["Game Jam Katılımı", "FRC Başvurusu", "Teknofest Ön Başvuru"]);
      currentChain = await addBlock(currentChain, "Cem Altuntaş", ["Teknofest Ön Başvuru", "Game Jam Katılımı"]);
      currentChain = await addBlock(currentChain, "Ali Eren Yalçın", ["Game Jam Katılımı"]);
      currentChain = await addBlock(currentChain, "Bora Yağız Bulut", ["Teknofest Başvurusu"]);
      currentChain = await addBlock(currentChain, "Onur Alp Soydaş", ["Teknofest Başvurusu"]);
      currentChain = await addBlock(currentChain, "Doruk Gürses", ["Halk Oyunları", "Tiyatro", "Müzik Grubu", "FRC Başvurusu"]);
      
      setIdentityMap(initialIdentities);
      setChain(currentChain);
    }
    initChain();
  }, []);

  // Validation
  useEffect(() => {
    async function validate() {
      if (chain.length < 2) return;
      for (let i = 1; i < chain.length; i++) {
        const curr = chain[i], prev = chain[i - 1];
        const recalHash = await calculateHash(curr.index, curr.previousHash, curr.timestamp, curr.data, curr.nonce);
        if (curr.hash !== recalHash || curr.previousHash !== prev.hash) {
          setIsValid(false);
          return;
        }
      }
      setIsValid(true);
    }
    validate();
  }, [chain]);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    
    const isPrimaryValid = authInput === ADMIN_KEY;
    const isSecondaryRequired = failedAttempts >= 3;
    const isSecondaryValid = secondaryInput === SECONDARY_KEY;

    if (isSecondaryRequired) {
      if (isPrimaryValid && isSecondaryValid) {
        setIsAuthenticated(true);
        setAuthError(false);
        setFailedAttempts(0);
      } else {
        setAuthError(true);
        setFailedAttempts(prev => prev + 1);
        setTimeout(() => setAuthError(false), 2000);
      }
    } else {
      if (isPrimaryValid) {
        setIsAuthenticated(true);
        setAuthError(false);
        setFailedAttempts(0);
      } else {
        setAuthError(true);
        setFailedAttempts(prev => prev + 1);
        setTimeout(() => setAuthError(false), 2000);
      }
    }
  };

  const addRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newActivity || !isAuthenticated) return;
    setMining(true);

    const studentId = generateStudentId(newName);
    
    // Save to off-chain identity map
    setIdentityMap(prev => ({ ...prev, [studentId]: newName }));

    const prev = chain[chain.length - 1];
    const data: BlockData = { 
      records: [{ 
        studentId: studentId, 
        activities: [newActivity], 
        timestamp: Date.now(), 
        signedBy: 'AUTH-NODE-' + Math.random().toString(36).substring(2, 7).toUpperCase() 
      }] 
    };
    let nonce = 0, hash = "", ts = Date.now();
    while (true) {
      hash = await calculateHash(prev.index + 1, prev.hash, ts, data, nonce);
      if (hash.substring(0, DIFFICULTY) === "0".repeat(DIFFICULTY)) break;
      nonce++;
    }
    setChain([...chain, { index: prev.index + 1, timestamp: ts, data, previousHash: prev.hash, hash, nonce }]);
    setNewName(''); setNewActivity(''); setMining(false);
  };

  const filteredRecords = useMemo(() => {
    return chain.flatMap(b => b.data.records).filter(r => {
      const realName = identityMap[r.studentId] || "";
      return r.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
             realName.toLowerCase().includes(searchQuery.toLowerCase()) ||
             r.activities.some(a => a.toLowerCase().includes(searchQuery.toLowerCase()));
    });
  }, [chain, searchQuery, identityMap]);

  const SidebarItem = ({ icon: Icon, label, id, locked = false }: { icon: any, label: string, id: View, locked?: boolean }) => (
    <button 
      onClick={() => setActiveView(id)}
      className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all group ${activeView === id ? 'bg-brand-blue text-white shadow-lg shadow-brand-blue/30' : 'text-white/40 hover:bg-white/5 hover:text-white'}`}
    >
      <Icon className={`w-5 h-5 ${activeView === id ? 'text-white' : 'text-inherit group-hover:text-brand-cyan'}`} />
      {isSidebarOpen && <span className="font-bold text-sm tracking-tight">{label}</span>}
      {isSidebarOpen && locked && !isAuthenticated && <Lock className="w-3 h-3 ml-auto opacity-40" />}
    </button>
  );

  // Identity Resolver (Admin only)
  const getRealIdentity = (id: string) => {
    return identityMap[id] || 'Bilinmeyen Kimlik';
  };

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-white flex overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className={`bg-black/50 backdrop-blur-3xl border-r border-white/5 transition-all duration-300 flex flex-col ${isSidebarOpen ? 'w-72' : 'w-20'}`}>
        <div className="p-8 flex items-center gap-4">
          <div className="p-2 bg-gradient-to-br from-brand-blue to-brand-cyan rounded-lg shrink-0">
            <Layers className="w-6 h-6 text-white" />
          </div>
          {isSidebarOpen && <h1 className="text-xl font-black tracking-tighter uppercase whitespace-nowrap">GikalChain</h1>}
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" id="dashboard" />
          <SidebarItem icon={Users} label="Öğrenci Sorgu" id="search" />
          <div className="pt-8 mb-2 px-4">
            <p className={`text-[10px] font-bold tracking-[0.2em] text-white/20 uppercase ${!isSidebarOpen && 'hidden'}`}>Security Zone</p>
          </div>
          <SidebarItem icon={SearchCode} label="Zincir Gezgini" id="explorer" locked />
          <SidebarItem icon={Settings} label="Yönetici Paneli" id="admin" locked />
        </nav>

        <div className="p-6 border-t border-white/5">
          <div className={`p-4 rounded-2xl bg-white/5 border border-white/5 ${!isSidebarOpen && 'hidden'}`}>
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-2 h-2 rounded-full ${isValid ? 'bg-green-400' : 'bg-red-400'} shadow-[0_0_8px_rgba(74,222,128,0.5)]`} />
              <span className="text-[10px] font-mono opacity-80">NET_STABLE</span>
            </div>
            <p className="text-[9px] font-mono opacity-30">V2.4.0-AUTH</p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto relative">
        <div className="absolute top-0 right-0 p-8 flex items-center gap-4">
           {isAuthenticated && (
             <div className="px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full flex items-center gap-2">
               <ShieldCheck className="w-3 h-3 text-green-400" />
               <span className="text-[10px] font-bold text-green-400 font-mono">AUTHORIZED_SESSION</span>
             </div>
           )}
           <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white transition-colors">
              {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
           </button>
        </div>

        <div className="max-w-5xl mx-auto px-6 md:px-12 py-16">
          <AnimatePresence mode="wait">
            
            {/* 1. Dashboard View */}
            {activeView === 'dashboard' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} key="dashboard" className="space-y-12">
                <header>
                  <h2 className="text-4xl font-black tracking-tight mb-2 uppercase">Ağ Özeti</h2>
                  <p className="text-white/40 tracking-wider font-medium">Dağıtık Akademik Kayıt Sistemi Durumu</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-8 bg-white/5 border border-white/10 rounded-3xl group hover:border-brand-blue/50 transition-all">
                    <div className="p-3 bg-brand-blue/10 rounded-2xl w-fit mb-6 group-hover:scale-110 transition-transform"><Database className="w-6 h-6 text-brand-blue" /></div>
                    <p className="text-xs text-white/30 font-bold uppercase tracking-widest mb-1">Toplam Blok</p>
                    <p className="text-4xl font-black text-white">{chain.length}</p>
                  </div>
                  <div className="p-8 bg-white/5 border border-white/10 rounded-3xl group hover:border-brand-cyan/50 transition-all">
                    <div className="p-3 bg-brand-cyan/10 rounded-2xl w-fit mb-6 group-hover:scale-110 transition-transform"><Activity className="w-6 h-6 text-brand-cyan" /></div>
                    <p className="text-xs text-white/30 font-bold uppercase tracking-widest mb-1">Aktif Kayıt</p>
                    <p className="text-4xl font-black text-white">{chain.filter(b => b.index > 0).length}</p>
                  </div>
                  <div className="p-8 bg-white/5 border border-white/10 rounded-3xl group hover:border-green-400/50 transition-all">
                    <div className="p-3 bg-green-400/10 rounded-2xl w-fit mb-6 group-hover:scale-110 transition-transform"><ShieldCheck className="w-6 h-6 text-green-400" /></div>
                    <p className="text-xs text-white/30 font-bold uppercase tracking-widest mb-1">Ağ Güvenliği</p>
                    <p className="text-4xl font-black text-white">{isValid ? '100%' : 'CORRUPT'}</p>
                  </div>
                </div>

                <section className="bg-brand-blue/10 border border-brand-blue/20 rounded-3xl p-8 relative overflow-hidden">
                   <div className="relative z-10">
                     <h3 className="text-xl font-bold mb-4">Hoş Geldiniz, Akademisyen</h3>
                     <p className="text-sm text-white/60 leading-relaxed max-w-2xl">
                       GikalChain, tüm akademik başarıların ve katımların blok zinciri üzerinde şeffaf bir şekilde tutulduğu yerdir. 
                       Sol menüden öğrencileri sorgulayabilir veya yetkiniz varsa yeni bir başarı kaydı girebilirsiniz.
                     </p>
                   </div>
                   <Zap className="absolute -bottom-4 -right-4 w-48 h-48 text-brand-blue/20 rotate-12" />
                </section>
              </motion.div>
            )}

            {/* 2. Search View */}
            {activeView === 'search' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} key="search" className="space-y-8">
                <header>
                  <h2 className="text-4xl font-black tracking-tight mb-2 uppercase">Öğrenci Sorgu</h2>
                  <p className="text-white/40 tracking-wider font-medium">Blockchain üzerindeki açık kayıtlar</p>
                </header>

                <div className="relative">
                  <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-brand-cyan" />
                  <input 
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Öğrenci adı veya başarı ara..."
                    className="w-full bg-white/5 border border-white/10 rounded-3xl pl-16 pr-8 py-6 text-xl font-medium focus:outline-none focus:ring-4 focus:ring-brand-cyan/20 focus:border-brand-cyan/50 transition-all placeholder:text-white/10"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {!searchQuery ? (
                    <div className="col-span-full py-20 text-center flex flex-col items-center justify-center space-y-4 opacity-20">
                      <SearchCode className="w-16 h-16" />
                      <p className="text-xl font-medium uppercase tracking-widest">Sorgulamak için öğrenci adı veya ID giriniz</p>
                    </div>
                  ) : filteredRecords.length > 0 ? (
                    filteredRecords.map((record, i) => (
                      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} key={i} className="p-6 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="w-12 h-12 rounded-full bg-brand-cyan/10 flex items-center justify-center text-brand-cyan"><Box className="w-6 h-6" /></div>
                          <div>
                            <div className="flex items-center gap-2">
                                <h4 className="font-bold text-lg font-mono text-brand-cyan">{record.studentId}</h4>
                                {isAuthenticated && (
                                    <div className="px-2 py-0.5 bg-green-500/10 border border-green-500/20 rounded-md text-[9px] text-green-400 font-mono flex items-center gap-1">
                                        <User className="w-2.5 h-2.5" />
                                        {getRealIdentity(record.studentId)}
                                    </div>
                                )}
                            </div>
                            <p className="text-[10px] font-mono text-white/30">{new Date(record.timestamp).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <ul className="space-y-2">
                          {record.activities.map((act, j) => (
                            <li key={j} className="text-sm text-white/70 flex items-start gap-2">
                              <ArrowRight className="w-3 h-3 mt-1 text-brand-cyan shrink-0" />
                              {act}
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    ))
                  ) : searchQuery && (
                    <div className="col-span-full py-12 text-center opacity-30 italic">Eşleşen kayıt bulunamadı.</div>
                  )}
                </div>
              </motion.div>
            )}

            {/* 3. Restricted Zones Header Wrapper */}
            {(activeView === 'admin' || activeView === 'explorer') && !isAuthenticated && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} key="auth" className="h-[60vh] flex flex-col items-center justify-center space-y-8">
                <div className="p-6 bg-brand-blue/10 rounded-3xl border border-brand-blue/20 relative">
                  <Lock className="w-12 h-12 text-brand-blue" />
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-400 rounded-full animate-ping" />
                </div>
                <div className="text-center">
                  <h3 className="text-2xl font-black uppercase mb-1">Yönetici Girişi</h3>
                  <p className="text-white/40 text-sm">
                    {failedAttempts >= 3 
                      ? 'Güvenlik Protokolü Aktif: Ek kod gereklidir.' 
                      : 'Bu bölüme erişmek için yönetici kodunu girin.'}
                  </p>
                </div>
                <form onSubmit={handleAuth} className="w-full max-w-sm space-y-4">
                  <div className="space-y-4">
                    <div className="relative">
                      <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
                      <input 
                        type="password"
                        value={authInput}
                        onChange={e => setAuthInput(e.target.value)}
                        placeholder="Yönetici Kodu"
                        className={`w-full bg-white/5 border rounded-2xl pl-12 pr-4 py-4 focus:outline-none transition-all font-mono tracking-widest ${authError ? 'border-red-500 ring-4 ring-red-500/20' : 'border-white/10 focus:ring-4 focus:ring-brand-blue/20'}`}
                      />
                    </div>

                    {failedAttempts >= 3 && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }} 
                        animate={{ opacity: 1, height: 'auto' }}
                        className="relative"
                      >
                        <ShieldAlert className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-red-400/50" />
                        <input 
                          type="password"
                          value={secondaryInput}
                          onChange={e => setSecondaryInput(e.target.value)}
                          placeholder="Ek Güvenlik Kodu"
                          className="w-full bg-red-500/5 border border-red-500/20 rounded-2xl pl-12 pr-4 py-4 focus:outline-none focus:ring-4 focus:ring-red-500/10 transition-all font-mono tracking-widest text-red-200"
                        />
                      </motion.div>
                    )}
                  </div>
                  <button className="w-full h-14 bg-white text-black font-black uppercase tracking-widest rounded-2xl hover:bg-brand-cyan hover:text-black transition-colors">
                    Panele Bağlan
                  </button>
                  {failedAttempts > 0 && failedAttempts < 3 && (
                    <p className="text-center text-[10px] uppercase font-bold tracking-widest text-red-400/60">
                      Kalan Deneme Hakkı: {3 - failedAttempts}
                    </p>
                  )}
                </form>
              </motion.div>
            )}

            {/* 4. Explorer View - Restricted */}
            {activeView === 'explorer' && isAuthenticated && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} key="explorer" className="space-y-8">
                <header className="flex justify-between items-end">
                  <div>
                    <h2 className="text-4xl font-black tracking-tight mb-2 uppercase">Zincir Gezgini</h2>
                    <p className="text-white/40 tracking-wider font-medium">Blok bazında teknik veri incelemesi</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-mono text-brand-cyan uppercase mb-1">Zorluk Seviyesi</p>
                    <p className="text-xl font-black font-mono">{DIFFICULTY} (SHA-256)</p>
                  </div>
                </header>

                <div className="space-y-4">
                  {chain.slice().reverse().map((block) => (
                    <div key={block.hash} className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-brand-blue/30 transition-all">
                      <div className="px-6 py-3 bg-white/5 border-b border-white/5 flex justify-between items-center text-[10px] font-mono">
                        <span className="text-brand-blue font-bold">BLOCK #{block.index}</span>
                        <span className="opacity-30">{block.hash}</span>
                      </div>
                      <div className="p-6 grid grid-cols-2 md:grid-cols-5 gap-4 text-[10px] font-mono uppercase tracking-tighter">
                        <div className="space-y-1">
                          <p className="opacity-30">Student Identity (Public ID)</p>
                          <p className="text-brand-cyan font-bold">{block.data.records[0]?.studentId || 'GENESIS_ROOT'}</p>
                          {isAuthenticated && block.data.records[0]?.studentId && (
                              <p className="text-green-500/60 lowercase italic">→ {getRealIdentity(block.data.records[0].studentId)}</p>
                          )}
                        </div>
                        <div className="space-y-1"><p className="opacity-30">Previous Hash</p><p className="truncate">{block.previousHash}</p></div>
                        <div className="space-y-1">
                          <p className="opacity-30">Digital Signature</p>
                          <p className="text-white/60 truncate">{block.data.records[0]?.signedBy || 'SYSTEM'}</p>
                        </div>
                        <div className="space-y-1"><p className="opacity-30">Nonce</p><p>{block.nonce}</p></div>
                        <div className="space-y-1"><p className="opacity-30">Difficulty</p><p>{DIFFICULTY}</p></div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* 5. Admin Panel */}
            {activeView === 'admin' && isAuthenticated && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} key="admin" className="space-y-12">
                <header>
                  <h2 className="text-4xl font-black tracking-tight mb-2 uppercase">Yönetici Paneli</h2>
                  <p className="text-white/40 tracking-wider font-medium">Yeni akademi blokları oluşturun</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                  <section className="bg-white/5 border border-white/10 rounded-3xl p-8 space-y-8">
                    <div className="flex items-center gap-3">
                      <Plus className="w-5 h-5 text-brand-blue" />
                      <h3 className="font-bold uppercase tracking-widest text-xs opacity-60">Veri Girişi</h3>
                    </div>

                    <form onSubmit={addRecord} className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-white/40 ml-1 uppercase">Öğrenci Adı</label>
                        <input 
                          type="text" 
                          value={newName}
                          onChange={e => setNewName(e.target.value)}
                          placeholder="Ad Soyad..."
                          className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:border-brand-blue transition-all"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-white/40 ml-1 uppercase">Başarı / Etkinlik</label>
                        <textarea 
                          rows={4}
                          value={newActivity}
                          onChange={e => setNewActivity(e.target.value)}
                          placeholder="Detaylar..."
                          className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:border-brand-blue transition-all resize-none"
                          required
                        />
                      </div>
                      <button 
                        disabled={mining}
                        className="w-full h-16 bg-gradient-to-r from-brand-blue to-brand-cyan rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-4 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                      >
                        {mining ? <Cpu className="w-6 h-6 animate-spin" /> : <Lock className="w-6 h-6" />}
                        {mining ? 'BLOK KAZILIYOR...' : 'ZİNCİRE KAYDET'}
                      </button>
                    </form>
                  </section>

                  <section className="space-y-6">
                    <h3 className="font-bold uppercase tracking-widest text-xs opacity-60 ml-2">Son İşlemler</h3>
                    <div className="space-y-3">
                      {chain.slice(-5).reverse().map((b, i) => (
                        <div key={i} className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between group">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-brand-blue/10 rounded-xl flex items-center justify-center"><Box className="w-5 h-5 text-brand-blue" /></div>
                            <div>
                               <p className="text-sm font-bold flex items-center gap-2">
                                   {b.data.records[0]?.studentId ? getRealIdentity(b.data.records[0].studentId) : 'Genesis'}
                                   {b.data.records[0]?.studentId && <span className="text-[10px] font-mono text-white/20 font-normal">({b.data.records[0].studentId})</span>}
                               </p>
                               <p className="text-[9px] font-mono opacity-30">{b.hash.substring(0, 16)}...</p>
                            </div>
                          </div>
                          <CheckCircle2 className="w-5 h-5 text-green-400 opacity-40 group-hover:opacity-100 transition-opacity" />
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
