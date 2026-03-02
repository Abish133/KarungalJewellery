import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiTag, FiLayers, FiUsers, FiUserCheck, FiTrendingUp, FiTrendingDown, FiBarChart, FiPieChart } from 'react-icons/fi';
import { BiRupee } from 'react-icons/bi';
import { GiGoldBar, GiGoldNuggets, GiJewelCrown, GiDiamonds } from 'react-icons/gi';
import { useGetRatesQuery, useGetCategoriesQuery, useGetSubcategoriesQuery, useGetEmployeesQuery, useGetRolesQuery, useGetLatestRatesQuery } from '../../store/api/mockApi';

// Luxury frame component
const LuxuryFrame = ({ children, className = "" }) => (
  <div className={`relative ${className}`}>
    <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-gold"></div>
    <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-gold"></div>
    <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-gold"></div>
    <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-gold"></div>
    {children}
  </div>
);

// Stat Card Component
const StatCard = ({ title, value, icon, color, isLoading }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className="card-luxury hover:shadow-gold transition-all duration-300 group relative overflow-hidden"
    >
      {/* Highlight glow on hover */}
      <div className="absolute inset-0 bg-gold/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg"></div>
      
      {/* Corner accents */}
      <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-gold/30 rounded-tl-sm"></div>
      <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-gold/30 rounded-tr-sm"></div>
      <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-gold/30 rounded-bl-sm"></div>
      <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-gold/30 rounded-br-sm"></div>
      
      <div className="flex items-center relative z-10">
        <div className={`w-16 h-16 rounded-lg ${color} flex items-center justify-center mr-4 shadow-md group-hover:scale-105 transition-transform relative overflow-hidden`}>
          {/* Animated background highlight */}
          <motion.div
            className="absolute inset-0 bg-white/20 -translate-x-full"
            animate={{ x: ["100%", "-100%"] }}
            transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 6 }}
            style={{ rotate: "35deg", width: "150%" }}
          />
          {icon}
        </div>
        <div>
          <h3 className="text-sm font-medium text-luxury-charcoal uppercase tracking-wider">{title}</h3>
          {isLoading ? (
            <div className="h-6 w-16 bg-gold-lightest rounded animate-pulse mt-1"></div>
          ) : (
            <p className="text-2xl font-semibold text-luxury-charcoal font-display flex items-center">
              {value}
              {/* <span className="ml-2 text-xs py-1 px-2 bg-gold-lightest rounded-full text-gold-dark font-medium">+22%</span> */}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// Rate Card Component
const RateCard = ({ category, rate, isLoading, trend = 0, rateDate }) => {
  // Helper to check if date is today
  const isToday = (date) => {
    if (!date) return false;
    const today = new Date();
    const d = new Date(date);
    return d.getDate() === today.getDate() &&
           d.getMonth() === today.getMonth() &&
           d.getFullYear() === today.getFullYear();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className="card-luxury bg-gradient-to-br from-luxury-midnight to-gray-900 text-white overflow-hidden relative group hover:shadow-gold transition-all duration-300"
    >
      {/* Decorative diamond shape in background */}
      <div className="absolute -right-4 -bottom-4 opacity-10 text-gold group-hover:opacity-20 transition-opacity">
        <GiJewelCrown className="h-24 w-24" />
      </div>
      
      {/* Luxury corner accents */}
      <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-gold/30"></div>
      <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-gold/30"></div>
      <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-gold/30"></div>
      <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-gold/30"></div>
      
      {isLoading ? (
        <div className="flex flex-col space-y-2">
          <div className="h-5 w-24 bg-gray-700 rounded animate-pulse"></div>
          <div className="h-8 w-36 bg-gray-700 rounded animate-pulse"></div>
          <div className="h-4 w-16 bg-gray-700 rounded animate-pulse mt-2"></div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-300 uppercase tracking-wide">{category}</h3>
          </div>
          <div className="relative mb-4">
            <motion.p 
              className="text-3xl font-bold text-gold-light font-display flex items-baseline"
              animate={{ scale: [1, 1.02, 1] }}
              transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }}
            >
              ₹{rate}<span className="text-lg font-normal">/g</span>
            </motion.p>
            <div className="absolute -bottom-1 left-0 h-0.5 w-12 bg-gradient-luxury"></div>
          </div>
          <div className="flex items-center">
            <p className="text-xs text-gray-400">
              <span className={`inline-block w-2 h-2 ${rateDate && isToday(rateDate) ? 'bg-green-500' : 'bg-red-500'} rounded-full mr-1`}></span>
              {rateDate && isToday(rateDate)
                ? "Last updated today"
                : `Last updated${rateDate ? ' ' + new Date(rateDate).toLocaleDateString() : ''}`}
            </p>
          </div>
        </>
      )}
    </motion.div>
  );
};

