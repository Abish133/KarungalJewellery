// import React, { useEffect, useState, useRef } from 'react';
// import { useParams, useLocation, useNavigate } from 'react-router-dom';
// import { FiPrinter, FiArrowLeft, FiDownload } from 'react-icons/fi';
// import toast from 'react-hot-toast';
// import { useGetEstimateByIdQuery } from '../../store/api/estimateApi';
// import html2pdf from 'html2pdf.js';

// const EstimateCreateInvoice = () => {
//   // Extract estimateId from both useParams and URL directly for debugging
//   const params = useParams();
//   const { estimateId } = params;
//   const location = useLocation();
//   const navigate = useNavigate();
//   const [invoiceData, setInvoiceData] = useState(null);
//   const [isDownloading, setIsDownloading] = useState(false);
//   const isPreview = new URLSearchParams(location.search).get('preview') === 'true';
//   const isFromList = new URLSearchParams(location.search).get('fromList') === 'true';
//   const includeProducts = new URLSearchParams(location.search).get('include_products') === 'true';
//   const includeAll = new URLSearchParams(location.search).get('include_all') === 'true';
//   const componentRef = useRef();
//   const previousEstimateIdRef = useRef(null);
  
//   // Extract estimate ID from path manually as backup
//   const pathSegments = location.pathname.split('/');
//   const estimateIdFromPath = pathSegments[pathSegments.length - 1];
  
//   // Use the most reliable estimate ID source
//   const effectiveEstimateId = estimateId || estimateIdFromPath;
  
//   // Debug route information
//   useEffect(() => {
//     console.log('Route Debug:', {
//       params,
//       pathname: location.pathname,
//       estimateIdFromParams: estimateId,
//       estimateIdFromPath,
//       effectiveEstimateId,
//       isFromList,
//       includeProducts,
//       includeAll,
//       search: location.search
//     });
//   }, [params, location, estimateId, estimateIdFromPath, effectiveEstimateId, isFromList, includeProducts, includeAll]);
 
//   // Query for getting estimate details when viewing from list
//   const { data: estimateData, isLoading: isLoadingEstimate, refetch } = useGetEstimateByIdQuery(effectiveEstimateId, {
//     skip: !effectiveEstimateId || isPreview,
//     refetchOnMountOrArgChange: true,
//     forceRefetch: true
//   });

//   // Debug the estimate ID changes
//   useEffect(() => {
//     console.log(`Current estimateId: ${effectiveEstimateId}, Previous ref: ${previousEstimateIdRef.current}`);
//   }, [effectiveEstimateId]);

//   // Clear invoice data when estimateId changes
//   useEffect(() => {
//     if (previousEstimateIdRef.current !== effectiveEstimateId) {
//       console.log(`Estimate ID changed from ${previousEstimateIdRef.current} to ${effectiveEstimateId}, clearing invoice data`);
//       setInvoiceData(null);
//       previousEstimateIdRef.current = effectiveEstimateId;
      
//       // Force refetch when estimateId changes
//       if (effectiveEstimateId) {
//         console.log(`Forcing refetch for estimate ID: ${effectiveEstimateId}`);
//         refetch();
//       }
//     }
//   }, [effectiveEstimateId, refetch]);
 
//   useEffect(() => {
//     const loadInvoiceData = async () => {
//       try {
//         if (isFromList && estimateData) {
//           console.log('Estimate Data from API:', estimateData);
//           console.log('Estimate Number from API:', estimateData.estimate_number);
//           console.log('Estimate ID from API:', estimateData.estimate_id);
          
//           // Log EstimateItems for debugging
//           console.log('Estimate Items:', estimateData.EstimateItems);
          
//           // Format date correctly
//           const estimateDate = new Date(estimateData.estimate_date);
//           const formattedDate = estimateDate.toLocaleDateString('en-US', {
//             month: 'long',
//             day: 'numeric',
//             year: 'numeric'
//           });

//           // Get store data with proper fallbacks
//           let storeData = {
//             name: 'Jewelry Palace',
//             address: '456 Jewelry Lane, Gold City, India',
//             phone: '+91 1234567890',
//             gst: 'GSTIN12345678901'
//           };

//           // Check if Store exists in response
//           if (estimateData.Store) {
//             storeData = {
//               name: estimateData.Store.store_name || storeData.name,
//               address: estimateData.Store.address || storeData.address,
//               phone: estimateData.Store.phone || storeData.phone,
//               gst: estimateData.Store.gst_number || estimateData.Store.gst || storeData.gst
//             };
//             console.log('Using Store data from relationship:', storeData);
//           } 
//           // Try to get store from standalone fields if exist
//           else if (estimateData.store_name) {
//             storeData = {
//               name: estimateData.store_name || storeData.name,
//               address: estimateData.store_address || storeData.address,
//               phone: estimateData.store_phone || storeData.phone,
//               gst: estimateData.store_gst || storeData.gst
//             };
//             console.log('Using standalone store fields:', storeData);
//           } else {
//             console.warn('No store data found in API response, using defaults');
//           }
          
