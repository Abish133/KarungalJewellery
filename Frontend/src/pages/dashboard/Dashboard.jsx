import { motion as _motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  FiTag, FiUsers, FiUserCheck, FiTrendingUp, FiTrendingDown, FiMinus, FiPlus, FiFileText,
  FiTruck, FiBox, FiArrowRight, FiCalendar, FiRefreshCw,
} from 'react-icons/fi';
import { GiGoldBar, GiJewelCrown, GiDiamondRing } from 'react-icons/gi';
import { useGetRatesQuery, useGetCategoriesQuery, useGetSubcategoriesQuery, useGetEmployeesQuery, useGetRolesQuery, useGetLatestRatesQuery } from '../../store/api/mockApi';
import { selectCurrentUser } from '../../store/slices/authSlice';

const isToday = (date) => {
  if (!date) return false;
  const t = new Date();
  const d = new Date(date);
  return d.getDate() === t.getDate() && d.getMonth() === t.getMonth() && d.getFullYear() === t.getFullYear();
};

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

/* small count tile with an icon */
const StatCard = ({ title, value, icon, isLoading, link, hint }) => (
  <Link to={link} className="group block">
    <_motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative flex items-center gap-4 overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-soft transition duration-200 group-hover:-translate-y-0.5 group-hover:border-zinc-300 group-hover:shadow-md"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-zinc-900 text-white transition group-hover:bg-black">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{title}</p>
        {isLoading ? (
          <span className="mt-1.5 block h-7 w-14 animate-pulse rounded-md bg-zinc-100" />
        ) : (
          <p className="num mt-0.5 text-[26px] font-bold leading-tight tracking-tight text-zinc-900">{value}</p>
        )}
        {hint && <p className="truncate text-xs text-zinc-400">{hint}</p>}
      </div>
      <FiArrowRight className="h-4 w-4 shrink-0 text-zinc-300 transition group-hover:translate-x-0.5 group-hover:text-zinc-600" />
    </_motion.div>
  </Link>
);

