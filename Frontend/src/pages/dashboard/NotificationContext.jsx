// context/NotificationContext.js
import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { useGetInventoriessetQuery } from '../../store/api/inventorySettingsApi';
import { useGetInventoriesQuery } from '../../store/api/inventoryApi';
import { useGetProductsQuery } from '../../store/api/productApi';
 
const NotificationContext = createContext();
 
export const NotificationProvider = ({ children }) => {
  const { data: inventorySettings } = useGetInventoriessetQuery();
  const { data: inventoryData } = useGetInventoriesQuery();
  const { data: productsData } = useGetProductsQuery();
  const [lowStockProducts, setLowStockProducts] = useState([]);
 
  // Calculate total available quantity for each product (same approach as Products.jsx)
  const productInventory = useMemo(() => {
    if (!inventoryData?.results) return {};
   
    // Group inventory entries by product_id and sum available_quantity
    const inventory = {};
    inventoryData.results.forEach(item => {
      const productId = item.product_id;
      if (!inventory[productId]) {
        inventory[productId] = 0;
      }
      inventory[productId] += Number(item.available_quantity || 0);
    });
   
    return inventory;
  }, [inventoryData]);
 
  // Create a map of product details for easy lookup
  const productsMap = useMemo(() => {
    if (!productsData?.results) return {};
   
    const map = {};
    productsData.results.forEach(product => {
      map[product.product_id] = product;
    });
   
    return map;
  }, [productsData]);
 
  useEffect(() => {
    console.log('Notification context - Inventory settings:', inventorySettings);
    console.log('Notification context - Product inventory:', productInventory);
    console.log('Notification context - Products map:', productsMap);
   
    // Only proceed if we have the required data and notifications are enabled
    if (inventorySettings?.is_notify && Object.keys(productInventory).length > 0 && Object.keys(productsMap).length > 0) {
      // Find products with low inventory
      const productsWithLowStock = Object.entries(productInventory)
        .filter(([productId, quantity]) => quantity <= 3) // Include all quantities <= 3, including 0
        .map(([productId, quantity]) => {
          const product = productsMap[productId];
          return {
            product_id: productId,
            name: product ? product.product_name : 'Unknown Product',
            code: product ? product.product_code : '',
            available_quantity: quantity
          };
        });
     
      console.log('Products with low stock:', productsWithLowStock);
      setLowStockProducts(productsWithLowStock);
    } else {
      setLowStockProducts([]);
    }
  }, [inventorySettings, productInventory, productsMap]);
 
  return (
    <NotificationContext.Provider value={{ lowStockProducts }}>
      {children}
    </NotificationContext.Provider>
  );
};
 
export const useNotifications = () => useContext(NotificationContext);