//           // Transform estimate data into invoice format
//           const transformedData = {
//             invoice_id: estimateData.estimate_number || `EST-${String(estimateData.estimate_id).padStart(4, '0')}`,
//             estimate_id: estimateData.estimate_id,
//             date: formattedDate,
//             customer: {
//               name: estimateData.Customer?.name || estimateData.customer_name || 'Unknown Customer',
//               mobile: estimateData.Customer?.phone || estimateData.customer_mobile || 'N/A',
//               address: estimateData.Customer?.address || estimateData.customer_address || 'Address not provided',
//             },
//             items: (estimateData.EstimateItems || []).map(item => {
//               console.log('Processing estimate item:', {
//                 item_id: item.estimate_item_id,
//                 product_id: item.product_id,
//                 product: item.Product,
//                 product_name: item.Product?.product_name,
//                 total_price: item.total_price || item.item_price
//               });
              
//               // Enhanced product name handling with multiple fallbacks
//               let productName = 'Unknown Product';
//               if (item.Product && item.Product.product_name) {
//                 productName = item.Product.product_name;
//               } else if (item.Product && item.Product.name) {
//                 productName = item.Product.name;
//               } else if (item.product_name) {
//                 productName = item.product_name;
//               } else if (item.product_id) {
//                 productName = 'Product #' + item.product_id;
//               }
              
//               // Enhanced product code handling with fallbacks
//               let productCode = 'N/A';
//               if (item.Product && item.Product.product_code) {
//                 productCode = item.Product.product_code;
//               } else if (item.product_code) {
//                 productCode = item.product_code;
//               }
              
//               // Ensure numeric values are properly handled
//               const totalPrice = parseFloat(item.total_price || item.item_price || 0);
//               const unitPrice = parseFloat(item.unit_price || item.item_price || 0);
              
//               return {
//                 id: item.estimate_item_id,
//                 name: productName,
//                 quantity: parseInt(item.quantity || 1),
//                 weight: parseFloat(item.weight || 0),
//                 purity: (item.purity_percentage || 0) + '%',
//                 price: totalPrice,
//                 hsn_code: item.hsn_code || 'N/A',
//                 product_code: productCode,
//                 rate_per_gram: parseFloat(item.rate_per_gram || 0),
//                 making_charges: parseFloat(item.making_charges || 0),
//                 stone_charges: parseFloat(item.stone_charges || 0),
//                 wastage_percentage: parseFloat(item.wastage_percentage || 0),
//                 wastage_amount: parseFloat(item.wastage_amount || 0),
//                 gst_percentage: parseFloat(item.gst_percentage || 0),
//                 gst_amount: parseFloat(item.gst_amount || 0),
//                 unit_price: unitPrice,
//                 total_price: totalPrice,
//               };
//             }),
//             payment: {
//               subtotal: parseFloat(estimateData.total_amount || 0),
//               discount: parseFloat(estimateData.discount_amount || 0),
//               exchangeValue: parseFloat(estimateData.exchange_value || 0),
//               total: parseFloat(estimateData.final_amount || 0),
//               mode: estimateData.payment_mode || 'Cash',
//               is_credit: !!estimateData.is_credit,
//               initial_payment: parseFloat(estimateData.initial_payment || 0),
//               balance_due: estimateData.is_credit ? 
//                 parseFloat(estimateData.final_amount || 0) - parseFloat(estimateData.initial_payment || 0) : 0,
//             },
//             store: storeData,
//             exchange_products: (estimateData.ExchangeProducts || []).map(item => ({
//               name: item.exchange_product_name || 'Exchange Item',
//               category: item.Category?.name || item.category_name || 'N/A',
//               subcategory: item.Subcategory?.name || item.subcategory_name || 'N/A',
//               weight: parseFloat(item.weight || 0),
//               value: parseFloat(item.value || 0),
//             })),
//           };
          
//           console.log('Transformed invoice data:', transformedData);
//           setInvoiceData(transformedData);
          
//           if (!transformedData.items || transformedData.items.length === 0) {
//             console.warn('No items found in estimate data:', estimateData);
//             toast.error('No items found in this estimate');
//           }
//         } else if (!isFromList && location.state?.invoiceData) {
//           // Use data passed through navigation state
//           setInvoiceData(location.state.invoiceData);
//         } else {
//           toast.error('Estimate data not found');
//           navigate('/estimateslist');
//         }
//       } catch (error) {
//         console.error('Error loading estimate data:', error);
//         toast.error('Failed to load estimate data');
//         navigate('/estimateslist');
//       }
//     };

//     if (estimateData || (!isFromList && location.state?.invoiceData)) {
//       loadInvoiceData();
//     }
//   }, [navigate, effectiveEstimateId, isPreview, isFromList, estimateData, location.state]);
 
//   const handlePrint = () => {
//     const printWindow = window.open('', '_blank');
    
//     // Clone the invoice content for the new window
//     const invoiceContent = componentRef.current.cloneNode(true);
    
//     // Remove any print:hidden elements from the cloned content
//     const hiddenElements = invoiceContent.querySelectorAll('.print\\:hidden');
//     hiddenElements.forEach(el => el.remove());
    
//     printWindow.document.write(`
//       <html>
//         <head>
//           <title>Estimate #${invoiceData?.invoice_id || effectiveEstimateId}</title>
//           <style>
//             body {
//               font-family: Arial, sans-serif;
//               padding: 20px;
//               margin: 0;
//               background: white;
//             }
//             .invoice-content {
//               max-width: 210mm;
//               margin: 0 auto;
//               padding: 10mm;
//             }
//             table {
//               width: 100%;
//               border-collapse: collapse;
//             }
//             th, td {
//               padding: 4px 8px;
//               border: 1px solid #000;
//               font-size: 12px;
//             }
//             th {
//               background-color: #f4f4f4;
//               font-weight: bold;
//               text-align: left;
//             }
//             @page {
//               size: A4 landscape;
//               margin: 10mm;
//             }
//           </style>
//         </head>
//         <body>
//           <div class="invoice-content">
//             ${invoiceContent.innerHTML}
//           </div>
//         </body>
//       </html>
//     `);
    
