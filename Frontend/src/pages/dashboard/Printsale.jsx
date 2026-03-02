import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
// import InvoiceTemplate from '../../components/Invoice';
// import EstimateTemplate from '../../components/Estimate';

import InvoiceTemplate from '../dashboard/Invoice';
// import EstimateTemplate from '../dashboard/Estimate';


const PrintSale = () => {
  const { id, type } = useParams(); // type can be 'invoice' or 'estimate'
  const navigate = useNavigate();
  const location = useLocation();
  const [documentType, setDocumentType] = useState(type || 'invoice');
  const [saleData, setSaleData] = useState(null);
  
  // Check if we're in preview mode
  const isPreview = new URLSearchParams(location.search).get('preview') === 'true';
  
  useEffect(() => {
    // If in preview mode, load from localStorage
    if (isPreview) {
      const previewData = JSON.parse(localStorage.getItem('previewSaleData') || '{}');
      setSaleData(previewData);
    } else {
      // In a real app, you would fetch the sale/estimate data based on the ID
      // For now we'll use mock data for demonstration
      setSaleData({
        invoiceNumber: `INV-${id || '001'}`,
        estimateNumber: `EST-${id || '001'}`,
        date: new Date().toLocaleDateString(),
        validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        customer: {
          name: 'Rajesh Kumar',
          address: '123 Main St, Bangalore, India',
          phone: '+91 9876543210'
        },
        items: [
          { 
            id: 1, 
            name: '22K Gold Bangles', 
            quantity: 1, 
            weight: '18.5', 
            purity: '22K (91.6%)', 
            price: 92500 
          },
          { 
            id: 2, 
            name: 'Diamond Pendant', 
            quantity: 1, 
            weight: '3.2', 
            purity: 'VVS1', 
            price: 45000 
          }
        ],
        payment: {
          subtotal: 137500,
          discount: 2500,
          exchangeValue: 35000,
          total: 100000,
          mode: 'Card'
        },
        store: {
          name: 'Jewelry Palace',
          address: '456 Jewelry Lane, MG Road, Bangalore, India',
          phone: '+91 1234567890',
          gst: 'GSTIN12345678901'
        }
      });
    }
  }, [id, isPreview]);

  const handleToggleDocument = () => {
    setDocumentType(documentType === 'invoice' ? 'estimate' : 'invoice');
  };

  const handleBack = () => {
    // Clear preview data when navigating away
    if (isPreview) {
      localStorage.removeItem('previewSaleData');
    }
    navigate(-1);
  };

  // Show loading while data is being fetched
  if (!saleData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        <p className="ml-3 text-gray-600">Loading document...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={handleBack}
          className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded"
        >
          Back
        </button>
        
        <button 
          onClick={handleToggleDocument}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
        >
          Switch to {documentType === 'invoice' ? 'Estimate' : 'Invoice'}
        </button>
      </div>

      {documentType === 'invoice' ? (
        <InvoiceTemplate invoiceData={saleData} />
      ) : (
        <EstimateTemplate estimateData={saleData} />
      )}
    </div>
  );
};

export default PrintSale; 