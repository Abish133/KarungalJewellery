
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  sales: [],
  estimates: [],
  loading: false,
  error: null,
  currentSale: null,
  filters: {
    customerName: '',
    store: 'All Stores',
    paymentMode: 'All',
    creditStatus: 'All'
  }
};

const salesSlice = createSlice({
  name: 'sales',
  initialState,
  reducers: {
    setSales: (state, action) => {
      state.sales = action.payload;
    },
    setEstimates: (state, action) => {
      state.estimates = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    setCurrentSale: (state, action) => {
      state.currentSale = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCurrentSale: (state) => {
      state.currentSale = null;
    },
    addSale: (state, action) => {
      state.sales.push(action.payload);
    },
    updateSale: (state, action) => {
      const index = state.sales.findIndex(sale => sale.id === action.payload.id);
      if (index !== -1) {
        state.sales[index] = action.payload;
      }
    },
    deleteSale: (state, action) => {
      state.sales = state.sales.filter(sale => sale.id !== action.payload);
    },
    addEstimate: (state, action) => {
      state.estimates.push(action.payload);
    },
    updateEstimate: (state, action) => {
      const index = state.estimates.findIndex(estimate => estimate.id === action.payload.id);
      if (index !== -1) {
        state.estimates[index] = action.payload;
      }
    },
    deleteEstimate: (state, action) => {
      state.estimates = state.estimates.filter(estimate => estimate.id !== action.payload);
    },
    convertEstimateToSale: (state, action) => {
      // Remove from estimates
      state.estimates = state.estimates.filter(estimate => estimate.id !== action.payload.id);
      // Add to sales
      state.sales.push(action.payload);
    }
  }
});

export const { 
  setSales, 
  setEstimates, 
  setLoading, 
  setError, 
  setCurrentSale, 
  setFilters,
  clearCurrentSale,
  addSale,
  updateSale,
  deleteSale,
  addEstimate,
  updateEstimate,
  deleteEstimate,
  convertEstimateToSale
} = salesSlice.actions;

// Selectors
export const selectSales = state => state.sales.sales;
export const selectEstimates = state => state.sales.estimates;
export const selectLoading = state => state.sales.loading;
export const selectError = state => state.sales.error;
export const selectCurrentSale = state => state.sales.currentSale;
export const selectFilters = state => state.sales.filters;

export default salesSlice.reducer; 