//     printWindow.document.close();
//     printWindow.focus();
    
//     // Small delay to ensure styles are applied before printing
//     setTimeout(() => {
//       printWindow.print();
//     }, 500);
//   };
 
//   const handleBack = () => {
//     navigate('/estimateslist');
//   };
 
//   const handleDownloadPDF = () => {
//     setIsDownloading(true);
//     const element = componentRef.current;
//     const opt = {
//       margin: [10, 10, 10, 10],
//       filename: `Estimate-${invoiceData?.invoice_id || effectiveEstimateId}.pdf`,
//       image: { type: 'jpeg', quality: 0.98 },
//       html2canvas: {
//         scale: 2,
//         useCORS: true,
//         letterRendering: true,
//         scrollY: 0
//       },
//       jsPDF: {
//         unit: 'mm',
//         format: 'a4',
//         orientation: 'landscape'
//       }
//     };
 
//     // Hide the download button before generating PDF
//     const downloadButton = document.querySelector('.download-button');
//     if (downloadButton) {
//       downloadButton.style.display = 'none';
//     }
 
//     html2pdf().set(opt).from(element).save().then(() => {
//       if (downloadButton) {
//         downloadButton.style.display = 'flex';
//       }
//       toast.success('PDF downloaded successfully!');
     
//       // Wait for 3 seconds before redirecting
//       setTimeout(() => {
//         setIsDownloading(false);
//         navigate('/estimateslist');
//       }, 3000);
//     }).catch(error => {
//       console.error('PDF generation failed:', error);
//       toast.error('Failed to download PDF');
//       if (downloadButton) {
//         downloadButton.style.display = 'flex';
//       }
//       setIsDownloading(false);
//     });
//   };
 
//   if (isLoadingEstimate || !invoiceData) {
//     return <div className="container mx-auto px-4 py-6">Loading estimate data...</div>;
//   }
 
//   const totalCGST = invoiceData.items.reduce((sum, item) => {
//     const gstAmount = parseFloat(item.gst_amount) || 0;
//     return sum + gstAmount / 2;
//   }, 0);
 
//   const totalSGST = totalCGST;
  
//   // Calculate items subtotal for verification
//   const itemsSubtotal = invoiceData.items.reduce((sum, item) => {
//     return sum + (parseFloat(item.total_price) || 0);
//   }, 0);
  
//   // Log discrepancies for debugging
//   if (Math.abs(itemsSubtotal - invoiceData.payment.subtotal) > 1) {
//     console.warn(`Subtotal discrepancy: Items sum to ${itemsSubtotal} but payment.subtotal is ${invoiceData.payment.subtotal}`);
//   }
 
//   return (
//     <div className="container mx-auto px-4 py-6">
//       {isDownloading && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-white p-6 rounded-lg shadow-lg text-center">
//             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
//             <p className="text-gray-700">Downloading PDF...</p>
//           </div>
//         </div>
//       )}
     
//       <div className="max-w-4xl mx-auto bg-white" ref={componentRef}>
//         <div className="p-6 border border-gray-200">
//           {isPreview && (
//             <div className="bg-yellow-100 text-yellow-800 p-4 rounded-md mb-6 print:hidden">
//               This is a preview estimate. The estimate was not saved successfully.
//             </div>
//           )}
 
//           {/* Header */}
//           <div className="mb-8 text-center">
//             <h1 className="text-3xl font-bold text-gray-800">{invoiceData.store.name}</h1>
//             <p className="text-sm text-gray-600">{invoiceData.store.address}</p>
//             <p className="text-sm text-gray-600">Phone: {invoiceData.store.phone}</p>
//             <p className="text-sm text-gray-600">Tamil Nadu GSTIN: {invoiceData.store.gst}</p>
//           </div>

//           {/* Estimate Info */}
//           <div className="flex justify-between mb-8">
//             <div>
//               <h2 className="text-xl font-semibold text-gray-800">Estimate</h2>
//               <p className="text-sm text-gray-600">
//                 Estimate Number: {estimateData?.invoice_id || estimateData?.estimate_number || (estimateData?.estimate_id ? `EST-${String(estimateData.estimate_id).padStart(4, '0')}` : 'N/A')}
//               </p>
//             </div>
//             <div className="text-right">
//               <p className="text-sm text-gray-600">Date: {invoiceData.date}</p>
//             </div>
//           </div>
 
//           {/* Customer Details */}
//           <div className="mb-8">
//             <h3 className="text-lg font-medium text-gray-700 mb-2">Bill To</h3>
//             <div className="border p-4 rounded-md">
//               <p className="text-sm text-gray-600">
//                 <span className="font-medium">Name:</span> {invoiceData.customer.name}
//               </p>
//               <p className="text-sm text-gray-600">
//                 <span className="font-medium">Mobile:</span> {invoiceData.customer.mobile}
//               </p>
//               <p className="text-sm text-gray-600">
//                 <span className="font-medium">Address:</span> {invoiceData.customer.address}
//               </p>
//             </div>
//           </div>
 
