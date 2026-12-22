import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Book,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleDollarSign,
  Download,
  Edit3,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Search,
  Settings,
  ShoppingCart,
  Trash2,
  TrendingUp,
  User,
  X,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

type Tab = 'dashboard' | 'buku' | 'transaksi' | 'laporan' | 'pengaturan';
type BookRecord = {
  id: string;
  title: string;
  stock: number;
  price: number;
  category: string;
  author: string;
  createdAt: number;
};
type Transaction = {
  id: string;
  bookId: string;
  bookTitle: string;
  qty: number;
  totalPrice: number;
  date: number;
  status: 'Berhasil' | 'Pending' | 'Gagal';
  customer: string;
  paymentMethod: string;
};
type AppData = {
  books: BookRecord[];
  transactions: Transaction[];
  settings: { lowStockThreshold: number; storeName: string; adminName: string };
};
type ToastInfo = { message: string; type: 'success' | 'error' | 'warning' };

const STORAGE_KEY = 'diip-inventaris-local-v1';
const DEFAULT_EMAIL = 'admin@diip.unida';
const DEFAULT_PASSWORD = 'password';

const rupiah = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value || 0);

const dateLabel = (timestamp: number) =>
  new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));

const shortDate = (timestamp: number) =>
  new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short' }).format(new Date(timestamp));

const localDateInput = (timestamp: number) => {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

function createInitialData(): AppData {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const books: BookRecord[] = [
    { id: 'book-1', title: 'Fikih Muamalah', stock: 45, price: 75000, category: 'Fikih', author: 'Tim Pustaka', createdAt: now - 60 * day },
    { id: 'book-2', title: "Tafsir Al-Qur'an", stock: 32, price: 90000, category: 'Tafsir', author: 'Tim Pustaka', createdAt: now - 55 * day },
    { id: 'book-3', title: 'Sejarah Islam', stock: 28, price: 80000, category: 'Sejarah', author: 'Ahmad', createdAt: now - 50 * day },
    { id: 'book-4', title: 'Manajemen Islam', stock: 16, price: 95000, category: 'Manajemen', author: 'Tim Pustaka', createdAt: now - 45 * day },
    { id: 'book-5', title: 'Akhlak Mulia', stock: 50, price: 70000, category: 'Akhlak', author: 'Abdullah', createdAt: now - 40 * day },
  ];
  const transactions: Transaction[] = [
    { id: 'TRX-001', bookId: 'book-1', bookTitle: 'Fikih Muamalah', qty: 2, totalPrice: 150000, date: now - 25 * 60 * 1000, status: 'Berhasil', customer: 'Pembeli Umum', paymentMethod: 'Tunai' },
    { id: 'TRX-002', bookId: 'book-4', bookTitle: 'Manajemen Islam', qty: 1, totalPrice: 95000, date: now - 1 * day - 40 * 60 * 1000, status: 'Pending', customer: 'Ahmad', paymentMethod: 'Transfer' },
    { id: 'TRX-003', bookId: 'book-3', bookTitle: 'Sejarah Islam', qty: 2, totalPrice: 160000, date: now - 2 * day - 2 * 60 * 60 * 1000, status: 'Berhasil', customer: 'Fatimah', paymentMethod: 'QRIS' },
    { id: 'TRX-004', bookId: 'book-2', bookTitle: "Tafsir Al-Qur'an", qty: 1, totalPrice: 90000, date: now - 3 * day - 3 * 60 * 60 * 1000, status: 'Gagal', customer: 'Pembeli Umum', paymentMethod: 'Tunai' },
    { id: 'TRX-005', bookId: 'book-5', bookTitle: 'Akhlak Mulia', qty: 2, totalPrice: 140000, date: now - 4 * day - 4 * 60 * 60 * 1000, status: 'Berhasil', customer: 'Aisyah', paymentMethod: 'Tunai' },
  ];
  return {
    books,
    transactions,
    settings: { lowStockThreshold: 10, storeName: 'DIIP Inventaris', adminName: 'Admin DIIP' },
  };
}

function loadInitialData(): AppData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as AppData;
      if (Array.isArray(parsed.books) && Array.isArray(parsed.transactions) && parsed.settings) return parsed;
    }
  } catch (error) {
    console.warn('Data lokal tidak dapat dibaca. Menggunakan data awal.', error);
  }
  return createInitialData();
}

function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function Badge({ status }: { status: Transaction['status'] }) {
  const Icon = status === 'Berhasil' ? CheckCircle2 : status === 'Pending' ? AlertTriangle : XCircle;
  return (
    <span className={`badge badge-${status.toLowerCase()}`}>
      <Icon size={13} /> {status}
    </span>
  );
}

