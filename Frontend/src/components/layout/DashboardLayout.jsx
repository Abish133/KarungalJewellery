import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion as _motion } from 'framer-motion';
import {
  FiHome, FiShoppingBag, FiUsers, FiClock, FiSettings, FiUser, FiLogOut, FiBell, FiSearch, FiTag,
  FiChevronDown, FiChevronRight, FiMenu, FiMaximize, FiMinimize, FiPlus, FiFileText, FiTruck,
  FiBox, FiLayers, FiShield, FiWifi, FiWifiOff, FiAlertCircle, FiCornerDownLeft, FiCornerUpLeft, FiDollarSign, FiBarChart2, FiCheckSquare, FiTool, FiAward, FiRepeat, FiActivity, FiDatabase, FiBriefcase,
} from 'react-icons/fi';
import { GiGoldBar, GiJewelCrown, GiDiamondRing, GiMeltingMetal } from 'react-icons/gi';
import { FaStore, FaCashRegister } from 'react-icons/fa';
import { RiMoneyDollarCircleLine } from 'react-icons/ri';
import { MdOutlineRequestQuote } from 'react-icons/md';
import { selectCurrentUser, logOut, selectIsAdmin, selectUserScreenAccess } from '../../store/slices/authSlice';
import { useGetLatestRatesQuery } from '../../store/api/mockApi';
import { useGetStoresQuery } from '../../store/api/storeApi';
import { useGetEmployeeQuery } from '../../store/api/employeeApi';
import { useNotifications } from '../../pages/dashboard/NotificationContext.jsx';
import Drawer from '../ui/Drawer';
import { confirmDrawer } from '../ui/ConfirmDrawer';

/* Every screen with its access id (also used by the Roles screen). */
export const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: FiHome, screenId: 'dashboard' },
  { name: 'Categories', href: '/categories', icon: FiTag, screenId: 'categories' },
  { name: 'Subcategories', href: '/subcategories', icon: GiJewelCrown, screenId: 'subcategories' },
  { name: 'Metal Rates', href: '/rates', icon: GiGoldBar, screenId: 'rates' },
  { name: 'Employees', href: '/employees', icon: FiUsers, screenId: 'employees' },
  { name: 'Profile', href: '/profile', icon: FiUser, screenId: null },
  { name: 'Store', href: '/store', icon: FaStore, screenId: 'store' },
  { name: 'Roles', href: '/roles', icon: FiShoppingBag, screenId: 'roles' },
  { name: 'Vendor', href: '/vendor', icon: FiUser, screenId: 'null' },
  { name: 'Customer', href: '/customer', icon: FiUser, screenId: 'null' },
  { name: 'Products', href: '/products', icon: FiShoppingBag, screenId: 'products' },
  { name: 'PurchaseList', href: '/purchaselist', icon: FiShoppingBag, screenId: 'purchaselist' },
  { name: 'Sales', href: '/saleslist', icon: FiTag, screenId: 'sales' },
  { name: 'Finance Transaction', href: '/financeTransaction', icon: FaCashRegister, screenId: 'financeTransaction' },
  { name: 'VendorCreditSettlement', href: '/vendorcreditsettlement', icon: RiMoneyDollarCircleLine, screenId: 'creditsettlement' },
  { name: 'CustomerSalesSettlement', href: '/customerSalesSettlement', icon: MdOutlineRequestQuote, screenId: 'customerSalesSettlement' },
  { name: 'CustomerEstimateSettlement', href: '/customerestimatesettlement', icon: MdOutlineRequestQuote, screenId: 'customerestimatesettlement' },
  { name: 'EstimatesList', href: '/estimateslist', icon: FiTag, screenId: 'estimate' },
  { name: 'Settings', href: '/settings', icon: FiSettings, screenId: 'settings' },
  { name: 'Login Status', href: '/login-status', icon: FiClock, screenId: 'loginstatus' },
  { name: 'Returns & Credit Notes', href: '/returns', icon: FiCornerUpLeft, screenId: 'returns' },
  { name: 'Advance Receipts', href: '/advances', icon: FiDollarSign, screenId: 'advances' },
  { name: 'Reports', href: '/reports', icon: FiBarChart2, screenId: 'reports' },
  { name: 'Tags & Labels', href: '/tags', icon: FiTag, screenId: 'tags' },
  { name: 'Stock Verification', href: '/stock-check', icon: FiCheckSquare, screenId: 'stockcheck' },
  { name: 'Orders & Repairs', href: '/orders', icon: FiTool, screenId: 'orders' },
  { name: 'Savings Schemes', href: '/schemes', icon: FiAward, screenId: 'schemes' },
  { name: 'Stock Transfers', href: '/transfers', icon: FiRepeat, screenId: 'transfers' },
  { name: 'Purchase Returns', href: '/purchase-returns', icon: FiCornerUpLeft, screenId: 'purchasereturns' },
  { name: 'Old Gold', href: '/old-gold', icon: GiMeltingMetal, screenId: 'oldgold' },
  { name: 'Gold Loans', href: '/girvi', icon: FiBriefcase, screenId: 'girvi' },
  { name: 'Approvals', href: '/approvals', icon: FiShield, screenId: 'approvals' },
  { name: 'GST e-Invoice', href: '/e-invoice', icon: FiFileText, screenId: 'einvoice' },
  { name: 'Reminders', href: '/reminders', icon: FiBell, screenId: 'reminders' },
  { name: 'Audit Log', href: '/audit', icon: FiActivity, screenId: 'audit' },
  { name: 'Backup', href: '/backup', icon: FiDatabase, screenId: 'backup' },
];