/* today's rate for one metal, with the change since the previous rate */
const RateCard = ({ category, rate, isLoading, trend = 0, prevRate, rateDate }) => {
  if (isLoading) {
    return (
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-soft">
        <span className="block h-3 w-20 animate-pulse rounded bg-zinc-100" />
        <span className="mt-4 block h-8 w-32 animate-pulse rounded bg-zinc-100" />
        <span className="mt-4 block h-3 w-24 animate-pulse rounded bg-zinc-100" />
      </div>
    );
  }
  const silver = /silver/i.test(category || '');
  const up = trend > 0.005;
  const down = trend < -0.005;
  const fresh = isToday(rateDate);
  return (
    <_motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-soft"
    >
      <div className={`absolute inset-x-0 top-0 h-1 ${silver ? 'bg-gradient-to-r from-zinc-300 via-zinc-400 to-zinc-300' : 'bg-gradient-to-r from-gold-light via-gold to-gold-dark'}`} />
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className={`grid h-9 w-9 place-items-center rounded-xl ${silver ? 'bg-zinc-100 text-zinc-500' : 'bg-gold-lightest text-gold'}`}>
            <GiGoldBar className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-zinc-900">{category}</p>
            <p className="text-[11px] text-zinc-500">per gram</p>
          </div>
        </div>
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
          up ? 'bg-emerald-50 text-emerald-700' : down ? 'bg-rose-50 text-rose-700' : 'bg-zinc-100 text-zinc-500'}`}>
          {up ? <FiTrendingUp className="h-3 w-3" /> : down ? <FiTrendingDown className="h-3 w-3" /> : <FiMinus className="h-3 w-3" />}
          {prevRate ? `${trend > 0 ? '+' : ''}${trend.toFixed(2)}%` : 'New'}
        </span>
      </div>
      <p className="num mt-4 text-[28px] font-bold leading-none tracking-tight text-zinc-900">
        ₹{Number(rate).toLocaleString('en-IN')}
      </p>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-zinc-500">
        <span className={`h-1.5 w-1.5 rounded-full ${fresh ? 'bg-emerald-500' : 'bg-amber-500'}`} />
        {fresh ? 'Updated today' : `Last updated ${rateDate ? new Date(rateDate).toLocaleDateString('en-IN') : '—'}`}
        {prevRate ? <span className="ml-auto text-zinc-400">prev ₹{Number(prevRate).toLocaleString('en-IN')}</span> : null}
      </p>
    </_motion.div>
  );
};

const QUICK = [
  { label: 'New Sale', hint: 'Bill a customer', href: '/salescreate', icon: FiPlus, accent: true },
  { label: 'New Estimate', hint: 'Quote a price', href: '/estimatecreate', icon: FiFileText },
  { label: 'New Purchase', hint: 'Add bought stock', href: '/purchasemaster', icon: FiTruck },
  { label: 'Products', hint: 'Stock levels', href: '/products', icon: FiBox },
  { label: 'Metal Rates', hint: "Set today's rate", href: '/rates', icon: GiGoldBar },
  { label: 'Customers', hint: 'Customer list', href: '/customer', icon: FiUsers },
];

const Dashboard = () => {
  // Use both all rates and latest rates
  const { data: allRatesData, isLoading: isLoadingAllRates } = useGetRatesQuery();
  const { data: latestRatesData, isLoading: isLoadingLatestRates } = useGetLatestRatesQuery();
  const { data: categories, isLoading: isLoadingCategories } = useGetCategoriesQuery();
  const { data: subcategories, isLoading: isLoadingSubcategories } = useGetSubcategoriesQuery();
  const { data: employees, isLoading: isLoadingEmployees } = useGetEmployeesQuery();
  const { data: roles, isLoading: isLoadingRoles } = useGetRolesQuery();

  // Helper to get previous day's rate for a category
  function getPreviousDayRate(categoryId, latestDate) {
    if (!allRatesData?.results) return null;
    // Find all rates for this category, sorted by date descending
    const rates = allRatesData.results
      .filter(r => r.category_id === categoryId && !r.is_deleted)
      .sort((a, b) => new Date(b.rate_date) - new Date(a.rate_date));
    if (rates.length < 2) return null;
    // Find the first rate with a date before the latestDate
    return rates.find(r => new Date(r.rate_date) < new Date(latestDate));
  }

  // Prepare current rates with percentage change
  const currentRates = (Array.isArray(latestRatesData?.data) ? latestRatesData.data : []).map(latest => {
    const prev = getPreviousDayRate(latest.category_id, latest.rate_date);
    let percentChange = 0;
    if (prev && prev.rate_per_gram > 0) {
      percentChange = ((latest.rate_per_gram - prev.rate_per_gram) / prev.rate_per_gram) * 100;
    }
    return {
      ...latest,
      percentChange,
      prevRate: prev ? prev.rate_per_gram : null,
    };
  });

  // Helper function to get count from paginated or non-paginated response
  const getCount = (data) => {
    if (!data) return 0;
    if (data.results && Array.isArray(data.results)) {
      return data.count || data.results.length;
    }
    if (Array.isArray(data)) {
      return data.length;
    }
    return 0;
  };

  const statsItems = [
    { 
      title: 'Metal',
      value: getCount(categories),
      icon: <FiTag className="h-5 w-5" />,
      hint: 'Gold, silver …',
      isLoading: isLoadingCategories,
      link: '/categories'
    },
    { 
      title: 'Category',
      value: getCount(subcategories),
      icon: <GiJewelCrown className="h-5 w-5" />,
      hint: 'Ornament types',
      isLoading: isLoadingSubcategories,
      link: '/subcategories'
    },
    { 
      title: 'Employees',
      value: getCount(employees),
      icon: <FiUsers className="h-5 w-5" />,
      hint: 'Staff accounts',
      isLoading: isLoadingEmployees,
      link: '/employees'
    },
    { 
      title: 'Roles',
      value: getCount(roles),
      icon: <FiUserCheck className="h-5 w-5" />,
      hint: 'Access levels',
      isLoading: isLoadingRoles,
      link: '/roles'
    },
  ];
  
  const user = useSelector(selectCurrentUser);
  const name = (user?.full_name || user?.username || '').split(' ')[0];
  const ratesLoading = isLoadingLatestRates || isLoadingAllRates;
  const anyStale = currentRates.length > 0 && currentRates.some((r) => !isToday(r.rate_date));

  return (
    <_motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="space-y-6 pb-6">
      {/* welcome */}
      <section className="relative overflow-hidden rounded-2xl bg-zinc-950 px-6 py-7 text-white shadow-lg sm:px-8">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/[0.07] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-white/[0.04] blur-3xl" />
        <GiDiamondRing className="pointer-events-none absolute -bottom-6 right-6 h-40 w-40 text-white/[0.04]" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="flex items-center gap-2 text-xs font-medium text-white/50">
              <FiCalendar className="h-3.5 w-3.5" />
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {greeting()}{name ? `, ${name}` : ''}
            </h1>
            <p className="mt-1.5 text-sm text-white/60">Here is how your shop looks today.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/salescreate" className="btn bg-white text-zinc-900 shadow-sm hover:bg-zinc-100"><FiPlus className="h-4 w-4" />New Sale</Link>
            <Link to="/estimatecreate" className="btn border border-white/15 bg-white/10 text-white hover:bg-white/20"><FiFileText className="h-4 w-4" />New Estimate</Link>
          </div>
        </div>
      </section>

      {/* counts */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statsItems.map((item) => (
          <StatCard key={item.title} {...item} />
        ))}
      </div>

      {/* rates */}
      <section>
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <h2 className="section-title !mb-0">Current Metal Rates</h2>
          {anyStale && (
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">Some rates are not updated today</span>
          )}
          <Link to="/rates" className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-900">
            <FiRefreshCw className="h-3.5 w-3.5" />Update rates
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {ratesLoading ? (
            Array.from({ length: 4 }).map((_, i) => <RateCard key={i} isLoading />)
          ) : currentRates.length > 0 ? (
            currentRates.map((rate) => (
              <RateCard
                key={rate.rate_id}
                category={rate.Category?.category_name || rate.category_name}
                rate={rate.rate_per_gram}
                trend={rate.percentChange}
                prevRate={rate.prevRate}
                rateDate={rate.rate_date}
              />
            ))
          ) : (
            <div className="col-span-full flex flex-wrap items-center gap-4 rounded-2xl border border-dashed border-zinc-300 bg-white p-6">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold-lightest text-gold"><GiGoldBar className="h-5 w-5" /></span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-zinc-900">No rates yet</p>
                <p className="text-xs text-zinc-500">Add today&apos;s gold and silver rates to start billing.</p>
              </div>
              <Link to="/rates" className="btn btn-primary"><FiPlus className="h-4 w-4" />Add rates</Link>
            </div>
          )}
        </div>
      </section>

      {/* quick actions */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-soft">
        <h2 className="section-title">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {QUICK.map((q) => (
            <Link
              key={q.href}
              to={q.href}
              className={`group flex flex-col gap-3 rounded-xl border p-4 transition hover:-translate-y-0.5 hover:shadow-md ${
                q.accent ? 'border-zinc-900 bg-zinc-900 text-white hover:bg-black' : 'border-zinc-200 bg-white hover:border-zinc-300'}`}
            >
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${q.accent ? 'bg-white/10 text-white ring-1 ring-white/15' : 'bg-zinc-100 text-zinc-700 group-hover:bg-zinc-900 group-hover:text-white'} transition`}>
                <q.icon className="h-5 w-5" />
              </span>
              <span>
                <span className={`block text-sm font-semibold ${q.accent ? 'text-white' : 'text-zinc-900'}`}>{q.label}</span>
                <span className={`block text-xs ${q.accent ? 'text-white/60' : 'text-zinc-500'}`}>{q.hint}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </_motion.div>
  );
};

export default Dashboard;