function Modal({
  open,
  title,
  onClose,
  children,
  wide = false,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="icon-button" onClick={onClose} aria-label="Tutup"><X size={20} /></button>
        </div>
        {children}
      </section>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState<AppData>(loadInitialData);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [isLoggedIn, setIsLoggedIn] = useState(() => sessionStorage.getItem('diip-session') === 'active');
  const [email, setEmail] = useState(DEFAULT_EMAIL);
  const [password, setPassword] = useState(DEFAULT_PASSWORD);
  const [loginError, setLoginError] = useState('');
  const [globalSearch, setGlobalSearch] = useState('');
  const [bookSearch, setBookSearch] = useState('');
  const [toast, setToast] = useState<ToastInfo | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<BookRecord | null>(null);
  const [bookToDelete, setBookToDelete] = useState<BookRecord | null>(null);
  const [bookForm, setBookForm] = useState({ title: '', author: '', category: 'Umum', stock: '0', price: '' });
  const [posBookId, setPosBookId] = useState('');
  const [posQty, setPosQty] = useState(1);
  const [posCustomer, setPosCustomer] = useState('');
  const [posPayment, setPosPayment] = useState('Tunai');
  const [reportStart, setReportStart] = useState('');
  const [reportEnd, setReportEnd] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = (message: string, type: ToastInfo['type'] = 'success') => setToast({ message, type });
  const setTab = (tab: Tab) => {
    setActiveTab(tab);
    setMobileNavOpen(false);
    setGlobalSearch('');
  };

  const sortedTransactions = useMemo(
    () => [...data.transactions].sort((a, b) => b.date - a.date),
    [data.transactions],
  );
  const totalStock = useMemo(() => data.books.reduce((sum, book) => sum + book.stock, 0), [data.books]);
  const lowStockBooks = useMemo(
    () => data.books.filter((book) => book.stock > 0 && book.stock <= data.settings.lowStockThreshold),
    [data.books, data.settings.lowStockThreshold],
  );
  const outOfStockBooks = useMemo(() => data.books.filter((book) => book.stock === 0), [data.books]);
  const completedTransactions = useMemo(
    () => data.transactions.filter((transaction) => transaction.status === 'Berhasil'),
    [data.transactions],
  );
  const totalSales = useMemo(
    () => completedTransactions.reduce((sum, transaction) => sum + transaction.totalPrice, 0),
    [completedTransactions],
  );
  const todayCount = useMemo(() => {
    const today = new Date();
    return data.transactions.filter((transaction) => {
      const date = new Date(transaction.date);
      return date.toDateString() === today.toDateString();
    }).length;
  }, [data.transactions]);

  const weeklyChart = useMemo(() => {
    const targets = [60, 90, 130, 90, 110, 130, 140];
    const formatter = new Intl.DateTimeFormat('id-ID', { weekday: 'short' });
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (6 - index));
      const next = new Date(date);
      next.setDate(next.getDate() + 1);
      const sales = completedTransactions
        .filter((transaction) => transaction.date >= date.getTime() && transaction.date < next.getTime())
        .reduce((sum, transaction) => sum + transaction.totalPrice, 0);
      return { name: formatter.format(date), Penjualan: Math.round(sales / 1000), Target: targets[index] };
    });
  }, [completedTransactions]);

  const filteredBooks = useMemo(() => {
    const queries = [globalSearch, bookSearch].map((value) => value.trim().toLowerCase()).filter(Boolean);
    return data.books.filter((book) => {
      const searchable = `${book.title} ${book.author} ${book.category}`.toLowerCase();
      return queries.every((query) => searchable.includes(query));
    });
  }, [data.books, globalSearch, bookSearch]);

  const filteredTransactions = useMemo(() => {
    const query = globalSearch.trim().toLowerCase();
    return sortedTransactions.filter((transaction) =>
      `${transaction.id} ${transaction.bookTitle} ${transaction.customer} ${transaction.status}`.toLowerCase().includes(query),
    );
  }, [sortedTransactions, globalSearch]);

  const reportTransactions = useMemo(() => {
    return filteredTransactions.filter((transaction) => {
      const day = localDateInput(transaction.date);
      return (!reportStart || day >= reportStart) && (!reportEnd || day <= reportEnd);
    });
  }, [filteredTransactions, reportStart, reportEnd]);
  const reportTotal = reportTransactions
    .filter((transaction) => transaction.status === 'Berhasil')
    .reduce((sum, transaction) => sum + transaction.totalPrice, 0);

  const selectedBook = data.books.find((book) => book.id === posBookId);
  const billTotal = (selectedBook?.price ?? 0) * posQty;

  const navItems: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'buku', label: 'Buku', icon: Book },
    { id: 'transaksi', label: 'Transaksi', icon: ShoppingCart },
    { id: 'laporan', label: 'Laporan', icon: BarChart3 },
    { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
  ];

  const handleLogin = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (email.trim().toLowerCase() === DEFAULT_EMAIL && password === DEFAULT_PASSWORD) {
      sessionStorage.setItem('diip-session', 'active');
      setIsLoggedIn(true);
      setLoginError('');
    } else {
      setLoginError('Email atau kata sandi tidak sesuai. Gunakan akun demo yang tersedia.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('diip-session');
    setIsLoggedIn(false);
    setProfileOpen(false);
  };

  const openBookForm = (book?: BookRecord) => {
    if (book) {
      setEditingBook(book);
      setBookForm({
        title: book.title,
        author: book.author,
        category: book.category,
        stock: String(book.stock),
        price: String(book.price),
      });
    } else {
      setEditingBook(null);
      setBookForm({ title: '', author: '', category: 'Umum', stock: '0', price: '' });
    }
    setBookModalOpen(true);
  };

  const saveBook = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = bookForm.title.trim();
    const stock = Number(bookForm.stock);
    const price = Number(bookForm.price);
    if (!title || !Number.isInteger(stock) || stock < 0 || !Number.isFinite(price) || price <= 0) {
      notify('Periksa kembali judul, stok, dan harga buku.', 'warning');
      return;
    }
    if (editingBook) {
      setData((current) => ({
        ...current,
        books: current.books.map((book) =>
          book.id === editingBook.id
            ? { ...book, title, author: bookForm.author.trim() || 'Tidak diketahui', category: bookForm.category, stock, price }
            : book,
        ),
      }));
      notify('Data buku berhasil diperbarui.');
    } else {
      const newBook: BookRecord = {
        id: `book-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
        title,
        author: bookForm.author.trim() || 'Tidak diketahui',
        category: bookForm.category,
        stock,
        price,
        createdAt: Date.now(),
      };
      setData((current) => ({ ...current, books: [newBook, ...current.books] }));
      notify('Buku baru berhasil ditambahkan.');
    }
    setBookModalOpen(false);
  };

  const confirmDeleteBook = () => {
    if (!bookToDelete) return;
    // Riwayat transaksi menyimpan judul buku sebagai snapshot, sehingga tetap terbaca setelah buku dihapus.
    setData((current) => ({ ...current, books: current.books.filter((book) => book.id !== bookToDelete.id) }));
    setDeleteModalOpen(false);
    setBookToDelete(null);
    notify('Data buku berhasil dihapus.');
  };

  const checkout = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedBook) {
      notify('Pilih buku yang akan dijual terlebih dahulu.', 'warning');
      return;
    }
    if (!Number.isInteger(posQty) || posQty < 1) {
      notify('Jumlah pembelian minimal satu buku.', 'warning');
      return;
    }
    if (posQty > selectedBook.stock) {
      notify('Stok buku tidak mencukupi untuk transaksi ini.', 'error');
      return;
    }
    const transaction: Transaction = {
      id: `TRX-${Date.now().toString().slice(-8)}`,
      bookId: selectedBook.id,
      bookTitle: selectedBook.title,
      qty: posQty,
      totalPrice: selectedBook.price * posQty,
      date: Date.now(),
      status: 'Berhasil',
      customer: posCustomer.trim() || 'Pembeli Umum',
      paymentMethod: posPayment,
    };
    setData((current) => ({
      ...current,
      books: current.books.map((book) => book.id === selectedBook.id ? { ...book, stock: book.stock - posQty } : book),
      transactions: [transaction, ...current.transactions],
    }));
    setPosBookId('');
    setPosQty(1);
    setPosCustomer('');
    setPosPayment('Tunai');
    notify(`Transaksi ${transaction.id} berhasil. Stok buku otomatis dikurangi.`);
  };

  const exportReport = () => {
    const rows = [
      ['ID Transaksi', 'Tanggal', 'Nama Pembeli', 'Judul Buku', 'Jumlah', 'Metode Pembayaran', 'Status', 'Total'],
      ...reportTransactions.map((transaction) => [
        transaction.id,
        dateLabel(transaction.date),
        transaction.customer,
        transaction.bookTitle,
        String(transaction.qty),
        transaction.paymentMethod,
        transaction.status,
        String(transaction.totalPrice),
      ]),
    ];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n');
    downloadFile(`laporan-diip-${new Date().toISOString().slice(0, 10)}.csv`, `\uFEFF${csv}`, 'text/csv;charset=utf-8;');
    notify('Laporan CSV berhasil disiapkan.');
  };

  const backupData = () => {
    downloadFile(`backup-diip-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2), 'application/json');
    notify('File cadangan data berhasil dibuat.');
  };

  const restoreDemoData = () => {
    const approved = window.confirm('Kembalikan data ke data demo awal? Perubahan data saat ini akan diganti.');
    if (!approved) return;
    setData(createInitialData());
    notify('Data demo berhasil dipulihkan.');
  };

  if (!isLoggedIn) {
    return (
      <div className="login-shell">
        <section className="login-left">
          <div className="login-content">
            <div className="login-brand-icon"><Book size={30} /></div>
            <h1>DIIP Inventaris</h1>
            <p className="login-subtitle">Sistem Informasi Inventaris dan Penjualan Buku Terpusat.</p>
            <form onSubmit={handleLogin} className="login-form">
              <label htmlFor="login-email">Email / ID Pengguna</label>
              <input id="login-email" type="text" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required />
              <label htmlFor="login-password">Kata Sandi</label>
              <input id="login-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
              {loginError && <p className="login-error">{loginError}</p>}
              <button type="submit" className="button button-blue button-login">Masuk Sistem</button>
            </form>
            <div className="login-hint">Akun demo: <strong>admin@diip.unida</strong> · Kata sandi: <strong>password</strong></div>
          </div>
        </section>
        <section className="login-right">
          <div className="login-circle login-circle-top" />
          <div className="login-circle login-circle-bottom" />
          <div className="login-promo">
            <h2>Kelola Buku &amp;<br />Transaksi Lebih<br />Mudah.</h2>
            <p>Pencatatan real-time, kontrol stok akurat, dan pelaporan terpusat.</p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {mobileNavOpen && <button className="mobile-scrim" aria-label="Tutup menu" onClick={() => setMobileNavOpen(false)} />}
      <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-block">
          <div className="brand-mark"><BookOpen size={28} /></div>
          <div><div className="brand-name">Inventaris Buku</div><div className="brand-caption">&amp; Penjualan</div></div>
          <button className="mobile-close icon-button" onClick={() => setMobileNavOpen(false)} aria-label="Tutup menu"><X size={20} /></button>
        </div>
        <nav className="side-nav" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} className={`nav-item ${activeTab === item.id ? 'active' : ''}`} onClick={() => setTab(item.id)}>
                <Icon size={18} strokeWidth={2} /><span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="sidebar-footer"><span className="online-dot" /> Sistem lokal aktif <span className="version-label">v1.0</span></div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setMobileNavOpen(true)} aria-label="Buka menu"><Menu size={21} /></button>
          <div className="global-search-wrap">
            <Search size={17} />
            <input
              value={globalSearch}
              onChange={(event) => setGlobalSearch(event.target.value)}
              placeholder="Cari buku, transaksi..."
              aria-label="Cari buku atau transaksi"
            />
            {globalSearch && <button className="search-clear" onClick={() => setGlobalSearch('')} aria-label="Hapus pencarian"><X size={15} /></button>}
          </div>
          <div className="topbar-actions">
            <div className="profile-wrap">
              <button className="profile-button" onClick={() => setProfileOpen((open) => !open)} aria-label="Menu profil"><User size={19} /></button>
              {profileOpen && (
                <div className="profile-menu">
                  <div className="profile-menu-user"><strong>{data.settings.adminName}</strong><small>{DEFAULT_EMAIL}</small></div>
                  <button onClick={() => { setTab('pengaturan'); setProfileOpen(false); }}><Settings size={16} /> Pengaturan</button>
                  <button className="logout-item" onClick={handleLogout}><LogOut size={16} /> Keluar Sistem</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="page-content">
          {activeTab === 'dashboard' && (
            <div className="page-stack">
              <div className="page-heading"><div><p className="eyebrow">RINGKASAN SISTEM</p><h1>Dashboard</h1><p className="page-description">Pantau inventaris dan aktivitas penjualan buku.</p></div><div className="today-pill"><CalendarDays size={15} /> {new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' }).format(new Date())}</div></div>
              <div className="stats-grid">
                <div className="stat-card"><div className="stat-icon icon-blue"><Book size={25} /></div><div><p>Total Buku</p><h2>{totalStock.toLocaleString('id-ID')}</h2><span className="stat-note">{data.books.length} judul terdaftar</span></div></div>
                <div className="stat-card"><div className="stat-icon icon-navy"><ShoppingCart size={25} /></div><div><p>Transaksi Hari Ini</p><h2>{todayCount.toLocaleString('id-ID')}</h2><span className="stat-note">Seluruh status transaksi</span></div></div>
                <div className="stat-card"><div className="stat-icon icon-yellow"><CircleDollarSign size={25} /></div><div><p>Total Penjualan</p><h2 className="stat-currency">{rupiah(totalSales)}</h2><span className="stat-positive"><TrendingUp size={13} /> Akumulasi transaksi berhasil</span></div></div>
              </div>

              <div className="dashboard-grid dashboard-top-grid">
                <section className="panel sales-chart-panel">
                  <div className="panel-heading"><div><h2>Grafik Penjualan</h2><p>Ringkasan nominal penjualan selama 7 hari terakhir</p></div><span className="panel-tag">7 Hari</span></div>
                  <div className="chart-area">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={weeklyChart} margin={{ top: 8, right: 10, left: -18, bottom: 0 }} barGap={4}>
                        <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#e8edf5" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#8190a7', fontSize: 12 }} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8190a7', fontSize: 11 }} />
                        <Tooltip formatter={(value) => [`Rp ${Number(value).toLocaleString('id-ID')} ribu`, '']} contentStyle={{ border: '1px solid #e8edf5', borderRadius: 12, boxShadow: '0 8px 24px #1a294212' }} />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: '#64748b', paddingTop: 13 }} />
                        <Bar dataKey="Penjualan" fill="#1a2942" radius={[4, 4, 0, 0]} barSize={12} />
                        <Bar dataKey="Target" fill="#facc15" radius={[4, 4, 0, 0]} barSize={12} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="chart-footnote"><span className="legend-dot navy-dot" /> Penjualan aktual <span className="legend-dot yellow-dot" /> Target harian</div>
                </section>

                <section className="panel book-list-panel">
                  <div className="panel-heading"><div><h2>Daftar Buku</h2><p>Informasi stok buku saat ini</p></div><button className="text-link" onClick={() => setTab('buku')}>Lihat Semua</button></div>
                  <div className="mini-book-table">
                    <div className="mini-book-row mini-book-header"><span>Judul Buku</span><span>Stok</span><span>Harga</span></div>
                    {data.books.slice(0, 5).map((book, index) => (
                      <div className="mini-book-row" key={book.id}>
                        <div className="mini-book-title"><span className={`book-initial initial-${index % 5}`}>{book.title.charAt(0).toUpperCase()}</span><strong title={book.title}>{book.title}</strong></div>
                        <span className="mini-stock">{book.stock}</span><strong className="mini-price">{rupiah(book.price).replace('Rp', 'Rp ')}</strong>
                      </div>
                    ))}
                    {data.books.length === 0 && <div className="empty-inline">Belum ada data buku.</div>}
                  </div>
                </section>
              </div>

              <div className="dashboard-grid dashboard-bottom-grid">
                <section className="panel stock-panel">
                  <div className="panel-heading"><div><h2>Stok Buku</h2><p>Ringkasan kondisi persediaan</p></div><button className="text-link" onClick={() => setTab('buku')}>Kelola Stok</button></div>
                  <div className="stock-summary-grid">
                    <div className="stock-summary stock-available"><div className="stock-summary-icon"><BookOpen size={21} /></div><div><span>Buku Tersedia</span><strong>{(totalStock - outOfStockBooks.reduce((sum, book) => sum + book.stock, 0)).toLocaleString('id-ID')}</strong></div></div>
                    <div className="stock-summary stock-low"><div className="stock-summary-icon"><AlertTriangle size={21} /></div><div><span>Stok Menipis</span><strong>{lowStockBooks.length} judul</strong></div></div>
                    <div className="stock-summary stock-empty"><div className="stock-summary-icon"><XCircle size={21} /></div><div><span>Stok Habis</span><strong>{outOfStockBooks.length} judul</strong></div></div>
                  </div>
                  {(lowStockBooks.length > 0 || outOfStockBooks.length > 0) && <div className="stock-alert-line"><AlertTriangle size={15} /> {lowStockBooks.length + outOfStockBooks.length} judul perlu diperiksa stoknya.</div>}
                </section>

                <section className="panel transaction-status-panel">
                  <div className="panel-heading"><div><h2>Status Transaksi</h2><p>Aktivitas transaksi terbaru</p></div><button className="text-link" onClick={() => setTab('laporan')}>Lihat Semua</button></div>
                  <div className="status-table-wrap">
                    <table className="data-table compact-table">
                      <thead><tr><th>No. Transaksi</th><th>Status</th><th>Jumlah</th><th>Tanggal</th></tr></thead>
                      <tbody>
                        {sortedTransactions.slice(0, 5).map((transaction) => (
                          <tr key={transaction.id}><td className="muted-cell">{transaction.id}</td><td><Badge status={transaction.status} /></td><td className="money-cell">{rupiah(transaction.totalPrice)}</td><td className="muted-cell date-cell">{shortDate(transaction.date)}</td></tr>
                        ))}
                        {sortedTransactions.length === 0 && <tr><td colSpan={4} className="empty-cell">Belum ada transaksi.</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            </div>
          )}

          {activeTab === 'buku' && (
            <div className="page-stack">
              <div className="page-heading"><div><p className="eyebrow">MANAJEMEN DATA</p><h1>Kelola Data Buku</h1><p className="page-description">Tambah, perbarui, cari, dan pantau stok buku.</p></div><button className="button button-yellow" onClick={() => openBookForm()}><Plus size={17} /> Tambah Buku</button></div>
              <section className="panel table-panel">
                <div className="table-toolbar"><div><h2>Daftar Inventaris</h2><p>{filteredBooks.length} dari {data.books.length} judul buku</p></div><div className="field-search"><Search size={16} /><input value={bookSearch} onChange={(event) => setBookSearch(event.target.value)} placeholder="Cari judul, penulis, kategori..." /></div></div>
                <div className="table-scroll"><table className="data-table">
                  <thead><tr><th>Judul Buku</th><th>Kategori</th><th>Penulis</th><th className="center-cell">Stok</th><th className="right-cell">Harga Satuan</th><th className="center-cell">Aksi</th></tr></thead>
                  <tbody>
                    {filteredBooks.map((book, index) => (
                      <tr key={book.id}>
                        <td><div className="book-cell"><span className={`book-initial initial-${index % 5}`}>{book.title.charAt(0).toUpperCase()}</span><div><strong>{book.title}</strong><small>ID: {book.id.slice(0, 13)}</small></div></div></td>
                        <td><span className="category-chip">{book.category}</span></td><td className="muted-cell">{book.author}</td>
                        <td className="center-cell"><span className={`stock-chip ${book.stock === 0 ? 'stock-chip-empty' : book.stock <= data.settings.lowStockThreshold ? 'stock-chip-low' : ''}`}>{book.stock}</span></td>
                        <td className="right-cell money-cell">{rupiah(book.price)}</td>
                        <td><div className="row-actions"><button className="icon-action edit-action" title="Edit buku" onClick={() => openBookForm(book)}><Edit3 size={16} /></button><button className="icon-action delete-action" title="Hapus buku" onClick={() => { setBookToDelete(book); setDeleteModalOpen(true); }}><Trash2 size={16} /></button></div></td>
                      </tr>
                    ))}
                    {filteredBooks.length === 0 && <tr><td colSpan={6} className="empty-cell">Tidak ada buku yang cocok dengan pencarian.</td></tr>}
                  </tbody>
                </table></div>
              </section>
              <div className="info-strip"><Package size={18} /><span>Stok menipis ditandai ketika jumlah buku sama dengan atau di bawah {data.settings.lowStockThreshold} eksemplar.</span></div>
            </div>
          )}

          {activeTab === 'transaksi' && (
            <div className="page-stack">
              <div className="page-heading"><div><p className="eyebrow">PENJUALAN</p><h1>Kasir / Point of Sale</h1><p className="page-description">Catat penjualan buku dan perbarui stok secara otomatis.</p></div><div className="today-pill"><ShoppingCart size={15} /> {data.transactions.length} transaksi tercatat</div></div>
              <div className="pos-layout">
                <section className="panel pos-form-panel">
                  <div className="panel-heading"><div><h2>Input Transaksi Baru</h2><p>Masukkan buku dan jumlah pembelian pelanggan.</p></div><span className="pos-step-icon"><ShoppingCart size={19} /></span></div>
                  <form onSubmit={checkout} className="pos-form">
                    <div className="form-field"><label htmlFor="pos-book">Pilih Buku</label><select id="pos-book" value={posBookId} onChange={(event) => setPosBookId(event.target.value)} required><option value="">-- Pilih dari Inventaris --</option>{data.books.filter((book) => book.stock > 0).map((book) => <option key={book.id} value={book.id}>{book.title} (Stok: {book.stock}) — {rupiah(book.price)}</option>)}</select>{data.books.every((book) => book.stock === 0) && <small className="field-help">Tidak ada buku dengan stok tersedia.</small>}</div>
                    <div className="form-two-columns">
                      <div className="form-field"><label htmlFor="pos-qty">Jumlah</label><div className="quantity-control"><button type="button" onClick={() => setPosQty((quantity) => Math.max(1, quantity - 1))}>−</button><input id="pos-qty" type="number" min="1" value={posQty} onChange={(event) => setPosQty(Math.max(1, Number(event.target.value) || 1))} /><button type="button" onClick={() => setPosQty((quantity) => quantity + 1)}>+</button></div></div>
                      <div className="form-field"><label htmlFor="pos-method">Metode Pembayaran</label><select id="pos-method" value={posPayment} onChange={(event) => setPosPayment(event.target.value)}><option>Tunai</option><option>Transfer</option><option>QRIS</option><option>Debit</option></select></div>
                    </div>
                    <div className="form-field"><label htmlFor="pos-customer">Nama Pembeli <span className="optional-label">(opsional)</span></label><input id="pos-customer" value={posCustomer} onChange={(event) => setPosCustomer(event.target.value)} placeholder="Contoh: Ahmad" /></div>
                    <div className="pos-note"><CheckCircle2 size={16} /> Setelah pembayaran berhasil, sistem akan menyimpan transaksi dan mengurangi stok buku.</div>
                    <div className="pos-actions"><button type="button" className="button button-light" onClick={() => { setPosBookId(''); setPosQty(1); setPosCustomer(''); }}>Kosongkan</button><button type="submit" className="button button-blue" disabled={!selectedBook || posQty > (selectedBook?.stock ?? 0)}><CircleDollarSign size={17} /> Proses Pembayaran</button></div>
                  </form>
                </section>
                <section className="bill-card">
                  <div className="bill-head"><span className="bill-icon"><FileText size={20} /></span><h2>Ringkasan Tagihan</h2><p>Periksa kembali pesanan sebelum pembayaran.</p></div>
                  {selectedBook ? <div className="bill-details"><div><span>Buku</span><strong>{selectedBook.title}</strong></div><div><span>Harga satuan</span><strong>{rupiah(selectedBook.price)}</strong></div><div><span>Jumlah</span><strong>{posQty} eksemplar</strong></div><div><span>Stok tersisa setelah transaksi</span><strong>{Math.max(0, selectedBook.stock - posQty)}</strong></div></div> : <div className="bill-empty"><ShoppingCart size={35} /><span>Belum ada buku dipilih</span><small>Pilih buku untuk melihat rincian tagihan.</small></div>}
                  <div className="bill-total"><span>Total Pembayaran</span><strong>{rupiah(billTotal)}</strong></div>
                  <div className="bill-foot">Pembayaran dicatat sebagai transaksi berhasil.</div>
                </section>
              </div>
              <section className="panel table-panel">
                <div className="table-toolbar"><div><h2>Transaksi Terbaru</h2><p>Riwayat transaksi yang sudah dicatat.</p></div><button className="button button-outline" onClick={() => setTab('laporan')}>Buka Laporan <FileText size={16} /></button></div>
                <div className="table-scroll"><table className="data-table"><thead><tr><th>No. Transaksi</th><th>Tanggal &amp; Waktu</th><th>Pembeli</th><th>Buku</th><th className="center-cell">Jumlah</th><th>Status</th><th className="right-cell">Total</th></tr></thead><tbody>{sortedTransactions.slice(0, 6).map((transaction) => <tr key={transaction.id}><td className="reference-cell">{transaction.id}</td><td className="muted-cell">{dateLabel(transaction.date)}</td><td>{transaction.customer}</td><td>{transaction.bookTitle}</td><td className="center-cell">{transaction.qty}</td><td><Badge status={transaction.status} /></td><td className="right-cell money-cell">{rupiah(transaction.totalPrice)}</td></tr>)}{sortedTransactions.length === 0 && <tr><td colSpan={7} className="empty-cell">Belum ada riwayat transaksi.</td></tr>}</tbody></table></div>
              </section>
            </div>
          )}

          {activeTab === 'laporan' && (
            <div className="page-stack">
              <div className="page-heading"><div><p className="eyebrow">ANALISIS PENJUALAN</p><h1>Laporan Transaksi</h1><p className="page-description">Tinjau riwayat transaksi dan ringkasan pendapatan.</p></div><button className="button button-yellow" onClick={exportReport}><Download size={17} /> Ekspor CSV</button></div>
              <div className="report-stats-grid"><div className="report-stat"><span>Total Transaksi</span><strong>{reportTransactions.length}</strong><small>Dalam rentang tanggal terpilih</small></div><div className="report-stat"><span>Transaksi Berhasil</span><strong>{reportTransactions.filter((transaction) => transaction.status === 'Berhasil').length}</strong><small>Transaksi selesai</small></div><div className="report-stat"><span>Total Pendapatan</span><strong>{rupiah(reportTotal)}</strong><small>Hanya transaksi berhasil</small></div></div>
              <section className="panel table-panel">
                <div className="table-toolbar report-toolbar"><div><h2>Riwayat Transaksi</h2><p>Gunakan filter untuk melihat periode tertentu.</p></div><div className="report-filters"><label><span>Dari</span><input type="date" value={reportStart} onChange={(event) => setReportStart(event.target.value)} /></label><label><span>Sampai</span><input type="date" value={reportEnd} onChange={(event) => setReportEnd(event.target.value)} /></label><button className="button button-light filter-reset" onClick={() => { setReportStart(''); setReportEnd(''); }}>Reset</button></div></div>
                <div className="table-scroll"><table className="data-table"><thead><tr><th>Tanggal &amp; Waktu</th><th>No. Referensi</th><th>Pembeli</th><th>Buku Terjual</th><th className="center-cell">Jumlah</th><th>Metode</th><th>Status</th><th className="right-cell">Total Nominal</th></tr></thead><tbody>{reportTransactions.map((transaction) => <tr key={transaction.id}><td className="muted-cell">{dateLabel(transaction.date)}</td><td className="reference-cell">{transaction.id}</td><td>{transaction.customer}</td><td>{transaction.bookTitle}</td><td className="center-cell">{transaction.qty}</td><td className="muted-cell">{transaction.paymentMethod}</td><td><Badge status={transaction.status} /></td><td className="right-cell money-cell">{rupiah(transaction.totalPrice)}</td></tr>)}{reportTransactions.length === 0 && <tr><td colSpan={8} className="empty-cell">Tidak ada transaksi pada periode ini.</td></tr>}</tbody></table></div>
                <div className="table-bottom-note">Menampilkan {reportTransactions.length} transaksi · Pendapatan menghitung transaksi berstatus berhasil.</div>
              </section>
            </div>
          )}

          {activeTab === 'pengaturan' && (
            <div className="page-stack settings-page">
              <div className="page-heading"><div><p className="eyebrow">KONFIGURASI APLIKASI</p><h1>Pengaturan</h1><p className="page-description">Atur informasi toko, batas stok, dan keamanan data lokal.</p></div></div>
              <section className="panel settings-panel">
                <div className="settings-section-heading"><span className="settings-icon"><User size={19} /></span><div><h2>Profil Pengelola</h2><p>Informasi dasar akun yang digunakan pada aplikasi lokal.</p></div></div>
                <div className="settings-form-grid"><div className="form-field"><label htmlFor="store-name">Nama Sistem / Toko</label><input id="store-name" value={data.settings.storeName} onChange={(event) => setData((current) => ({ ...current, settings: { ...current.settings, storeName: event.target.value } }))} /></div><div className="form-field"><label htmlFor="admin-name">Nama Pengelola</label><input id="admin-name" value={data.settings.adminName} onChange={(event) => setData((current) => ({ ...current, settings: { ...current.settings, adminName: event.target.value } }))} /></div><div className="form-field"><label>Email Pengguna</label><input value={DEFAULT_EMAIL} disabled /></div><div className="form-field"><label>Status Sistem</label><div className="setting-status"><span className="online-dot" /> Aktif · Penyimpanan browser</div></div></div>
              </section>
              <section className="panel settings-panel">
                <div className="settings-section-heading"><span className="settings-icon yellow-settings-icon"><AlertTriangle size={19} /></span><div><h2>Peringatan Stok</h2><p>Tentukan kapan stok buku dianggap menipis.</p></div></div>
                <div className="threshold-row"><div className="form-field threshold-field"><label htmlFor="threshold">Batas minimum stok</label><div className="threshold-input-wrap"><input id="threshold" type="number" min="0" max="9999" value={data.settings.lowStockThreshold} onChange={(event) => setData((current) => ({ ...current, settings: { ...current.settings, lowStockThreshold: Math.max(0, Number(event.target.value) || 0) } }))} /><span>eksemplar</span></div></div><p className="threshold-explanation">Buku dengan stok sama dengan atau di bawah angka ini akan masuk ke daftar stok menipis.</p></div>
              </section>
              <section className="panel settings-panel">
                <div className="settings-section-heading"><span className="settings-icon"><Package size={19} /></span><div><h2>Data dan Pencadangan</h2><p>Data disimpan di browser pada perangkat yang sedang digunakan.</p></div></div>
                <div className="backup-actions"><div><strong>Unduh cadangan data</strong><p>Simpan data buku, transaksi, dan pengaturan ke file JSON.</p></div><button className="button button-outline" onClick={backupData}><Download size={16} /> Unduh Backup</button></div>
                <div className="backup-actions danger-zone"><div><strong>Pulihkan data demo</strong><p>Ganti seluruh data saat ini dengan data contoh seperti saat pertama dibuka.</p></div><button className="button button-danger-outline" onClick={restoreDemoData}><TrendingUp size={16} /> Pulihkan Data Awal</button></div>
              </section>
              <div className="local-storage-note"><CheckCircle2 size={17} /><span>Perubahan tersimpan otomatis di browser ini. Untuk memindahkan data ke perangkat lain, unduh file backup terlebih dahulu.</span></div>
            </div>
          )}
        </div>
      </main>

      {toast && <div className={`toast toast-${toast.type}`} role="status">{toast.type === 'success' ? <CheckCircle2 size={19} /> : toast.type === 'warning' ? <AlertTriangle size={19} /> : <XCircle size={19} />}<span>{toast.message}</span><button onClick={() => setToast(null)} aria-label="Tutup notifikasi"><X size={16} /></button></div>}

      <Modal open={bookModalOpen} title={editingBook ? 'Edit Data Buku' : 'Tambah Buku Baru'} onClose={() => setBookModalOpen(false)}>
        <form className="modal-form" onSubmit={saveBook}>
          <div className="form-field"><label htmlFor="book-title">Judul Buku <span className="required-mark">*</span></label><input id="book-title" autoFocus value={bookForm.title} onChange={(event) => setBookForm((current) => ({ ...current, title: event.target.value }))} placeholder="Contoh: Fikih Muamalah" required /></div>
          <div className="form-two-columns"><div className="form-field"><label htmlFor="book-author">Penulis</label><input id="book-author" value={bookForm.author} onChange={(event) => setBookForm((current) => ({ ...current, author: event.target.value }))} placeholder="Nama penulis" /></div><div className="form-field"><label htmlFor="book-category">Kategori</label><select id="book-category" value={bookForm.category} onChange={(event) => setBookForm((current) => ({ ...current, category: event.target.value }))}><option>Umum</option><option>Fikih</option><option>Tafsir</option><option>Hadis</option><option>Akhlak</option><option>Sejarah</option><option>Manajemen</option><option>Pendidikan</option></select></div></div>
          <div className="form-two-columns"><div className="form-field"><label htmlFor="book-stock">Stok <span className="required-mark">*</span></label><input id="book-stock" type="number" min="0" step="1" value={bookForm.stock} onChange={(event) => setBookForm((current) => ({ ...current, stock: event.target.value }))} required /></div><div className="form-field"><label htmlFor="book-price">Harga Satuan (Rp) <span className="required-mark">*</span></label><input id="book-price" type="number" min="1" step="1000" value={bookForm.price} onChange={(event) => setBookForm((current) => ({ ...current, price: event.target.value }))} placeholder="75000" required /></div></div>
          <div className="modal-actions"><button type="button" className="button button-light" onClick={() => setBookModalOpen(false)}>Batal</button><button type="submit" className="button button-blue"><Check size={16} /> Simpan Data</button></div>
        </form>
      </Modal>

      <Modal open={deleteModalOpen} title="Konfirmasi Hapus" onClose={() => setDeleteModalOpen(false)}>
        <div className="delete-confirm"><div className="delete-confirm-icon"><Trash2 size={25} /></div><p>Apakah kamu yakin ingin menghapus buku berikut?</p><strong>“{bookToDelete?.title}”</strong><small>Riwayat transaksi lama tetap tersimpan, tetapi data buku ini akan dihapus dari inventaris.</small></div>
        <div className="modal-actions"><button className="button button-light" onClick={() => setDeleteModalOpen(false)}>Batal</button><button className="button button-danger" onClick={confirmDeleteBook}><Trash2 size={16} /> Ya, Hapus</button></div>
      </Modal>
    </div>
  );
}