/* The top menu bar: screens grouped like a desktop application. */
const MENUS = [
  { key: 'home', label: 'Dashboard', icon: FiHome, href: '/dashboard', screenId: 'dashboard' },
  {
    key: 'sales', label: 'Sales', icon: GiDiamondRing, items: [
      { label: 'New Sale', hint: 'Bill a customer', href: '/salescreate', icon: FiPlus, screenId: 'sales' },
      { label: 'Sales', hint: 'All bills, print and edit', href: '/saleslist', icon: FiFileText, screenId: 'sales' },
      { label: 'Returns', hint: 'Take back items, credit notes', href: '/returns', icon: FiCornerUpLeft, screenId: 'returns' },
      { label: 'Orders & Repairs', hint: 'Custom orders, repairs, karigars', href: '/orders', icon: FiTool, screenId: 'orders' },
      { section: 'Estimates' },
      { label: 'New Estimate', hint: 'Quote before billing', href: '/estimatecreate', icon: FiPlus, screenId: 'estimate' },
      { label: 'Estimates', hint: 'All estimates', href: '/estimateslist', icon: MdOutlineRequestQuote, screenId: 'estimate' },
    ],
  },
  {
    key: 'purchase', label: 'Purchase', icon: FiTruck, items: [
      { label: 'New Purchase', hint: 'Record stock bought', href: '/purchasemaster', icon: FiPlus, screenId: 'purchaselist' },
      { label: 'Purchases', hint: 'All purchase bills', href: '/purchaselist', icon: FiFileText, screenId: 'purchaselist' },
      { label: 'Purchase Returns', hint: 'Debit notes to vendors', href: '/purchase-returns', icon: FiCornerUpLeft, screenId: 'purchasereturns' },
      { label: 'Vendors', hint: 'Suppliers', href: '/vendor', icon: FiTruck, screenId: 'null' },
    ],
  },
  {
    key: 'stock', label: 'Inventory', icon: FiBox, items: [
      { label: 'Products', hint: 'Items and stock levels', href: '/products', icon: FiBox, screenId: 'products' },
      { label: 'Metal Rates', hint: "Today's gold & silver rates", href: '/rates', icon: GiGoldBar, screenId: 'rates' },
      { label: 'Tags & Labels', hint: 'Print barcode price tags', href: '/tags', icon: FiTag, screenId: 'tags' },
      { label: 'Stock Verification', hint: 'Scan and count stock', href: '/stock-check', icon: FiCheckSquare, screenId: 'stockcheck' },
      { label: 'Stock Transfers', hint: 'Move stock between branches', href: '/transfers', icon: FiRepeat, screenId: 'transfers' },
      { label: 'Old Gold', hint: 'Melting, refining, buy-backs', href: '/old-gold', icon: GiMeltingMetal, screenId: 'oldgold' },
      { section: 'Masters' },
      { label: 'Categories', hint: 'Metals', href: '/categories', icon: FiTag, screenId: 'categories' },
      { label: 'Subcategories', hint: 'Ornament types', href: '/subcategories', icon: GiJewelCrown, screenId: 'subcategories' },
    ],
  },
  {
    key: 'accounts', label: 'Accounts', icon: FaCashRegister, items: [
      { label: 'Finance Transactions', hint: 'Money in and out', href: '/financeTransaction', icon: FaCashRegister, screenId: 'financeTransaction' },
      { label: 'Advance Receipts', hint: 'Booking & rate-lock money', href: '/advances', icon: FiDollarSign, screenId: 'advances' },
      { label: 'Savings Schemes', hint: 'Monthly gold plans', href: '/schemes', icon: FiAward, screenId: 'schemes' },
      { label: 'GST e-Invoice', hint: 'IRN for B2B bills', href: '/e-invoice', icon: FiFileText, screenId: 'einvoice' },
      { label: 'Gold Loans (Girvi)', hint: 'Loans against pledged gold', href: '/girvi', icon: FiBriefcase, screenId: 'girvi' },
      { section: 'Settlements' },
      { label: 'Customer Sales Credit', hint: 'Collect sale balances', href: '/customerSalesSettlement', icon: MdOutlineRequestQuote, screenId: 'customerSalesSettlement' },
      { label: 'Customer Estimate Credit', hint: 'Collect estimate balances', href: '/customerestimatesettlement', icon: MdOutlineRequestQuote, screenId: 'customerestimatesettlement' },
      { label: 'Vendor Credit', hint: 'Pay supplier balances', href: '/vendorcreditsettlement', icon: RiMoneyDollarCircleLine, screenId: 'creditsettlement' },
    ],
  },
  { key: 'reports', label: 'Reports', icon: FiBarChart2, href: '/reports', screenId: 'reports' },
  {
    key: 'people', label: 'People', icon: FiUsers, items: [
      { label: 'Customers', hint: 'Customer master', href: '/customer', icon: FiUser, screenId: 'null' },
      { label: 'Reminders', hint: 'Dues, instalments, wishes', href: '/reminders', icon: FiBell, screenId: 'reminders' },
      { label: 'Employees', hint: 'Staff and logins', href: '/employees', icon: FiUsers, screenId: 'employees' },
      { label: 'Roles', hint: 'Who can open what', href: '/roles', icon: FiShield, screenId: 'roles' },
      { label: 'Login Status', hint: 'Sign-in history', href: '/login-status', icon: FiClock, screenId: 'loginstatus' },
    ],
  },
  {
    key: 'setup', label: 'Setup', icon: FiSettings, items: [
      { label: 'Store', hint: 'Shop details and logo', href: '/store', icon: FaStore, screenId: 'store' },
      { label: 'Settings', hint: 'Stock and notifications', href: '/settings', icon: FiSettings, screenId: 'settings' },
      { label: 'Approvals', hint: 'Discount and rate approvals', href: '/approvals', icon: FiShield, screenId: 'approvals' },
      { label: 'Audit Log', hint: 'Who changed what, when', href: '/audit', icon: FiActivity, screenId: 'audit' },
      { label: 'Backup', hint: 'Download all shop data', href: '/backup', icon: FiDatabase, screenId: 'backup' },
      { label: 'My Profile', hint: 'Your details', href: '/profile', icon: FiUser, screenId: null },
    ],
  },
];