//           {/* Estimate Items Table */}
//           <div className="mb-8">
//             <h3 className="text-lg font-medium text-gray-700 mb-4">Estimate Items</h3>
//             <div className="overflow-x-auto">
//               <table className="min-w-full border-collapse table-fixed">
//                 <thead>
//                   <tr className="bg-gray-50">
//                     <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/6">Item</th>
//                     <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/8">Product Code</th>
//                     <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/12">Quantity</th>
//                     <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/12">Weight (g)</th>
//                     <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/12">Purity</th>
//                     <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/12">Rate/Gram</th>
//                     <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/12">Making Charges</th>
//                     <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/8">GST</th>
//                     <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/8">Total</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {Array.isArray(invoiceData.items) && invoiceData.items.length > 0 ? (
//                     invoiceData.items.map((item, index) => {
//                       const cgstPercentage = (Number(item.gst_percentage) || 0) / 2;
//                       const cgstAmount = (Number(item.gst_amount) || 0) / 2;
                      
//                       // Log each item being rendered to debug display issues
//                       console.log(`Rendering item ${index}:`, {
//                         name: item.name,
//                         product_code: item.product_code,
//                         total_price: item.total_price
//                       });
                      
//                       return (
//                         <tr key={item.id || index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
//                           <td className="border px-2 py-2 text-sm text-gray-600 truncate">
//                             {item.name || 'Unknown Product'}
//                           </td>
//                           <td className="border px-2 py-2 text-sm text-gray-600">
//                             {item.product_code || 'N/A'}
//                           </td>
//                           <td className="border px-2 py-2 text-sm text-gray-600">
//                             {item.quantity || 1}
//                           </td>
//                           <td className="border px-2 py-2 text-sm text-gray-600">
//                             {Number(item.weight || 0).toFixed(2)}
//                           </td>
//                           <td className="border px-2 py-2 text-sm text-gray-600">
//                             {item.purity || 'N/A'}
//                           </td>
//                           <td className="border px-2 py-2 text-sm text-gray-600">
//                             ₹{Number(item.rate_per_gram || 0).toFixed(2)}
//                           </td>
//                           <td className="border px-2 py-2 text-sm text-gray-600">
//                             ₹{Number(item.making_charges || 0).toFixed(2)}
//                           </td>
//                           <td className="border px-2 py-2 text-sm text-gray-600">
//                             CGST: {cgstPercentage.toFixed(2)}%<br />
//                             SGST: {cgstPercentage.toFixed(2)}%
//                           </td>
//                           <td className="border px-2 py-2 text-sm text-gray-600">
//                             ₹{Number(item.total_price || 0).toFixed(2)}
//                           </td>
//                         </tr>
//                       );
//                     })
//                   ) : (
//                     <tr>
//                       <td colSpan="9" className="border px-2 py-4 text-sm text-center text-gray-500">
//                         No items found in this estimate. Please check the estimate details.
//                       </td>
//                     </tr>
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>
 
//           {/* Exchange Products Table */}
//           {invoiceData.exchange_products && invoiceData.exchange_products.length > 0 && (
//             <div className="mb-8">
//               <h3 className="text-lg font-medium text-gray-700 mb-4">Exchange Products</h3>
//               <div className="overflow-x-auto">
//                 <table className="min-w-full border-collapse table-fixed">
//                   <thead>
//                     <tr className="bg-gray-50">
//                       <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/2">Item Name</th>
//                       <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/4">Weight (g)</th>
//                       <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/4">Value</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {invoiceData.exchange_products.map((item, index) => (
//                       <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
//                         <td className="border px-2 py-2 text-sm text-gray-600 truncate">{item.name}</td>
//                         <td className="border px-2 py-2 text-sm text-gray-600">{Number(item.weight || 0).toFixed(2)}</td>
//                         <td className="border px-2 py-2 text-sm text-gray-600">₹{Number(item.value || 0).toFixed(2)}</td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           )}
 
//           {/* Payment Summary */}
//           <div className="mb-8">
//             <h3 className="text-lg font-medium text-gray-700 mb-4">Payment Summary</h3>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <div className="flex justify-between py-2 border-b">
//                   <span className="text-sm font-medium text-gray-700">Subtotal:</span>
//                   <span className="text-sm text-gray-600">₹{Number(invoiceData.payment.subtotal || 0).toFixed(2)}</span>
//                 </div>
//                 <div className="flex justify-between py-2 border-b">
//                   <span className="text-sm font-medium text-gray-700">CGST :</span>
//                   <span className="text-sm text-gray-600">₹{totalCGST.toFixed(2)}</span>
//                 </div>
//                 <div className="flex justify-between py-2 border-b">
//                   <span className="text-sm font-medium text-gray-700">SGST :</span>
//                   <span className="text-sm text-gray-600">₹{totalSGST.toFixed(2)}</span>
//                 </div>
//                 <div className="flex justify-between py-2 border-b">
//                   <span className="text-sm font-medium text-gray-700">Discount:</span>
//                   <span className="text-sm text-gray-600">₹{Number(invoiceData.payment.discount || 0).toFixed(2)}</span>
//                 </div>
//                 <div className="flex justify-between py-2 border-b">
//                   <span className="text-sm font-medium text-gray-700">Exchange Value:</span>
//                   <span className="text-sm text-gray-600">₹{Number(invoiceData.payment.exchangeValue || 0).toFixed(2)}</span>
//                 </div>
//                 <div className="flex justify-between py-2 font-bold">
//                   <span className="text-sm text-gray-700">Total:</span>
//                   <span className="text-sm text-gray-600">₹{Number(invoiceData.payment.total || 0).toFixed(2)}</span>
//                 </div>
//               </div>
//               <div>
//                 <div className="flex justify-between py-2 border-b">
//                   <span className="text-sm font-medium text-gray-700">Payment Mode:</span>
//                   <span className="text-sm text-gray-600">{invoiceData.payment.mode}</span>
//                 </div>
//                 {invoiceData.payment.is_credit && (
//                   <>
//                     <div className="flex justify-between py-2 border-b">
//                       <span className="text-sm font-medium text-gray-700">Initial Payment:</span>
//                       <span className="text-sm text-gray-600">₹{Number(invoiceData.payment.initial_payment || 0).toFixed(2)}</span>
//                     </div>
//                     <div className="flex justify-between py-2 border-b">
//                       <span className="text-sm font-medium text-gray-700">Balance Due:</span>
//                       <span className="text-sm text-gray-600">₹{Number(invoiceData.payment.balance_due || 0).toFixed(2)}</span>
//                     </div>
//                   </>
//                 )}
//               </div>
//             </div>
//           </div>
 