// Chart Placeholder Component
const ChartPlaceholder = ({ title, icon, height = 'h-64' }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ 
        boxShadow: "0 12px 24px rgba(212, 175, 55, 0.25)",
        transition: { duration: 0.2 }
      }}
      className={`card-luxury ${height} hover:shadow-gold transition-all duration-300 relative overflow-hidden`}
    >
      {/* Luxury corner accents */}
      <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-gold/30"></div>
      <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-gold/30"></div>
      <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-gold/30"></div>
      <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-gold/30"></div>
      
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center">
          <span className="text-gold mr-3 bg-gold-lightest/70 p-2 rounded-md">
            {icon}
          </span> 
          <h2 className="text-lg font-medium text-luxury-charcoal font-heading">
            {title}
          </h2>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs py-1 px-3 bg-gold-lightest rounded-full text-gold-dark cursor-pointer hover:bg-gold-lighter transition-colors">Week</span>
          <span className="text-xs py-1 px-3 bg-gold rounded-full text-white cursor-pointer">Month</span>
          <span className="text-xs py-1 px-3 bg-gold-lightest rounded-full text-gold-dark cursor-pointer hover:bg-gold-lighter transition-colors">Year</span>
        </div>
      </div>
      <div className="flex items-center justify-center h-full bg-gold-lightest/30 rounded-lg border border-dashed border-gold/30 relative overflow-hidden">
        <div className="text-center max-w-sm">
          <div className="text-gold-light/50 mb-3">
            {icon}
          </div>
          <p className="text-luxury-charcoal/70">Interactive chart visualization will appear here</p>
          <button className="mt-4 px-4 py-2 bg-gradient-luxury text-white rounded-md text-sm font-medium hover:shadow-gold transition-all">Generate Report</button>
        </div>
        {/* Decorative gold specks */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-gold"
            initial={{ 
              top: `${Math.random() * 100}%`, 
              left: `${Math.random() * 100}%`,
              width: `${Math.random() * 2 + 2}px`,
              height: `${Math.random() * 2 + 2}px`,
              opacity: Math.random() * 0.6,
            }}
            animate={{ 
              opacity: [Math.random() * 0.3, Math.random() * 0.7, Math.random() * 0.3],
            }}
            transition={{ 
              duration: 3 + Math.random() * 2, 
              repeat: Infinity,
              repeatType: "reverse",
            }}
          />
        ))}
      </div>
    </motion.div>
  );
};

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
  const currentRates = (latestRatesData?.data || []).map(latest => {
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
      icon: <FiTag className="h-6 w-6 text-white" />,
      color: 'bg-gradient-luxury',
      isLoading: isLoadingCategories,
      link: '/categories'
    },
    { 
      title: 'Category',
      value: getCount(subcategories),
      icon: <GiJewelCrown className="h-6 w-6 text-white" />,
      color: 'bg-gradient-luxury',
      isLoading: isLoadingSubcategories,
      link: '/subcategories'
    },
    { 
      title: 'Employees',
      value: getCount(employees),
      icon: <FiUsers className="h-6 w-6 text-white" />,
      color: 'bg-gradient-luxury',
      isLoading: isLoadingEmployees,
      link: '/employees'
    },
    { 
      title: 'Roles',
      value: getCount(roles),
      icon: <FiUserCheck className="h-6 w-6 text-white" />,
      color: 'bg-gradient-luxury',
      isLoading: isLoadingRoles,
      link: '/roles'
    },
  ];
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="relative pb-10"
    >
      {/* Decorative background elements */}
      <div className="absolute top-20 right-0 w-60 h-60 bg-gold/5 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 left-10 w-80 h-80 bg-gold/5 rounded-full blur-3xl -z-10" />
      
      {/* Dashboard header */}
      <div className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-3xl font-heading text-luxury-charcoal mb-2 flex items-center">
            <span className="text-gold mr-3">
              <GiDiamonds className="inline-block" />
            </span>
            Dashboard
          </h1>
          <div className="flex items-center">
            <div className="h-0.5 w-20 bg-gradient-luxury rounded-full"></div>
            <p className="text-sm text-gray-600 ml-3">
               Jewelry Management
            </p>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {statsItems.map((item, index) => (
          <Link key={index} to={item.link} className="block">
            <StatCard
              title={item.title}
              value={item.value}
              icon={item.icon}
              color={item.color}
              isLoading={item.isLoading}
            />
          </Link>
        ))}
      </div>

      {/* Current Rates */}
      <div className="mb-2">
        <div className="flex items-center">
          <h2 className="text-xl font-heading text-luxury-charcoal">Current Metal Rates</h2>
          <div className="h-px flex-grow bg-gold/20 ml-4"></div>
          <span className="text-xs py-1 px-3 bg-gold-lightest rounded-full text-gold-dark ml-4">Live Prices</span>
        </div>
        <div className="flex items-center mt-2 space-x-4">
          <span className="text-xs text-gray-600">Showing latest updated rates</span>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {isLoadingLatestRates || isLoadingAllRates ? (
          Array(4).fill(0).map((_, index) => (
            <RateCard key={index} isLoading={true} />
          ))
        ) : currentRates && currentRates.length > 0 ? (
          currentRates.map((rate) => (
            <RateCard
              key={rate.rate_id}
              category={rate.Category?.category_name || rate.category_name}
              rate={rate.rate_per_gram}
              trend={rate.percentChange}
              rateDate={rate.rate_date}
              isLoading={false}
            />
          ))
        ) : (
          <div className="col-span-full card-luxury bg-gold-lightest border-l-4 border-gold">
            <div className="flex items-center">
              <div className="ml-3">
                <p className="text-sm font-medium text-luxury-charcoal">
                  No rate data available. 
                  <Link to="/rates" className="ml-1 font-semibold text-gold hover:text-gold-dark transition-colors">
                    Add rates
                  </Link>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 mb-10">
        {/* Removed Rate Trends/Charts section as requested */}
      </div>

      {/* Recent Transactions Placeholder */}
      <div className="mb-6">
        <ChartPlaceholder 
          title="Recent Transactions" 
          icon={<BiRupee className="h-6 w-6" />}
          height="h-96" 
        />
      </div>
    </motion.div>
  );
};

export default Dashboard; 