const samePath = (a, b) => (a || '').toLowerCase() === (b || '').toLowerCase();
const initials = (n) => (n || '?').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

/* ---------- the dark menu bar with dropdown panels ---------- */
function MenuBar({ menus, current, onOpenMobile, crumbs }) {
  const [open, setOpen] = useState(null);
  const bar = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => setOpen(null), [location.pathname]);
  useEffect(() => {
    const close = (e) => { if (bar.current && !bar.current.contains(e.target)) setOpen(null); };
    const esc = (e) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, []);

  return (
    <nav ref={bar} className="relative z-30 bg-zinc-950 text-[13px] text-white/70 print:hidden">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      <div className="flex h-11 w-full items-stretch gap-1 px-3 sm:px-6">
        <div className="flex items-center lg:hidden">
          <button type="button" onClick={onOpenMobile} className="flex h-8 items-center gap-2 rounded-lg px-3 font-semibold text-white hover:bg-white/10">
            <FiMenu className="h-4 w-4" />Menu
          </button>
        </div>

        {menus.map((m) => {
          const isCurrent = current === m.key;
          const isOpen = open === m.key;
          const base = `relative flex h-8 items-center gap-2 rounded-lg px-3 font-medium transition ${
            isOpen ? 'bg-white text-zinc-900' : isCurrent ? 'bg-white/10 text-white' : 'hover:bg-white/10 hover:text-white'}`;
          return (
            <div key={m.key} className="relative hidden items-center lg:flex" onMouseEnter={() => open && m.items && setOpen(m.key)}>
              {m.items ? (
                <button type="button" className={base} onClick={() => setOpen(isOpen ? null : m.key)} aria-expanded={isOpen}>
                  <m.icon className="h-4 w-4" />{m.label}
                  <FiChevronDown className={`h-3.5 w-3.5 opacity-60 transition ${isOpen ? 'rotate-180' : ''}`} />
                </button>
              ) : (
                <Link to={m.href} className={base}><m.icon className="h-4 w-4" />{m.label}</Link>
              )}
              {isCurrent && !isOpen && <span aria-hidden className="absolute inset-x-3 -bottom-[7px] h-0.5 rounded-full bg-white" />}

              <AnimatePresence>
                {isOpen && (
                  <_motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, transition: { duration: 0.1 } }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="absolute left-0 top-full z-40 mt-2 w-80 origin-top-left overflow-hidden rounded-xl border border-zinc-200 bg-white p-1.5 text-zinc-800 shadow-2xl shadow-black/20"
                  >
                    {m.items.map((i, k) => (i.section ? (
                      <p key={`s${k}`} className="mt-1 border-t border-zinc-100 px-3 pb-1 pt-2.5 text-[10px] font-bold uppercase tracking-widest text-zinc-400">{i.section}</p>
                    ) : (
                      <button
                        key={i.href}
                        type="button"
                        onClick={() => { setOpen(null); navigate(i.href); }}
                        className={`group flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition hover:bg-zinc-50 ${samePath(location.pathname, i.href) ? 'bg-gold-lightest' : ''}`}
                      >
                        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg border transition ${
                          samePath(location.pathname, i.href) ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 bg-white text-zinc-600 group-hover:border-zinc-300 group-hover:text-zinc-900'}`}>
                          <i.icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-semibold text-zinc-900">{i.label}</span>
                          {i.hint && <span className="block truncate text-xs text-zinc-500">{i.hint}</span>}
                        </span>
                        <FiChevronRight className="h-4 w-4 text-zinc-300 transition group-hover:translate-x-0.5 group-hover:text-zinc-500" />
                      </button>
                    )))}
                  </_motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}

        <span className="flex-1" />
        {crumbs && (
          <span className="hidden min-w-0 items-center gap-1.5 truncate text-xs text-white/45 md:flex" title="You are here">
            {crumbs[0]}{crumbs[1] && <><FiChevronRight className="h-3 w-3 shrink-0" /><b className="truncate font-semibold text-white/85">{crumbs[1]}</b></>}
          </span>
        )}
      </div>
    </nav>
  );
}

/* ---------- full screen toggle ---------- */
function FullscreenButton() {
  const [full, setFull] = useState(!!document.fullscreenElement);
  useEffect(() => {
    const on = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);
  const toggle = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
  return (
    <button type="button" onClick={toggle} title={full ? 'Exit full screen' : 'Full screen'} className="icon-btn">
      {full ? <FiMinimize className="h-4 w-4" /> : <FiMaximize className="h-4 w-4" />}
    </button>
  );
}

/* ---------- bottom status bar ---------- */
function StatusBar({ storeName, userName, roleName }) {
  const [now, setNow] = useState(new Date());
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { clearInterval(t); window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  return (
    <footer className="hidden h-8 items-center gap-3 border-t border-zinc-200 bg-white/80 px-6 text-[11px] text-zinc-500 backdrop-blur-md md:flex print:hidden">
      <span className={`flex items-center gap-1.5 font-semibold ${online ? 'text-emerald-600' : 'text-rose-600'}`}>
        <span className="relative flex h-1.5 w-1.5">
          {online && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />}
          <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${online ? 'bg-emerald-500' : 'bg-rose-500'}`} />
        </span>
        {online ? <><FiWifi className="h-3 w-3" />Online</> : <><FiWifiOff className="h-3 w-3" />Offline</>}
      </span>
      <span className="h-3 w-px bg-zinc-200" />
      <span className="truncate">Signed in as <b className="font-semibold text-zinc-700">{userName}</b>{roleName ? ` · ${roleName}` : ''}</span>
      <span className="flex-1" />
      <span className="num font-semibold text-zinc-700">
        {now.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })} · {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
      </span>
      <span className="h-3 w-px bg-zinc-200" />
      <span className="max-w-56 truncate font-semibold text-zinc-900">{storeName || 'Jewellery'}</span>
    </footer>
  );
}

const DashboardLayout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(selectCurrentUser);
  const isAdmin = useSelector(selectIsAdmin);
  const screenAccess = useSelector(selectUserScreenAccess);
  const { data: latestRates } = useGetLatestRatesQuery();
  const { data: storesData, isLoading: isStoresLoading } = useGetStoresQuery();
  const { lowStockProducts } = useNotifications();

  const [selectedStore, setSelectedStore] = useState(null);
  const [storeId, setStoreId] = useState(localStorage.getItem('storeId') || null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [finder, setFinder] = useState(false);
  const [finderQ, setFinderQ] = useState('');
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const userBox = useRef(null);

  const userId = user?.employee_id || user?.id || localStorage.getItem('userId');
  const { data: employeeData } = useGetEmployeeQuery(userId, { skip: !userId });

  /* pick the shop: the one remembered, else the first */
  useEffect(() => {
    // the API gives either a plain list or { results: [...] }
    const stores = Array.isArray(storesData) ? storesData : storesData?.results || storesData?.data || [];
    if (!Array.isArray(stores) || stores.length === 0) return;
    const found = storeId && stores.find((s) => String(s.store_id) === storeId);
    if (found) {
      setSelectedStore(found);
    } else {
      setSelectedStore(stores[0]);
      setStoreId(String(stores[0].store_id));
      localStorage.setItem('storeId', String(stores[0].store_id));
    }
  }, [storesData, storeId]);

  useEffect(() => { setMobileMenu(false); setFinder(false); setUserMenu(false); }, [location.pathname]);

  /* Ctrl + K: jump to any screen */
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setFinderQ(''); setFinder(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const close = (e) => { if (userBox.current && !userBox.current.contains(e.target)) setUserMenu(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  /* only the screens this user may open */
  const canSee = (screenId) => !screenId || isAdmin || (screenAccess && screenAccess.includes(screenId));
  const menus = useMemo(() => MENUS
    .filter((m) => (m.items ? true : canSee(m.screenId)))
    .map((m) => (m.items ? { ...m, items: m.items.filter((i) => i.section || canSee(i.screenId)) } : m))
    .map((m) => (m.items ? { ...m, items: m.items.filter((i, k, arr) => !i.section || (arr[k + 1] && !arr[k + 1].section)) } : m))
    .filter((m) => !m.items || m.items.some((i) => !i.section)),
  [isAdmin, screenAccess]); // eslint-disable-line react-hooks/exhaustive-deps

  const allScreens = useMemo(() => menus.flatMap((m) => (m.items
    ? m.items.filter((i) => !i.section).map((i) => ({ ...i, menu: m.label }))
    : [{ label: m.label, href: m.href, icon: m.icon, hint: 'Overview', menu: 'Home' }])), [menus]);

  const here = allScreens.find((s) => samePath(s.href, location.pathname));
  const currentMenu = menus.find((m) => (m.items ? m.items.some((i) => samePath(i.href, location.pathname)) : samePath(m.href, location.pathname)))?.key;
  const crumbs = here ? (here.menu === 'Home' ? ['Home', 'Dashboard'] : [here.menu, here.label]) : null;

  const finderHits = finderQ.trim()
    ? allScreens.filter((s) => `${s.label} ${s.hint || ''} ${s.menu}`.toLowerCase().includes(finderQ.trim().toLowerCase()))
    : allScreens;

  const handleLogout = async () => {
    setUserMenu(false);
    const ok = await confirmDrawer({
      title: 'Sign out?',
      message: 'You will be signed out of this computer. Unsaved entries on the open screen will be lost.',
      confirmText: 'Sign out',
      tone: 'danger',
    });
    if (!ok) return;
    dispatch(logOut());
    navigate('/login');
  };

  const displayName = user?.full_name || user?.username || 'Admin User';
  const roleName = isAdmin ? 'Administrator' : user?.role?.role_name || '';
  const storeName = selectedStore?.store_name;
  const rawRates = Array.isArray(latestRates) ? latestRates : latestRates?.data;
  const rates = Array.isArray(rawRates) ? rawRates : [];
  const alerts = Array.isArray(lowStockProducts) ? lowStockProducts : [];
  const alertCount = alerts.length;

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f6f7]">
      {/* ---------- header ---------- */}
      <div className="sticky top-0 z-30 print:hidden">
        <header className="border-b border-zinc-200/80 bg-white/85 backdrop-blur-xl">
          <div className="flex h-16 w-full items-center gap-3 px-3 sm:px-6">
            <Link to="/dashboard" className="flex min-w-0 shrink-0 items-center gap-3">
              {isStoresLoading ? (
                <span className="h-10 w-10 animate-pulse rounded-xl bg-zinc-100" />
              ) : selectedStore?.image ? (
                <img src={selectedStore.image} alt="" className="h-10 w-10 rounded-xl bg-white object-contain p-0.5 ring-1 ring-zinc-200" />
              ) : (
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-zinc-900 text-white shadow-sm">
                  <GiDiamondRing className="h-5 w-5" />
                </span>
              )}
              <span className="hidden min-w-0 flex-col leading-none sm:flex">
                <span className="max-w-56 truncate text-[15px] font-bold tracking-tight text-zinc-900">{isStoresLoading ? 'Loading…' : storeName || 'Jewellery'}</span>
                <span className="mt-1 text-[11px] font-medium text-zinc-500">Jewellery Management</span>
              </span>
            </Link>

            {/* today's rates */}
            {rates.length > 0 && (
              <div className="ml-3 hidden items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50/80 p-1 xl:flex">
                {rates.slice(0, 3).map((r) => (
                  <Link key={r.rate_id} to="/rates" title="Open Metal Rates" className="flex items-center gap-2 rounded-lg px-2.5 py-1 transition hover:bg-white hover:shadow-sm">
                    <GiGoldBar className={`h-4 w-4 ${/silver/i.test(r.Category?.category_name || '') ? 'text-zinc-400' : 'text-gold'}`} />
                    <span className="flex flex-col leading-none">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-400">{r.Category?.category_name || 'Gold'} / g</span>
                      <span className="num mt-0.5 text-[13px] font-bold text-zinc-900">₹{Number(r.rate_per_gram).toLocaleString('en-IN')}</span>
                    </span>
                  </Link>
                ))}
              </div>
            )}

            <span className="flex-1" />

            {/* jump to a screen */}
            <button
              type="button"
              onClick={() => { setFinderQ(''); setFinder(true); }}
              className="flex h-10 shrink-0 items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50/80 px-3 text-[13px] text-zinc-500 transition hover:border-zinc-300 hover:bg-white lg:w-72"
            >
              <FiSearch className="h-4 w-4 shrink-0" />
              <span className="hidden flex-1 text-left lg:inline">Go to a screen…</span>
              <kbd className="hidden rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 font-sans text-[10px] font-semibold text-zinc-500 sm:block">Ctrl K</kbd>
            </button>

            <div className="flex shrink-0 items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50/80 p-1">
              <span className="hidden sm:block"><FullscreenButton /></span>
              <button type="button" onClick={() => setAlertsOpen(true)} title="Notifications" className="icon-btn relative">
                <FiBell className="h-4 w-4" />
                {alertCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-rose-600 px-1 text-[9px] font-bold text-white ring-2 ring-white">{alertCount}</span>
                )}
              </button>
            </div>

            {/* signed-in user */}
            <div ref={userBox} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setUserMenu((v) => !v)}
                className="flex h-10 items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 transition hover:bg-zinc-100"
              >
                {employeeData?.profile_image ? (
                  <img src={employeeData.profile_image} alt="" className="h-8 w-8 rounded-lg object-cover ring-1 ring-zinc-200" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                ) : (
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-zinc-900 text-[11px] font-bold text-white">{initials(displayName)}</span>
                )}
                <span className="hidden flex-col text-left leading-none md:flex">
                  <span className="max-w-32 truncate text-[13px] font-semibold text-zinc-900">{displayName}</span>
                  <span className="mt-1 max-w-32 truncate text-[11px] text-zinc-500">{roleName}</span>
                </span>
                <FiChevronDown className={`hidden h-3.5 w-3.5 text-zinc-400 transition sm:block ${userMenu ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {userMenu && (
                  <_motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, transition: { duration: 0.1 } }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full z-40 mt-2 w-64 origin-top-right overflow-hidden rounded-xl border border-zinc-200 bg-white p-1.5 shadow-2xl shadow-black/15"
                  >
                    <div className="mb-1 flex items-center gap-3 rounded-lg bg-zinc-50 p-2.5">
                      <span className="grid h-9 w-9 place-items-center rounded-lg bg-zinc-900 text-xs font-bold text-white">{initials(displayName)}</span>
                      <span className="min-w-0 leading-tight">
                        <span className="block truncate text-sm font-semibold text-zinc-900">{displayName}</span>
                        <span className="block truncate text-xs text-zinc-500">{roleName}</span>
                      </span>
                    </div>
                    <Link to="/profile" className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-zinc-700 hover:bg-zinc-50"><FiUser className="h-4 w-4" />My Profile</Link>
                    {canSee('settings') && (
                      <Link to="/settings" className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-zinc-700 hover:bg-zinc-50"><FiSettings className="h-4 w-4" />Settings</Link>
                    )}
                    <div className="my-1 border-t border-zinc-100" />
                    <button type="button" onClick={handleLogout} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-semibold text-rose-600 hover:bg-rose-50">
                      <FiLogOut className="h-4 w-4" />Sign out
                    </button>
                  </_motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>
        <MenuBar menus={menus} current={currentMenu} crumbs={crumbs} onOpenMobile={() => setMobileMenu(true)} />
      </div>

      {/* ---------- the page ---------- */}
      <main className="w-full flex-1">
        <div className="w-full px-3 py-5 sm:px-6 sm:py-6">
          <Outlet />
        </div>
      </main>

      <div className="sticky bottom-0 z-20">
        <StatusBar storeName={storeName} userName={displayName} roleName={roleName} />
      </div>

      {/* ---------- drawers ---------- */}
      <Drawer open={mobileMenu} onClose={() => setMobileMenu(false)} title="Menu" subtitle={storeName} icon={FiMenu} size="sm" bodyClassName="!p-2">
        {menus.map((m) => (
          <div key={m.key} className="border-b border-zinc-100 py-1.5 last:border-0">
            {m.items ? (
              <>
                <p className="flex items-center gap-2 px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-widest text-zinc-400"><m.icon className="h-3.5 w-3.5" />{m.label}</p>
                {m.items.filter((i) => !i.section).map((i) => (
                  <Link key={i.href} to={i.href} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${samePath(location.pathname, i.href) ? 'bg-zinc-900 text-white' : 'text-zinc-700 hover:bg-zinc-50'}`}>
                    <i.icon className="h-4 w-4 shrink-0" />{i.label}
                  </Link>
                ))}
              </>
            ) : (
              <Link to={m.href} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold ${samePath(location.pathname, m.href) ? 'bg-zinc-900 text-white' : 'text-zinc-800 hover:bg-zinc-50'}`}>
                <m.icon className="h-4 w-4" />{m.label}
              </Link>
            )}
          </div>
        ))}
        <button type="button" onClick={handleLogout} className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50">
          <FiLogOut className="h-4 w-4" />Sign out
        </button>
      </Drawer>

      <Drawer open={finder} onClose={() => setFinder(false)} title="Go to a screen" subtitle="Type a name, press Enter to open" icon={FiSearch} size="sm" bodyClassName="!p-0">
        <div className="sticky top-0 z-10 border-b border-zinc-100 bg-white p-3">
          <div className="relative">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              value={finderQ}
              onChange={(e) => setFinderQ(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && finderHits[0]) navigate(finderHits[0].href); }}
              placeholder="Sales, products, rates…"
              className="h-10 w-full rounded-lg border-zinc-300 pl-9 pr-3"
            />
          </div>
        </div>
        <div className="p-2">
          {finderHits.length === 0 && <p className="p-6 text-center text-sm text-zinc-400">No screen named “{finderQ}”</p>}
          {finderHits.map((s, k) => (
            <Link key={s.href} to={s.href} className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-zinc-50 ${k === 0 && finderQ ? 'bg-zinc-50' : ''}`}>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-zinc-200 text-zinc-600"><s.icon className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-zinc-900">{s.label}</span>
                <span className="block truncate text-xs text-zinc-500">{s.menu} · {s.hint}</span>
              </span>
              {k === 0 && finderQ && <FiCornerDownLeft className="h-4 w-4 text-zinc-400" />}
            </Link>
          ))}
        </div>
      </Drawer>

      <Drawer
        open={alertsOpen}
        onClose={() => setAlertsOpen(false)}
        title="Notifications"
        subtitle={alertCount ? `${alertCount} product${alertCount === 1 ? '' : 's'} running low` : 'You are all caught up'}
        icon={FiBell}
        size="sm"
        footer={alertCount > 0 && (
          <button type="button" className="btn btn-primary w-full" onClick={() => { setAlertsOpen(false); navigate('/products'); }}>
            <FiLayers className="h-4 w-4" />View all products
          </button>
        )}
      >
        {alertCount === 0 ? (
          <div className="py-12 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><FiBell className="h-5 w-5" /></span>
            <p className="mt-3 text-sm font-semibold text-zinc-800">No new notifications</p>
            <p className="mt-1 text-xs text-zinc-500">Low-stock alerts (3 units or less) show up here.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {alerts.map((p) => {
              const out = Number(p.available_quantity) === 0;
              return (
                <button
                  key={p.product_id}
                  type="button"
                  onClick={() => { setAlertsOpen(false); navigate('/products'); }}
                  className="flex w-full items-start gap-3 rounded-xl border border-zinc-200 bg-white p-3 text-left transition hover:border-zinc-300 hover:shadow-sm"
                >
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${out ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'}`}>
                    <FiAlertCircle className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-zinc-900">{p.name || 'Product'}</span>
                      {p.code && <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-500">{p.code}</span>}
                    </span>
                    <span className={`mt-0.5 block text-xs font-medium ${out ? 'text-rose-600' : 'text-amber-700'}`}>
                      {out ? 'Out of stock' : `Only ${p.available_quantity} ${Number(p.available_quantity) === 1 ? 'unit' : 'units'} left`}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default DashboardLayout;