//           {/* Action Buttons */}
//           <div className="flex justify-end mt-6 print:hidden">
//             <button
//               onClick={handlePrint}
//               className="flex items-center bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md transition-colors mr-4"
//             >
//               <FiPrinter className="mr-2" /> Print Estimate
//             </button>
//             <button
//               onClick={handleDownloadPDF}
//               className="download-button flex items-center bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md transition-colors"
//               disabled={isDownloading}
//             >
//               <FiDownload className="mr-2" /> {isDownloading ? 'Processing...' : 'Download PDF'}
//             </button>
//           </div>
 
//           {/* Footer */}
//           <div className="text-center text-sm text-gray-600 mt-8">
//             <p className="font-bold mb-2">Thank You for Your Interest!</p>
//             <p>Please contact us at {invoiceData.store.phone} for any queries.</p>
//           </div>
//         </div>
//       </div>
 
//       {/* Print-specific styles */}
//       <style>
//         {`
//         @media print {
//           .print\\:hidden {
//             display: none;
//           }
//           body {
//             background: white;
//             margin: 0;
//             padding: 0;
//           }
//           .container {
//             margin: 0;
//             padding: 10mm;
//             width: 100%;
//             max-width: 297mm;
//             min-height: 210mm;
//             box-sizing: border-box;
//           }
//           .border {
//             border: 1px solid #000 !important;
//           }
//           .shadow-sm {
//             box-shadow: none;
//           }
//           .rounded-md {
//             border-radius: 0;
//           }
//           @page {
//             size: A4 landscape;
//             margin: 10mm;
//           }
//           table {
//             width: 100% !important;
//             table-layout: fixed !important;
//           }
//           th, td {
//             padding: 4px !important;
//             font-size: 10pt !important;
//           }
//         }
//         `}
//       </style>
//     </div>
//   );
// };
 
// export default EstimateCreateInvoice; 





import React, { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiPrinter, FiArrowLeft, FiDownload } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useGetEstimateByIdQuery } from '../../store/api/estimateApi';
import html2pdf from 'html2pdf.js';

const EstimateCreateInvoice = () => {
  const { state, search } = useLocation();
  const navigate = useNavigate();
  const [invoiceData, setInvoiceData] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const componentRef = useRef();
  const previousEstimateIdRef = useRef(null);

  // Parse query parameters
  const queryParams = new URLSearchParams(search);
  const isPreview = queryParams.get('preview') === 'true';
  const isFromList = queryParams.get('fromList') === 'true';
  const includeProducts = queryParams.get('include_products') === 'true';
  const includeAll = queryParams.get('include_all') === 'true';

  // Use estimateId from state when coming from list
  const effectiveEstimateId = isFromList ? state?.estimateId : null;

  // Debug route information
  useEffect(() => {
    console.log('Route Debug:', {
      state,
      pathname: location.pathname,
      search,
      effectiveEstimateId,
      isFromList,
      isPreview,
      includeProducts,
      includeAll,
      invoiceData: state?.invoiceData,
    });
  }, [state, location.pathname, search, effectiveEstimateId, isFromList, isPreview, includeProducts, includeAll]);

  // Query for getting estimate details when viewing from list
  const { data: estimateData, isLoading: isLoadingEstimate, refetch } = useGetEstimateByIdQuery(
    effectiveEstimateId,
    {
      skip: !isFromList || !effectiveEstimateId || isPreview,
      refetchOnMountOrArgChange: true,
      forceRefetch: true,
    }
  );

  // Debug the estimate ID changes
  useEffect(() => {
    console.log(`Current estimateId: ${effectiveEstimateId}, Previous ref: ${previousEstimateIdRef.current}`);
    if (previousEstimateIdRef.current !== effectiveEstimateId) {
      console.log(
        `Estimate ID changed from ${previousEstimateIdRef.current} to ${effectiveEstimateId}, clearing invoice data`
      );
      setInvoiceData(null);
      previousEstimateIdRef.current = effectiveEstimateId;
      if (effectiveEstimateId) {
        console.log(`Forcing refetch for estimate ID: ${effectiveEstimateId}`);
        refetch();
      }
    }
  }, [effectiveEstimateId, refetch]);

  useEffect(() => {
    const loadInvoiceData = async () => {
      try {
        if (isFromList && estimateData) {
          console.log('Estimate Data from API:', estimateData);
          console.log('Estimate Number from API:', estimateData.estimate_number);
          console.log('Estimate ID from API:', estimateData.estimate_id);
          console.log('Estimate Items:', estimateData.EstimateItems);

          // Format date correctly
          const estimateDate = new Date(estimateData.estimate_date);
          const formattedDate = estimateDate.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          });

          // Get store data with proper fallbacks
          let storeData = {
            name: 'Jewelry Palace',
            address: '456 Jewelry Lane, Gold City, India',
            phone: '+91 1234567890',
            gst: 'GSTIN12345678901',
          };

          if (estimateData.Store) {
            storeData = {
              name: estimateData.Store.store_name || storeData.name,
              address: estimateData.Store.address || storeData.address,
              phone: estimateData.Store.phone || storeData.phone,
              gst: estimateData.Store.gst_number || estimateData.Store.gst || storeData.gst,
            };
            console.log('Using Store data from relationship:', storeData);
          } else if (estimateData.store_name) {
            storeData = {
              name: estimateData.store_name || storeData.name,
              address: estimateData.store_address || storeData.address,
              phone: estimateData.store_phone || storeData.phone,
              gst: estimateData.store_gst || storeData.gst,
            };
            console.log('Using standalone store fields:', storeData);
          } else {
            console.warn('No store data found in API response, using defaults');
          }

          // Transform estimate data into invoice format
          const transformedData = {
            invoice_id: estimateData.estimate_number || `EST-${String(estimateData.estimate_id).padStart(4, '0')}`,
            estimate_id: estimateData.estimate_id,
            date: formattedDate,
            customer: {
              name: estimateData.Customer?.name || estimateData.customer_name || 'Unknown Customer',
              mobile: estimateData.Customer?.phone || estimateData.customer_mobile || 'N/A',
              address: estimateData.Customer?.address || estimateData.customer_address || 'Address not provided',
            },
            items: (estimateData.EstimateItems || []).map((item) => {
              console.log('Processing estimate item:', {
                item_id: item.estimate_item_id,
                product_id: item.product_id,
                product: item.Product,
                product_name: item.Product?.product_name,
                total_price: item.total_price || item.item_price,
              });

              let productName = 'Unknown Product';
              if (item.Product && item.Product.product_name) {
                productName = item.Product.product_name;
              } else if (item.Product && item.Product.name) {
                productName = item.Product.name;
              } else if (item.product_name) {
                productName = item.product_name;
              } else if (item.product_id) {
                productName = 'Product #' + item.product_id;
              }

              let productCode = 'N/A';
              if (item.Product && item.Product.product_code) {
                productCode = item.Product.product_code;
              } else if (item.product_code) {
                productCode = item.product_code;
              }

              const totalPrice = parseFloat(item.total_price || item.item_price || 0);
              const unitPrice = parseFloat(item.unit_price || item.item_price || 0);

              return {
                id: item.estimate_item_id,
                name: productName,
                quantity: parseInt(item.quantity || 1),
                weight: parseFloat(item.weight || 0),
                purity: (item.purity_percentage || 0) + '%',
                price: totalPrice,
                hsn_code: item.hsn_code || 'N/A',
                product_code: productCode,
                rate_per_gram: parseFloat(item.rate_per_gram || 0),
                making_charges: parseFloat(item.making_charges || 0),
                stone_charges: parseFloat(item.stone_charges || 0),
                wastage_percentage: parseFloat(item.wastage_percentage || 0),
                wastage_amount: parseFloat(item.wastage_amount || 0),
                gst_percentage: parseFloat(item.gst_percentage || 0),
                gst_amount: parseFloat(item.gst_amount || 0),
                unit_price: unitPrice,
                total_price: totalPrice,
              };
            }),
            payment: {
              subtotal: parseFloat(estimateData.total_amount || 0),
              discount: parseFloat(estimateData.discount_amount || 0),
              exchangeValue: parseFloat(estimateData.exchange_value || 0),
              total: parseFloat(estimateData.final_amount || 0),
              mode: estimateData.payment_mode || 'Cash',
              is_credit: !!estimateData.is_credit,
              initial_payment: parseFloat(estimateData.initial_payment || 0),
              balance_due: estimateData.is_credit
                ? parseFloat(estimateData.final_amount || 0) - parseFloat(estimateData.initial_payment || 0)
                : 0,
            },
            store: storeData,
            exchange_products: (estimateData.ExchangeProducts || []).map((item) => ({
              name: item.exchange_product_name || 'Exchange Item',
              category: item.Category?.name || item.category_name || 'N/A',
              subcategory: item.Subcategory?.name || item.subcategory_name || 'N/A',
              weight: parseFloat(item.weight || 0),
              value: parseFloat(item.value || 0),
            })),
          };

          console.log('Transformed invoice data:', transformedData);
          setInvoiceData(transformedData);

          if (!transformedData.items || transformedData.items.length === 0) {
            console.warn('No items found in estimate data:', estimateData);
            toast.error('No items found in this estimate');
          }
        } else if (!isFromList && state?.invoiceData) {
          // Use data passed through navigation state
          console.log('Using invoiceData from navigation state:', state.invoiceData);
          setInvoiceData(state.invoiceData);
        } else {
          toast.error('Estimate data not found');
          navigate('/estimateslist');
        }
      } catch (error) {
        console.error('Error loading estimate data:', error);
        toast.error('Failed to load estimate data');
        navigate('/estimateslist');
      }
    };

    if (estimateData || (!isFromList && state?.invoiceData)) {
      loadInvoiceData();
    }
  }, [navigate, effectiveEstimateId, isPreview, isFromList, estimateData, state]);

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    const invoiceContent = componentRef.current.cloneNode(true);
    const hiddenElements = invoiceContent.querySelectorAll('.print\\:hidden');
    hiddenElements.forEach((el) => el.remove());

    printWindow.document.write(`
      <html>
        <head>
          <title>Estimate #${invoiceData?.invoice_id || 'N/A'}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
              margin: 0;
              background: white;
            }
            .invoice-content {
              max-width: 210mm;
              margin: 0 auto;
              padding: 10mm;
            }
            table {
              width: 100%;
              border-collapse: collapse;
            }
            th, td {
              padding: 4px 8px;
              border: 1px solid #000;
              font-size: 12px;
            }
            th {
              background-color: #f4f4f4;
              font-weight: bold;
              text-align: left;
            }
            @page {
              size: A4 landscape;
              margin: 10mm;
            }
          </style>
        </head>
        <body>
          <div class="invoice-content">
            ${invoiceContent.innerHTML}
          </div>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  const handleBack = () => {
    navigate('/estimateslist');
  };

  const handleDownloadPDF = () => {
    setIsDownloading(true);
    const element = componentRef.current;
    const opt = {
      margin: [10, 10, 10, 10],
      filename: `Estimate-${invoiceData?.invoice_id || 'N/A'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        letterRendering: true,
        scrollY: 0,
      },
      jsPDF: {
        unit: 'mm',
        format: 'a4',
        orientation: 'landscape',
      },
    };

    const downloadButton = document.querySelector('.download-button');
    if (downloadButton) {
      downloadButton.style.display = 'none';
    }

    html2pdf()
      .set(opt)
      .from(element)
      .save()
      .then(() => {
        if (downloadButton) {
          downloadButton.style.display = 'flex';
        }
        toast.success('PDF downloaded successfully!');
        setTimeout(() => {
          setIsDownloading(false);
          navigate('/estimateslist');
        }, 3000);
      })
      .catch((error) => {
        console.error('PDF generation failed:', error);
        toast.error('Failed to download PDF');
        if (downloadButton) {
          downloadButton.style.display = 'flex';
        }
        setIsDownloading(false);
      });
  };

  if (isLoadingEstimate || !invoiceData) {
    return <div className="container mx-auto px-4 py-6">Loading estimate data...</div>;
  }

  const totalCGST = invoiceData.items.reduce((sum, item) => {
    const gstAmount = parseFloat(item.gst_amount) || 0;
    return sum + gstAmount / 2;
  }, 0);

  const totalSGST = totalCGST;

  const itemsSubtotal = invoiceData.items.reduce((sum, item) => {
    return sum + (parseFloat(item.total_price) || 0);
  }, 0);

  if (Math.abs(itemsSubtotal - invoiceData.payment.subtotal) > 1) {
    console.warn(
      `Subtotal discrepancy: Items sum to ${itemsSubtotal} but payment.subtotal is ${invoiceData.payment.subtotal}`
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      {isDownloading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-700">Downloading PDF...</p>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto bg-white" ref={componentRef}>
        <div className="p-6 border border-gray-200">
          {isPreview && (
            <div className="bg-yellow-100 text-yellow-800 p-4 rounded-md mb-6 print:hidden">
              This is a preview estimate. The estimate was not saved successfully.
            </div>
          )}

          {/* Header */}
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-gray-800">{invoiceData.store.name}</h1>
            <p className="text-sm text-gray-600">{invoiceData.store.address}</p>
            <p className="text-sm text-gray-600">Phone: {invoiceData.store.phone}</p>
            <p className="text-sm text-gray-600">Tamil Nadu GSTIN: {invoiceData.store.gst}</p>
          </div>

          {/* Estimate Info */}
          <div className="flex justify-between mb-8">
            <div>
              <h2 className="text-xl font-semibold text-gray-800">Estimate</h2>
              <p className="text-sm text-gray-600">Estimate Number: {invoiceData.invoice_id}</p>
             
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Date: {invoiceData.date}</p>
            </div>
          </div>

          {/* Customer Details */}
          <div className="mb-8">
            <h3 className="text-lg font-medium text-gray-700 mb-2">Bill To</h3>
            <div className="border p-4 rounded-md">
              <p className="text-sm text-gray-600">
                <span className="font-medium">Name:</span> {invoiceData.customer.name}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Mobile:</span> {invoiceData.customer.mobile}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Address:</span> {invoiceData.customer.address}
              </p>
            </div>
          </div>

          {/* Estimate Items Table */}
          <div className="mb-8">
            <h3 className="text-lg font-medium text-gray-700 mb-4">Estimate Items</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse table-fixed">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/6">Item</th>
                    <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/8">Product Code</th>
                    <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/12">Quantity</th>
                    <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/12">Weight (g)</th>
                    <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/12">Purity</th>
                    <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/12">Rate/Gram</th>
                    <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/12">Making Charges</th>
                    <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/8">GST</th>
                    <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/8">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(invoiceData.items) && invoiceData.items.length > 0 ? (
                    invoiceData.items.map((item, index) => {
                      const cgstPercentage = (Number(item.gst_percentage) || 0) / 2;
                      const cgstAmount = (Number(item.gst_amount) || 0) / 2;

                      console.log(`Rendering item ${index}:`, {
                        name: item.name,
                        product_code: item.product_code,
                        total_price: item.total_price,
                      });

                      return (
                        <tr key={item.id || index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="border px-2 py-2 text-sm text-gray-600 truncate">
                            {item.name || 'Unknown Product'}
                          </td>
                          <td className="border px-2 py-2 text-sm text-gray-600">
                            {item.product_code || 'N/A'}
                          </td>
                          <td className="border px-2 py-2 text-sm text-gray-600">{item.quantity || 1}</td>
                          <td className="border px-2 py-2 text-sm text-gray-600">
                            {Number(item.weight || 0).toFixed(2)}
                          </td>
                          <td className="border px-2 py-2 text-sm text-gray-600">{item.purity || 'N/A'}</td>
                          <td className="border px-2 py-2 text-sm text-gray-600">
                            ₹{Number(item.rate_per_gram || 0).toFixed(2)}
                          </td>
                          <td className="border px-2 py-2 text-sm text-gray-600">
                            ₹{Number(item.making_charges || 0).toFixed(2)}
                          </td>
                          <td className="border px-2 py-2 text-sm text-gray-600">
                            CGST: {cgstPercentage.toFixed(2)}%<br />
                            SGST: {cgstPercentage.toFixed(2)}%
                          </td>
                          <td className="border px-2 py-2 text-sm text-gray-600">
                            ₹{Number(item.total_price || 0).toFixed(2)}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="9" className="border px-2 py-4 text-sm text-center text-gray-500">
                        No items found in this estimate. Please check the estimate details.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Exchange Products Table */}
          {invoiceData.exchange_products && invoiceData.exchange_products.length > 0 && (
            <div className="mb-8">
              <h3 className="text-lg font-medium text-gray-700 mb-4">Exchange Products</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full border-collapse table-fixed">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/2">Item Name</th>
                      <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/4">Weight (g)</th>
                      <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/4">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoiceData.exchange_products.map((item, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="border px-2 py-2 text-sm text-gray-600 truncate">{item.name}</td>
                        <td className="border px-2 py-2 text-sm text-gray-600">
                          {Number(item.weight || 0).toFixed(2)}
                        </td>
                        <td className="border px-2 py-2 text-sm text-gray-600">
                          ₹{Number(item.value || 0).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Payment Summary */}
          <div className="mb-8">
            <h3 className="text-lg font-medium text-gray-700 mb-4">Payment Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-sm font-medium text-gray-700">Subtotal:</span>
                  <span className="text-sm text-gray-600">
                    ₹{Number(invoiceData.payment.subtotal || 0).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-sm font-medium text-gray-700">CGST:</span>
                  <span className="text-sm text-gray-600">₹{totalCGST.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-sm font-medium text-gray-700">SGST:</span>
                  <span className="text-sm text-gray-600">₹{totalSGST.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-sm font-medium text-gray-700">Discount:</span>
                  <span className="text-sm text-gray-600">
                    ₹{Number(invoiceData.payment.discount || 0).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-sm font-medium text-gray-700">Exchange Value:</span>
                  <span className="text-sm text-gray-600">
                    ₹{Number(invoiceData.payment.exchangeValue || 0).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between py-2 font-bold">
                  <span className="text-sm text-gray-700">Total:</span>
                  <span className="text-sm text-gray-600">
                    ₹{Number(invoiceData.payment.total || 0).toFixed(2)}
                  </span>
                </div>
              </div>
              <div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-sm font-medium text-gray-700">Payment Mode:</span>
                  <span className="text-sm text-gray-600">{invoiceData.payment.mode}</span>
                </div>
                {invoiceData.payment.is_credit && (
                  <>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-sm font-medium text-gray-700">Initial Payment:</span>
                      <span className="text-sm text-gray-600">
                        ₹{Number(invoiceData.payment.initial_payment || 0).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-sm font-medium text-gray-700">Balance Due:</span>
                      <span className="text-sm text-gray-600">
                        ₹{Number(invoiceData.payment.balance_due || 0).toFixed(2)}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end mt-6 print:hidden">
            <button
              onClick={handleBack}
              className="flex items-center bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md transition-colors mr-4"
            >
              <FiArrowLeft className="mr-2" /> Back
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md transition-colors mr-4"
            >
              <FiPrinter className="mr-2" /> Print Estimate
            </button>
            <button
              onClick={handleDownloadPDF}
              className="download-button flex items-center bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md transition-colors"
              disabled={isDownloading}
            >
              <FiDownload className="mr-2" /> {isDownloading ? 'Processing...' : 'Download PDF'}
            </button>
          </div>

          {/* Footer */}
          <div className="text-center text-sm text-gray-600 mt-8">
            <p className="font-bold mb-2">Thank You for Your Interest!</p>
            <p>Please contact us at {invoiceData.store.phone} for any queries.</p>
          </div>
        </div>
      </div>

      {/* Print-specific styles */}
      <style>
        {`
        @media print {
          .print\\:hidden {
            display: none;
          }
          body {
            background: white;
            margin: 0;
            padding: 0;
          }
          .container {
            margin: 0;
            padding: 10mm;
            width: 100%;
            max-width: 297mm;
            min-height: 210mm;
            box-sizing: border-box;
          }
          .border {
            border: 1px solid #000 !important;
          }
          .shadow-sm {
            box-shadow: none;
          }
          .rounded-md {
            border-radius: 0;
          }
          @page {
            size: A4 landscape;
            margin: 10mm;
          }
          table {
            width: 100% !important;
            table-layout: fixed !important;
          }
          th, td {
            padding: 4px !important;
            font-size: 10pt !important;
          }
        }
        `}
      </style>
    </div>
  );
};

export default EstimateCreateInvoice;
