// // import React, { useEffect, useState, useRef } from 'react';
// // import { useParams, useLocation, useNavigate } from 'react-router-dom';
// // import { FiPrinter, FiArrowLeft, FiDownload } from 'react-icons/fi';
// // import toast from 'react-hot-toast';
// // import { useGetSaleByIdQuery } from '../../store/api/salesApi';
// // import html2pdf from 'html2pdf.js';
 
// // const Invoice = () => {
// //   // Extract saleId from both useParams and URL directly for debugging
// //   const params = useParams();
// //   const { saleId } = params;
// //   const location = useLocation();
// //   const navigate = useNavigate();
// //   const [invoiceData, setInvoiceData] = useState(null);
// //   const [isDownloading, setIsDownloading] = useState(false);
// //   const isPreview = new URLSearchParams(location.search).get('preview') === 'true';
// //   const isFromList = new URLSearchParams(location.search).get('fromList') === 'true';
// //   const componentRef = useRef();
// //   const previousSaleIdRef = useRef(null);
  
// //   // Extract sale ID from path manually as backup
// //   const pathSegments = location.pathname.split('/');
// //   const saleIdFromPath = pathSegments[pathSegments.length - 1];
  
// //   // Use the most reliable sale ID source
// //   const effectiveSaleId = saleId || saleIdFromPath;
  
// //   // Debug route information
// //   useEffect(() => {
// //     console.log('Route Debug:', {
// //       params,
// //       pathname: location.pathname,
// //       saleIdFromParams: saleId,
// //       saleIdFromPath,
// //       effectiveSaleId
// //     });
// //   }, [params, location, saleId, saleIdFromPath, effectiveSaleId]);
 
// //   // Query for getting sale details when viewing from list
// //   const { data: saleData, isLoading: isLoadingSale, refetch } = useGetSaleByIdQuery(effectiveSaleId, {
// //     skip: !effectiveSaleId || isPreview,
// //     refetchOnMountOrArgChange: true,
// //     forceRefetch: true
// //   });

// //   // Debug the sale ID changes
// //   useEffect(() => {
// //     console.log(`Current saleId: ${effectiveSaleId}, Previous ref: ${previousSaleIdRef.current}`);
// //   }, [effectiveSaleId]);

// //   // Clear invoice data when saleId changes
// //   useEffect(() => {
// //     if (previousSaleIdRef.current !== effectiveSaleId) {
// //       console.log(`Sale ID changed from ${previousSaleIdRef.current} to ${effectiveSaleId}, clearing invoice data`);
// //       setInvoiceData(null);
// //       previousSaleIdRef.current = effectiveSaleId;
      
// //       // Force refetch when saleId changes
// //       if (effectiveSaleId) {
// //         console.log(`Forcing refetch for sale ID: ${effectiveSaleId}`);
// //         refetch();
// //       }
// //     }
// //   }, [effectiveSaleId, refetch]);
 
// //   useEffect(() => {
// //     const loadInvoiceData = async () => {
// //       try {
// //         if (isFromList && saleData) {
// //           console.log(`Loading sale data for ID ${effectiveSaleId}:`, saleData);
// //           console.log('Store data from API:', {
// //             store: saleData.Store,
// //             store_id: saleData.store_id
// //           });
          
// //           // Format date correctly
// //           const saleDate = new Date(saleData.sale_date);
// //           const formattedDate = saleDate.toLocaleDateString('en-US', {
// //             month: 'long',
// //             day: 'numeric',
// //             year: 'numeric'
// //           });

// //           // Get store data with proper fallbacks
// //           let storeData = {
// //             name: 'Jewelry Palace',
// //             address: '456 Jewelry Lane, Gold City, India',
// //             phone: '+91 1234567890',
// //             gst: 'GSTIN12345678901'
// //           };

// //           // Check if Store exists in response
// //           if (saleData.Store) {
// //             storeData = {
// //               name: saleData.Store.store_name || storeData.name,
// //               address: saleData.Store.address || storeData.address,
// //               phone: saleData.Store.phone || storeData.phone,
// //               gst: saleData.Store.gst_number || saleData.Store.gst || storeData.gst
// //             };
// //             console.log('Using Store data from relationship:', storeData);
// //           } 
// //           // Try to get store from standalone fields if exist
// //           else if (saleData.store_name) {
// //             storeData = {
// //               name: saleData.store_name || storeData.name,
// //               address: saleData.store_address || storeData.address,
// //               phone: saleData.store_phone || storeData.phone,
// //               gst: saleData.store_gst || storeData.gst
// //             };
// //             console.log('Using standalone store fields:', storeData);
// //           } else {
// //             console.warn('No store data found in API response, using defaults');
// //           }
          
// //           // Transform sale data into invoice format
// //           const transformedData = {
// //             invoice_id: saleData.invoice_id,
// //             sale_id: saleData.sale_id,
// //             date: formattedDate,
// //             customer: {
// //               name: saleData.Customer?.name || saleData.customer_name || 'Unknown Customer',
// //               mobile: saleData.Customer?.phone || saleData.customer_mobile || 'N/A',
// //               address: saleData.Customer?.address || saleData.customer_address || 'Address not provided',
// //             },
// //             items: (saleData.SaleItems || []).map(item => {
// //               // Reconstruct missing product data with a fallback mechanism
// //               const productName = item.Product?.name || item.product_name || 'Product #' + item.product_id;
// //               const productCode = item.Product?.product_code || item.product_code || 'N/A';
              
// //               return {
// //                 id: item.sale_item_id,
// //                 name: productName,
// //                 quantity: item.quantity || 1,
// //                 weight: parseFloat(item.weight || 0),
// //                 purity: (item.purity_percentage || 0) + '%',
// //                 price: parseFloat(item.total_price || 0),
// //                 hsn_code: item.hsn_code || 'N/A',
// //                 product_code: productCode,
// //                 rate_per_gram: parseFloat(item.rate_per_gram || 0),
// //                 making_charges: parseFloat(item.making_charges || 0),
// //                 stone_charges: parseFloat(item.stone_charges || 0),
// //                 wastage_percentage: parseFloat(item.wastage_percentage || 0),
// //                 wastage_amount: parseFloat(item.wastage_amount || 0),
// //                 gst_percentage: parseFloat(item.gst_percentage || 0),
// //                 gst_amount: parseFloat(item.gst_amount || 0),
// //                 unit_price: parseFloat(item.unit_price || item.item_price || 0),
// //                 total_price: parseFloat(item.total_price || 0),
// //               };
// //             }),
// //             payment: {
// //               // Ensure we use the correct values from the sale data
// //               subtotal: parseFloat(saleData.total_amount || 0),
// //               discount: parseFloat(saleData.discount_amount || 0),
// //               exchangeValue: parseFloat(saleData.exchange_value || 0),
// //               total: parseFloat(saleData.final_amount || 0),
// //               mode: saleData.payment_mode || 'Cash',
// //               is_credit: !!saleData.is_credit,
// //               initial_payment: parseFloat(saleData.initial_payment || 0),
// //               balance_due: saleData.is_credit ? 
// //                 parseFloat(saleData.final_amount || 0) - parseFloat(saleData.initial_payment || 0) : 0,
// //             },
// //             store: storeData,
// //             exchange_products: (saleData.ExchangeProducts || []).map(item => ({
// //               name: item.exchange_product_name || 'Exchange Item',
// //               category: item.Category?.name || item.category_name || 'N/A',
// //               subcategory: item.Subcategory?.name || item.subcategory_name || 'N/A',
// //               weight: parseFloat(item.weight || 0),
// //               value: parseFloat(item.value || 0),
// //             })),
// //           };
          
// //           console.log('Transformed invoice data:', transformedData);
// //           setInvoiceData(transformedData);
          
// //           if (!transformedData.items || transformedData.items.length === 0) {
// //             console.warn('No items found in sale data:', saleData);
// //             toast.error('No items found in this sale');
// //           }
// //         } else if (!isFromList) {
// //           // Load from localStorage for direct sale completion
// //           const data = localStorage.getItem('invoiceData');
// //           if (data) {
// //             const parsedData = JSON.parse(data);
// //             if (!isPreview && parsedData.sale_id !== effectiveSaleId) {
// //               console.warn(`Sale ID mismatch: URL (${effectiveSaleId}) vs invoiceData (${parsedData.sale_id})`);
// //               parsedData.sale_id = effectiveSaleId;
// //             }
// //             // Ensure customer address is properly set from localStorage data
// //             if (parsedData.customer && !parsedData.customer.address) {
// //               parsedData.customer.address = parsedData.customer.address || 'Address not provided';
// //             }
// //             setInvoiceData(parsedData);
// //           } else {
// //             toast.error('Invoice data not found');
// //             navigate('/saleslist');
// //           }
// //         }
// //       } catch (error) {
// //         console.error('Error loading invoice data:', error);
// //         toast.error('Failed to load invoice data');
// //         navigate('/saleslist');
// //       }
// //     };

// //     if (saleData || (!isFromList && localStorage.getItem('invoiceData'))) {
// //       loadInvoiceData();
// //     }
// //   }, [navigate, effectiveSaleId, isPreview, isFromList, saleData]);
 
// //   const handlePrint = () => {
// //     window.print();
// //   };
 
// //   const handleBack = () => {
// //     if (!isFromList) {
// //       localStorage.removeItem('invoiceData');
// //     }
// //     navigate('/sales');
// //   };
 
// //   const handleDownloadPDF = () => {
// //     setIsDownloading(true);
// //     const element = componentRef.current;
// //     const opt = {
// //       margin: [10, 10, 10, 10],
// //       filename: `Invoice-${invoiceData?.invoice_id || effectiveSaleId}.pdf`,
// //       image: { type: 'jpeg', quality: 0.98 },
// //       html2canvas: {
// //         scale: 2,
// //         useCORS: true,
// //         letterRendering: true,
// //         scrollY: 0
// //       },
// //       jsPDF: {
// //         unit: 'mm',
// //         format: 'a4',
// //         orientation: 'landscape'
// //       }
// //     };
 
// //     // Hide the download button before generating PDF
// //     const downloadButton = document.querySelector('.download-button');
// //     if (downloadButton) {
// //       downloadButton.style.display = 'none';
// //     }
 
// //     html2pdf().set(opt).from(element).save().then(() => {
// //       if (downloadButton) {
// //         downloadButton.style.display = 'flex';
// //       }
// //       toast.success('PDF downloaded successfully!');
     
// //       // Wait for 3 seconds before redirecting
// //       setTimeout(() => {
// //         setIsDownloading(false);
// //         navigate('/saleslist');
// //       }, 3000);
// //     }).catch(error => {
// //       console.error('PDF generation failed:', error);
// //       toast.error('Failed to download PDF');
// //       if (downloadButton) {
// //         downloadButton.style.display = 'flex';
// //       }
// //       setIsDownloading(false);
// //     });
// //   };
 
// //   if (isLoadingSale || !invoiceData) {
// //     return <div className="w-full">Loading invoice data...</div>;
// //   }
 
// //   const totalCGST = invoiceData.items.reduce((sum, item) => {
// //     const gstAmount = parseFloat(item.gst_amount) || 0;
// //     return sum + gstAmount / 2;
// //   }, 0);
 
// //   const totalSGST = totalCGST;
  
// //   // Calculate items subtotal for verification
// //   const itemsSubtotal = invoiceData.items.reduce((sum, item) => {
// //     return sum + (parseFloat(item.total_price) || 0);
// //   }, 0);
  
// //   // Log discrepancies for debugging
// //   if (Math.abs(itemsSubtotal - invoiceData.payment.subtotal) > 1) {
// //     console.warn(`Subtotal discrepancy: Items sum to ${itemsSubtotal} but payment.subtotal is ${invoiceData.payment.subtotal}`);
// //   }
 
// //   return (
// //     <div className="w-full">
// //       {isDownloading && (
// //         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
// //           <div className="bg-white p-6 rounded-lg shadow-lg text-center">
// //             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
// //             <p className="text-gray-700">Downloading PDF...</p>
// //           </div>
// //         </div>
// //       )}
     
// //       <div className="max-w-4xl mx-auto bg-white" ref={componentRef}>
// //         <div className="p-6 border border-gray-200">
// //           {isPreview && (
// //             <div className="bg-zinc-100 text-zinc-900 p-4 rounded-md mb-6 print:hidden">
// //               This is a preview invoice. The sale was not saved successfully.
// //             </div>
// //           )}
 
// //           {/* Header */}
// //           <div className="mb-8 text-center">
// //             <h1 className="text-3xl font-bold text-gray-800">{invoiceData.store.name}</h1>
// //             <p className="text-sm text-gray-600">{invoiceData.store.address}</p>
// //             <p className="text-sm text-gray-600">Phone: {invoiceData.store.phone}</p>
// //             <p className="text-sm text-gray-600">Tamil Nadu GSTIN: {invoiceData.store.gst}</p>
// //           </div>
// //           {/* Invoice Info */}
// //           <div className="flex justify-between mb-8">
// //             <div>
// //               <h2 className="text-xl font-semibold text-gray-800">Tax Invoice</h2>
// //               <p className="text-sm text-gray-600">Invoice ID: {invoiceData.invoice_id}</p>
// //               <p className="text-sm text-gray-600">Sale ID: {invoiceData.sale_id}</p>
// //             </div>
// //             <div className="text-right">
// //               <p className="text-sm text-gray-600">Date: {invoiceData.date}</p>
// //             </div>
// //           </div>
 
// //           {/* Customer Details */}
// //           <div className="mb-8">
// //             <h3 className="text-lg font-medium text-gray-700 mb-2">Bill To</h3>
// //             <div className="border p-4 rounded-md">
// //               <p className="text-sm text-gray-600">
// //                 <span className="font-medium">Name:</span> {invoiceData.customer.name}
// //               </p>
// //               <p className="text-sm text-gray-600">
// //                 <span className="font-medium">Mobile:</span> {invoiceData.customer.mobile}
// //               </p>
// //               <p className="text-sm text-gray-600">
// //                 <span className="font-medium">Address:</span> {invoiceData.customer.address}
// //               </p>
// //             </div>
// //           </div>
 
// //           {/* Sale Items Table */}
// //           <div className="mb-8">
// //             <h3 className="section-title">Sale Items</h3>
// //             <div className="overflow-x-auto">
// //               <table className="min-w-full border-collapse table-fixed">
// //                 <thead>
// //                   <tr className="bg-gray-50">
// //                     <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/6">Item</th>
// //                     <th className="w-1/8 border-b border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Product Code</th>
// //                     <th className="w-1/12 border-b border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Quantity</th>
// //                     <th className="w-1/12 border-b border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Weight (g)</th>
// //                     <th className="w-1/12 border-b border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Purity</th>
// //                     <th className="w-1/12 border-b border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Rate/Gram</th>
// //                     <th className="w-1/12 border-b border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Making Charges</th>
// //                     <th className="w-1/8 border-b border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">GST</th>
// //                     <th className="w-1/8 border-b border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Total</th>
// //                   </tr>
// //                 </thead>
// //                 <tbody>
// //                   {Array.isArray(invoiceData.items) && invoiceData.items.length > 0 ? (
// //                     invoiceData.items.map((item, index) => {
// //                       const cgstPercentage = (Number(item.gst_percentage) || 0) / 2;
// //                       const cgstAmount = (Number(item.gst_amount) || 0) / 2;
// //                       return (
// //                         <tr key={item.id || index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
// //                           <td className="border px-2 py-2 text-sm text-gray-600 truncate">{item.name || 'Unknown Product'}</td>
// //                           <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">{item.product_code || 'N/A'}</td>
// //                           <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">{item.quantity || 1}</td>
// //                           <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">{Number(item.weight || 0).toFixed(2)}</td>
// //                           <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">{item.purity || 'N/A'}</td>
// //                           <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">₹{Number(item.rate_per_gram || 0).toFixed(2)}</td>
// //                           <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">₹{Number(item.making_charges || 0).toFixed(2)}</td>
// //                           <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">
// //                             CGST: {cgstPercentage.toFixed(2)}%<br />
// //                             SGST: {cgstPercentage.toFixed(2)}%
// //                           </td>
// //                           <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">₹{Number(item.total_price || 0).toFixed(2)}</td>
// //                         </tr>
// //                       );
// //                     })
// //                   ) : (
// //                     <tr>
// //                       <td colSpan="9" className="border px-2 py-4 text-sm text-center text-gray-500">
// //                         No items found in this invoice. Please check the sale details.
// //                       </td>
// //                     </tr>
// //                   )}
// //                 </tbody>
// //               </table>
// //             </div>
// //           </div>
 
// //           {/* Exchange Products Table */}
// //           {invoiceData.exchange_products && invoiceData.exchange_products.length > 0 && (
// //             <div className="mb-8">
// //               <h3 className="section-title">Exchange Products</h3>
// //               <div className="overflow-x-auto">
// //                 <table className="min-w-full border-collapse table-fixed">
// //                   <thead>
// //                     <tr className="bg-gray-50">
// //                       <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/2">Item Name</th>
// //                       <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/4">Weight (g)</th>
// //                       <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/4">Value</th>
// //                     </tr>
// //                   </thead>
// //                   <tbody>
// //                     {invoiceData.exchange_products.map((item, index) => (
// //                       <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
// //                         <td className="border px-2 py-2 text-sm text-gray-600 truncate">{item.name}</td>
// //                         <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">{Number(item.weight || 0).toFixed(2)}</td>
// //                         <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">₹{Number(item.value || 0).toFixed(2)}</td>
// //                       </tr>
// //                     ))}
// //                   </tbody>
// //                 </table>
// //               </div>
// //             </div>
// //           )}
 
// //           {/* Payment Summary */}
// //           <div className="mb-8">
// //             <h3 className="section-title">Payment Summary</h3>
// //             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
// //               <div>
// //                 <div className="flex justify-between py-2 border-b">
// //                   <span className="text-sm font-medium text-gray-700">Subtotal:</span>
// //                   <span className="text-sm text-gray-600">₹{Number(invoiceData.payment.subtotal || 0).toFixed(2)}</span>
// //                 </div>
// //                 <div className="flex justify-between py-2 border-b">
// //                   <span className="text-sm font-medium text-gray-700">CGST :</span>
// //                   <span className="text-sm text-gray-600">₹{totalCGST.toFixed(2)}</span>
// //                 </div>
// //                 <div className="flex justify-between py-2 border-b">
// //                   <span className="text-sm font-medium text-gray-700">SGST :</span>
// //                   <span className="text-sm text-gray-600">₹{totalSGST.toFixed(2)}</span>
// //                 </div>
// //                 <div className="flex justify-between py-2 border-b">
// //                   <span className="text-sm font-medium text-gray-700">Discount:</span>
// //                   <span className="text-sm text-gray-600">₹{Number(invoiceData.payment.discount || 0).toFixed(2)}</span>
// //                 </div>
// //                 <div className="flex justify-between py-2 border-b">
// //                   <span className="text-sm font-medium text-gray-700">Exchange Value:</span>
// //                   <span className="text-sm text-gray-600">₹{Number(invoiceData.payment.exchangeValue || 0).toFixed(2)}</span>
// //                 </div>
// //                 <div className="flex justify-between py-2 font-bold">
// //                   <span className="text-sm text-gray-700">Total:</span>
// //                   <span className="text-sm text-gray-600">₹{Number(invoiceData.payment.total || 0).toFixed(2)}</span>
// //                 </div>
// //               </div>
// //               <div>
// //                 <div className="flex justify-between py-2 border-b">
// //                   <span className="text-sm font-medium text-gray-700">Payment Mode:</span>
// //                   <span className="text-sm text-gray-600">{invoiceData.payment.mode}</span>
// //                 </div>
// //                 {invoiceData.payment.is_credit && (
// //                   <>
// //                     <div className="flex justify-between py-2 border-b">
// //                       <span className="text-sm font-medium text-gray-700">Initial Payment:</span>
// //                       <span className="text-sm text-gray-600">₹{Number(invoiceData.payment.initial_payment || 0).toFixed(2)}</span>
// //                     </div>
// //                     <div className="flex justify-between py-2 border-b">
// //                       <span className="text-sm font-medium text-gray-700">Balance Due:</span>
// //                       <span className="text-sm text-gray-600">₹{Number(invoiceData.payment.balance_due || 0).toFixed(2)}</span>
// //                     </div>
// //                   </>
// //                 )}
// //               </div>
// //             </div>
// //           </div>
 
// //           {/* Back button */}
// //           <div className="flex justify-between mt-6 print:hidden">
// //             <button
// //               onClick={handleBack}
// //               className="btn btn-secondary"
// //             >
// //               <FiArrowLeft className="mr-2" /> Back to Sales
// //             </button>
            
// //             {/* Action Buttons */}
// //             <div className="flex gap-3">
// //               <button
// //                 onClick={handlePrint}
// //                 className="btn btn-primary"
// //               >
// //                 <FiPrinter className="mr-2" /> Print
// //               </button>
              
// //               <button
// //                 onClick={handleDownloadPDF}
// //                 className="download-button btn btn-primary"
// //                 disabled={isDownloading}
// //               >
// //                 <FiDownload className="mr-2" /> {isDownloading ? 'Processing...' : 'Download PDF'}
// //               </button>
// //             </div>
// //           </div>
 
// //           {/* Footer */}
// //           <div className="text-center text-sm text-gray-600 mt-8">
// //             <p className="font-bold mb-2">Thank You for Your Purchase!</p>
// //             <p>Please contact us at {invoiceData.store.phone} for any queries.</p>
// //           </div>
// //         </div>
// //       </div>
 
// //       {/* Print-specific styles */}
// //       <style>
// //         {`
// //         @media print {
// //           .print\\:hidden {
// //             display: none;
// //           }
// //           body {
// //             background: white;
// //             margin: 0;
// //             padding: 0;
// //           }
// //           .container {
// //             margin: 0;
// //             padding: 10mm;
// //             width: 100%;
// //             max-width: 297mm;
// //             min-height: 210mm;
// //             box-sizing: border-box;
// //           }
// //           .border {
// //             border: 1px solid #000 !important;
// //           }
// //           .shadow-sm {
// //             box-shadow: none;
// //           }
// //           .rounded-md {
// //             border-radius: 0;
// //           }
// //           @page {
// //             size: A4 landscape;
// //             margin: 10mm;
// //           }
// //           table {
// //             width: 100% !important;
// //             table-layout: fixed !important;
// //           }
// //           th, td {
// //             padding: 4px !important;
// //             font-size: 10pt !important;
// //           }
// //         }
// //         `}
// //       </style>
// //     </div>
// //   );
// // };
 
// // export default Invoice;



// import React, { useEffect, useState, useRef } from 'react';
// import { useParams, useLocation, useNavigate } from 'react-router-dom';
// import { FiPrinter, FiArrowLeft, FiDownload } from 'react-icons/fi';
// import toast from 'react-hot-toast';
// import { useGetSaleByIdQuery } from '../../store/api/salesApi';
// import html2pdf from 'html2pdf.js';
 
// const Invoice = () => {
//   // Extract saleId from both useParams and URL directly for debugging
//   const params = useParams();
//   const { saleId } = params;
//   const location = useLocation();
//   const navigate = useNavigate();
//   const [invoiceData, setInvoiceData] = useState(null);
//   const [isDownloading, setIsDownloading] = useState(false);
//   const isPreview = new URLSearchParams(location.search).get('preview') === 'true';
//   const isFromList = new URLSearchParams(location.search).get('fromList') === 'true';
//   const includeProducts = new URLSearchParams(location.search).get('include_products') === 'true';
//   const includeAll = new URLSearchParams(location.search).get('include_all') === 'true';
//   const componentRef = useRef();
//   const previousSaleIdRef = useRef(null);
  
//   // Extract sale ID from path manually as backup
//   const pathSegments = location.pathname.split('/');
//   const saleIdFromPath = pathSegments[pathSegments.length - 1];
  
//   // Use the most reliable sale ID source
//   const effectiveSaleId = saleId || saleIdFromPath;
  
//   // Debug route information
//   useEffect(() => {
//     console.log('Route Debug:', {
//       params,
//       pathname: location.pathname,
//       saleIdFromParams: saleId,
//       saleIdFromPath,
//       effectiveSaleId,
//       isFromList,
//       includeProducts,
//       includeAll,
//       search: location.search
//     });
//   }, [params, location, saleId, saleIdFromPath, effectiveSaleId, isFromList, includeProducts, includeAll]);
 
//   // Query for getting sale details when viewing from list
//   const { data: saleData, isLoading: isLoadingSale, refetch } = useGetSaleByIdQuery(effectiveSaleId, {
//     skip: !effectiveSaleId || isPreview,
//     refetchOnMountOrArgChange: true,
//     forceRefetch: true
//   });

//   // Debug the sale ID changes
//   useEffect(() => {
//     console.log(`Current saleId: ${effectiveSaleId}, Previous ref: ${previousSaleIdRef.current}`);
//   }, [effectiveSaleId]);

//   // Clear invoice data when saleId changes
//   useEffect(() => {
//     if (previousSaleIdRef.current !== effectiveSaleId) {
//       console.log(`Sale ID changed from ${previousSaleIdRef.current} to ${effectiveSaleId}, clearing invoice data`);
//       setInvoiceData(null);
//       previousSaleIdRef.current = effectiveSaleId;
      
//       // Force refetch when saleId changes
//       if (effectiveSaleId) {
//         console.log(`Forcing refetch for sale ID: ${effectiveSaleId}`);
//         refetch();
//       }
//     }
//   }, [effectiveSaleId, refetch]);
 
//   useEffect(() => {
//     const loadInvoiceData = async () => {
//       try {
//         if (isFromList && saleData) {
//           console.log(`Loading sale data for ID ${effectiveSaleId}:`, saleData);
          
//           // Log SaleItems for debugging
//           console.log('Sale Items:', saleData.SaleItems);
          
//           // Format date correctly
//           const saleDate = new Date(saleData.sale_date);
//           const formattedDate = saleDate.toLocaleDateString('en-US', {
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
//           if (saleData.Store) {
//             storeData = {
//               name: saleData.Store.store_name || storeData.name,
//               address: saleData.Store.address || storeData.address,
//               phone: saleData.Store.phone || storeData.phone,
//               gst: saleData.Store.gst_number || saleData.Store.gst || storeData.gst
//             };
//             console.log('Using Store data from relationship:', storeData);
//           } 
//           // Try to get store from standalone fields if exist
//           else if (saleData.store_name) {
//             storeData = {
//               name: saleData.store_name || storeData.name,
//               address: saleData.store_address || storeData.address,
//               phone: saleData.store_phone || storeData.phone,
//               gst: saleData.store_gst || storeData.gst
//             };
//             console.log('Using standalone store fields:', storeData);
//           } else {
//             console.warn('No store data found in API response, using defaults');
//           }
          
//           // Transform sale data into invoice format
//           const transformedData = {
//             invoice_id: saleData.invoice_id,
//             sale_id: saleData.sale_id,
//             date: formattedDate,
//             customer: {
//               name: saleData.Customer?.name || saleData.customer_name || 'Unknown Customer',
//               mobile: saleData.Customer?.phone || saleData.customer_mobile || 'N/A',
//               address: saleData.Customer?.address || saleData.customer_address || 'Address not provided',
//             },
//             items: (saleData.SaleItems || []).map(item => {
//               console.log('Processing sale item:', {
//                 item_id: item.sale_item_id,
//                 product_id: item.product_id,
//                 product: item.Product,
//                 product_name: item.Product?.product_name,
//                 total_price: item.total_price || item.item_price
//               });
              
//               // Enhanced product name handling with multiple fallbacks
//               // The API response shows Product.product_name is the correct field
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
//               // In the API, item_price contains the total item price
//               const totalPrice = parseFloat(item.total_price || item.item_price || 0);
//               const unitPrice = parseFloat(item.unit_price || item.item_price || 0);
              
//               return {
//                 id: item.sale_item_id,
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
//               // Ensure we use the correct values from the sale data
//               subtotal: parseFloat(saleData.total_amount || 0),
//               discount: parseFloat(saleData.discount_amount || 0),
//               exchangeValue: parseFloat(saleData.exchange_value || 0),
//               total: parseFloat(saleData.final_amount || 0),
//               mode: saleData.payment_mode || 'Cash',
//               is_credit: !!saleData.is_credit,
//               initial_payment: parseFloat(saleData.initial_payment || 0),
//               balance_due: saleData.is_credit ? 
//                 parseFloat(saleData.final_amount || 0) - parseFloat(saleData.initial_payment || 0) : 0,
//             },
//             store: storeData,
//             exchange_products: (saleData.ExchangeProducts || []).map(item => ({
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
//             console.warn('No items found in sale data:', saleData);
//             toast.error('No items found in this sale');
//           }
//         } else if (!isFromList) {
//           // Load from localStorage for direct sale completion
//           const data = localStorage.getItem('invoiceData');
//           if (data) {
//             const parsedData = JSON.parse(data);
//             if (!isPreview && parsedData.sale_id !== effectiveSaleId) {
//               console.warn(`Sale ID mismatch: URL (${effectiveSaleId}) vs invoiceData (${parsedData.sale_id})`);
//               parsedData.sale_id = effectiveSaleId;
//             }
//             // Ensure customer address is properly set from localStorage data
//             if (parsedData.customer && !parsedData.customer.address) {
//               parsedData.customer.address = parsedData.customer.address || 'Address not provided';
//             }
//             setInvoiceData(parsedData);
//           } else {
//             toast.error('Invoice data not found');
//             navigate('/saleslist');
//           }
//         }
//       } catch (error) {
//         console.error('Error loading invoice data:', error);
//         toast.error('Failed to load invoice data');
//         navigate('/saleslist');
//       }
//     };

//     if (saleData || (!isFromList && localStorage.getItem('invoiceData'))) {
//       loadInvoiceData();
//     }
//   }, [navigate, effectiveSaleId, isPreview, isFromList, saleData]);
 
//   const handlePrint = () => {
//     window.print();
//   };
 
//   const handleBack = () => {
//     if (!isFromList) {
//       localStorage.removeItem('invoiceData');
//     }
//     navigate('/sales');
//   };
 
//   const handleDownloadPDF = () => {
//     setIsDownloading(true);
//     const element = componentRef.current;
//     const opt = {
//       margin: [10, 10, 10, 10],
//       filename: `Invoice-${invoiceData?.invoice_id || effectiveSaleId}.pdf`,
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
//         navigate('/saleslist');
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
 
//   if (isLoadingSale || !invoiceData) {
//     return <div className="w-full">Loading invoice data...</div>;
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
//     <div className="w-full">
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
//             <div className="bg-zinc-100 text-zinc-900 p-4 rounded-md mb-6 print:hidden">
//               This is a preview invoice. The sale was not saved successfully.
//             </div>
//           )}
 
//           {/* Header */}
//           <div className="mb-8 text-center">
//             <h1 className="text-3xl font-bold text-gray-800">{invoiceData.store.name}</h1>
//             <p className="text-sm text-gray-600">{invoiceData.store.address}</p>
//             <p className="text-sm text-gray-600">Phone: {invoiceData.store.phone}</p>
//             <p className="text-sm text-gray-600">Tamil Nadu GSTIN: {invoiceData.store.gst}</p>
//           </div>
//           {/* Invoice Info */}
//           <div className="flex justify-between mb-8">
//             <div>
//               <h2 className="text-xl font-semibold text-gray-800">Tax Invoice</h2>
//               <p className="text-sm text-gray-600">Invoice ID: {invoiceData.invoice_id}</p>
             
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
 
//           {/* Sale Items Table */}
//           <div className="mb-8">
//             <h3 className="section-title">Sale Items</h3>
//             <div className="overflow-x-auto">
//               <table className="min-w-full border-collapse table-fixed">
//                 <thead>
//                   <tr className="bg-gray-50">
//                     <th className="border px-2 py-2 text-left text-sm font-medium text-gray-700 w-1/6">Item</th>
//                     <th className="w-1/8 border-b border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Product Code</th>
//                     <th className="w-1/12 border-b border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Quantity</th>
//                     <th className="w-1/12 border-b border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Weight (g)</th>
//                     <th className="w-1/12 border-b border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Purity</th>
//                     <th className="w-1/12 border-b border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Rate/Gram</th>
//                     <th className="w-1/12 border-b border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Making Charges</th>
//                     <th className="w-1/8 border-b border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">GST</th>
//                     <th className="w-1/8 border-b border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Total</th>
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
//                           <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">
//                             {item.product_code || 'N/A'}
//                           </td>
//                           <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">
//                             {item.quantity || 1}
//                           </td>
//                           <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">
//                             {Number(item.weight || 0).toFixed(2)}
//                           </td>
//                           <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">
//                             {item.purity || 'N/A'}
//                           </td>
//                           <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">
//                             ₹{Number(item.rate_per_gram || 0).toFixed(2)}
//                           </td>
//                           <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">
//                             ₹{Number(item.making_charges || 0).toFixed(2)}
//                           </td>
//                           <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">
//                             CGST: {cgstPercentage.toFixed(2)}%<br />
//                             SGST: {cgstPercentage.toFixed(2)}%
//                           </td>
//                           <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">
//                             ₹{Number(item.total_price || 0).toFixed(2)}
//                           </td>
//                         </tr>
//                       );
//                     })
//                   ) : (
//                     <tr>
//                       <td colSpan="9" className="border px-2 py-4 text-sm text-center text-gray-500">
//                         No items found in this invoice. Please check the sale details.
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
//               <h3 className="section-title">Exchange Products</h3>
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
//                         <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">{Number(item.weight || 0).toFixed(2)}</td>
//                         <td className="border-b border-zinc-100 px-3 py-2 text-sm text-zinc-700">₹{Number(item.value || 0).toFixed(2)}</td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           )}
 
//           {/* Payment Summary */}
//           <div className="mb-8">
//             <h3 className="section-title">Payment Summary</h3>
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
//               onClick={handleDownloadPDF}
//               className="download-button btn btn-primary"
//               disabled={isDownloading}
//             >
//               <FiDownload className="mr-2" /> {isDownloading ? 'Processing...' : 'Download PDF'}
//             </button>
//           </div>
 
//           {/* Footer */}
//           <div className="text-center text-sm text-gray-600 mt-8">
//             <p className="font-bold mb-2">Thank You for Your Purchase!</p>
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
 
// export default Invoice;
 




import BusyIndicator from '../../components/ui/BusyIndicator';
import React, { useEffect, useState, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { FiPrinter, FiArrowLeft, FiDownload, FiSend } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useGetSaleByIdQuery } from '../../store/api/salesApi';
import html2pdf from 'html2pdf.js';
import { useGetStoresQuery } from '../../store/api/storeApi';
import { useGetProductsQuery } from '../../store/api/productApi';
import { useGetStonesQuery } from '../../store/api/opsApi';
import { QRCodeSVG } from 'qrcode.react';

const Invoice = () => {
  // Use saleId from params or path
  const params = useParams();
  const { saleId } = params;
  const location = useLocation();
  const navigate = useNavigate();
  const [invoiceData, setInvoiceData] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const isPreview = new URLSearchParams(location.search).get('preview') === 'true';
  const invoiceRef = useRef();
  const previousSaleIdRef = useRef(null);
  // Diamonds and gemstones set in the billed products, printed under each item
  const stoneProductIds = [...new Set((invoiceData?.items || []).map((i) => i.product_id).filter(Boolean))].sort((a, b) => a - b);
  const { data: invoiceStones = [] } = useGetStonesQuery(stoneProductIds, { skip: !stoneProductIds.length });
  const stonesOf = (productId) => invoiceStones.filter((s) => String(s.product_id) === String(productId));
  
  // Extract sale ID from path manually as backup
  const pathSegments = location.pathname.split('/');
  const saleIdFromPath = pathSegments[pathSegments.length - 1];
  const effectiveSaleId = saleId || saleIdFromPath;
  
  // Fetch sale data from API
  const { data: saleData, isLoading: isLoadingSale, refetch } = useGetSaleByIdQuery(effectiveSaleId, {
    skip: !effectiveSaleId || isPreview,
    refetchOnMountOrArgChange: true,
    forceRefetch: true
  });
  
  // Fetch all stores and products
  const { data: storesData } = useGetStoresQuery();
  const stores = storesData?.results || storesData || [];
  const { data: productsData } = useGetProductsQuery();
  const products = productsData?.results || productsData || [];

  // Always use API data unless in preview mode
  useEffect(() => {
    if (isPreview) {
      const previewData = JSON.parse(localStorage.getItem('invoiceData') || '{}');
      setInvoiceData(previewData);
      return;
    }
    if (saleData) {
      // Find the store from the stores list
      let storeId = saleData.store_id || (saleData.store && saleData.store.store_id);
      if (!storeId) {
        storeId = localStorage.getItem('storeId');
      }
      const foundStore = stores.find(s => String(s.store_id) === String(storeId)) || {};
      
      // Map product names for items
      const items = (saleData.SaleItems || []).map(item => {
        const product = products.find(p => p.product_id === item.product_id);
        return {
          ...item,
          name: product?.product_name || item.product_name || 'Unknown Product',
          hsn_code: item.hsn_code || '-',
          quantity: item.quantity || 0,
          weight: item.weight || 0,
          purity: item.purity_percentage ? `${parseFloat(item.purity_percentage).toFixed(3)}%` : '-',
          rate_per_gram: item.rate_per_gram || 0,
          value_added: item.value_added || '-',
          gst_percentage: item.gst_percentage || 0,
          price: item.item_price ? parseFloat(item.item_price) : 0,
        };
      });
      
      // Exchange products mapping
      const exchangeProducts = (saleData.ExchangeProducts || []).map(item => ({
        exchange_product_name: item.exchange_product_name || 'Exchange Item',
        weight: parseFloat(item.weight || 0),
        value: parseFloat(item.value || 0),
      }));
      
      // Payment mapping
      const initialPayment = saleData.CreditLedgers?.[0]?.paid_amount
        ? parseFloat(saleData.CreditLedgers[0].paid_amount)
        : 0;
      const balanceDue = saleData.CreditLedgers?.[0]?.balance_amount
        ? parseFloat(saleData.CreditLedgers[0].balance_amount)
        : 0;
      const subtotal = items.reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0);
      const discount = parseFloat(saleData.discount_amount) || 0;
      const exchangeValue = exchangeProducts.reduce((sum, item) => sum + (item.value || 0), 0);
      const total = parseFloat(saleData.final_amount) || 0;
      
      setInvoiceData({
        invoice_id: saleData.invoice_id,
        sale_id: saleData.sale_id,
        date: saleData.sale_date,
        store: foundStore,
        customer: {
          name: saleData.Customer?.name || 'Unknown Customer',
          mobile: saleData.Customer?.phone || 'N/A',
          address: saleData.Customer?.address || 'Address not provided',
        },
        items,
        exchangeProducts,
        payment: {
          subtotal,
          discount,
          exchangeValue,
          total,
          mode: saleData.payment_mode || 'Cash',
          is_credit: !!saleData.is_credit,
          initial_payment: initialPayment,
          balance_due: balanceDue,
        },
      });
    }
  }, [isPreview, saleData, stores, products]);

  // Debug the sale ID changes
  useEffect(() => {
    console.log(`Current saleId: ${effectiveSaleId}, Previous ref: ${previousSaleIdRef.current}`);
  }, [effectiveSaleId]);

  // Clear invoice data when saleId changes
  useEffect(() => {
    if (previousSaleIdRef.current !== effectiveSaleId) {
      console.log(`Sale ID changed from ${previousSaleIdRef.current} to ${effectiveSaleId}, clearing invoice data`);
      setInvoiceData(null);
      previousSaleIdRef.current = effectiveSaleId;
      
      // Force refetch when saleId changes
      if (effectiveSaleId) {
        console.log(`Forcing refetch for sale ID: ${effectiveSaleId}`);
        refetch();
      }
    }
  }, [effectiveSaleId, refetch]);

  useEffect(() => {
    const loadInvoiceData = async () => {
      try {
        if (saleData) {
          console.log(`Loading sale data for ID ${effectiveSaleId}:`, saleData);
          
          // Find the store from the stores list
          let storeId = saleData.store_id || (saleData.store && saleData.store.store_id);
          if (!storeId) {
            storeId = localStorage.getItem('storeId');
          }
          const foundStore = stores.find(s => String(s.store_id) === String(storeId)) || {};

          // Map product names for items
          const items = (saleData.SaleItems || []).map(item => {
            const product = products.find(p => p.product_id === item.product_id);
            return {
              ...item,
              name: product?.product_name || item.product_name || 'Unknown Product',
              hsn_code: item.hsn_code || '-',
              quantity: item.quantity || 0,
              weight: item.weight || 0,
              purity: item.purity_percentage ? `${parseFloat(item.purity_percentage).toFixed(3)}%` : '-',
              rate_per_gram: item.rate_per_gram || 0,
              value_added: item.value_added || '-',
              gst_percentage: item.gst_percentage || 0,
              price: item.item_price ? parseFloat(item.item_price) : 0,
            };
          });
          
          // Transform sale data into invoice format
          const transformedData = {
            invoice_id: saleData.invoice_id,
            sale_id: saleData.sale_id,
            date: saleData.sale_date,
            customer: {
              name: saleData.Customer?.name || saleData.customer_name || 'Unknown Customer',
              mobile: saleData.Customer?.phone || saleData.customer_mobile || 'N/A',
              address: saleData.Customer?.address || saleData.customer_address || 'Address not provided',
            },
            items,
            payment: {
              subtotal: parseFloat(saleData.total_amount || 0),
              discount: parseFloat(saleData.discount_amount || 0),
              exchangeValue: parseFloat(saleData.exchange_value || 0),
              total: parseFloat(saleData.final_amount || 0),
              mode: saleData.payment_mode || 'Cash',
              is_credit: !!saleData.is_credit,
              initial_payment: saleData.CreditLedgers?.[0]?.paid_amount ? parseFloat(saleData.CreditLedgers[0].paid_amount) : 0,
              balance_due: saleData.CreditLedgers?.[0]?.balance_amount ? parseFloat(saleData.CreditLedgers[0].balance_amount) : 0,
            },
            store: foundStore,
            exchangeProducts: (saleData.ExchangeProducts || []).map(item => ({
              exchange_product_name: item.exchange_product_name || 'Exchange Item',
              weight: parseFloat(item.weight || 0),
              value: parseFloat(item.value || 0),
            })),
          };
          
          console.log('Transformed invoice data:', transformedData);
          setInvoiceData(transformedData);
          
          if (!transformedData.items || transformedData.items.length === 0) {
            console.warn('No items found in sale data:', saleData);
            toast.error('No items found in this sale');
          }
        } else {
          // Load from localStorage for direct sale completion
          const data = localStorage.getItem('invoiceData');
          if (data) {
            const parsedData = JSON.parse(data);
            if (!isPreview && parsedData.sale_id !== effectiveSaleId) {
              console.warn(`Sale ID mismatch: URL (${effectiveSaleId}) vs invoiceData (${parsedData.sale_id})`);
              parsedData.sale_id = effectiveSaleId;
            }
            // Ensure customer address is properly set from localStorage data
            if (parsedData.customer && !parsedData.customer.address) {
              parsedData.customer.address = parsedData.customer.address || 'Address not provided';
            }
            setInvoiceData(parsedData);
          } else {
            toast.error('Invoice data not found');
            navigate('/saleslist');
          }
        }
      } catch (error) {
        console.error('Error loading invoice data:', error);
        toast.error('Failed to load invoice data');
        navigate('/saleslist');
      }
    };

    if (saleData || (!isPreview && localStorage.getItem('invoiceData'))) {
      loadInvoiceData();
    }
  }, [navigate, effectiveSaleId, isPreview, saleData, stores, products]);

  if (isLoadingSale || !invoiceData) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-gray-500">Loading invoice...</div>
      </div>
    );
  }

  const formatCurrency = (amount) => {
    amount = parseFloat(amount) || 0;
    return amount.toLocaleString('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 });
  };

  /** Opens WhatsApp with a short bill summary addressed to the customer. */
  const handleWhatsApp = () => {
    if (!invoiceData) return;
    const money = (v) => `Rs ${Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const lines = [
      `Dear ${invoiceData.customer?.name || 'Customer'},`,
      `Thank you for shopping at ${invoiceData.store?.store_name || 'our store'}.`,
      `Invoice ${invoiceData.invoice_id} dated ${new Date(invoiceData.date).toLocaleDateString('en-IN')}`,
      ...(invoiceData.items || []).map((it) => `• ${it.name}${parseFloat(it.weight) ? ` ${it.weight} g` : ''}${it.huid ? ` (HUID ${it.huid})` : ''}`),
      `Bill amount: ${money(invoiceData.payment?.total)}`,
    ];
    if (invoiceData.payment?.balance_due > 0) lines.push(`Balance due: ${money(invoiceData.payment.balance_due)}`);
    lines.push('Please visit again!');
    const digits = String(invoiceData.customer?.mobile || '').replace(/\D/g, '');
    const to = digits.length === 10 ? `91${digits}` : digits;
    window.open(`https://wa.me/${to}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    if (!invoiceRef.current) return;
    
    setIsDownloading(true);
    
    const opt = {
      margin: [0.5, 0.5, 0.5, 0.5],
      filename: `${invoiceData.invoice_id || invoiceData.sale_id || 'Invoice'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2,
        useCORS: true,
        letterRendering: true,
        allowTaint: false
      },
      jsPDF: { 
        unit: 'in', 
        format: 'a4', 
        orientation: 'portrait',
        compress: true
      },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
    };

    html2pdf()
      .set(opt)
      .from(invoiceRef.current)
      .save()
      .then(() => {
        toast.success('PDF downloaded successfully!');
        setTimeout(() => {
          setIsDownloading(false);
          navigate('/saleslist');
        }, 3000);
      })
      .catch(error => {
        console.error('PDF generation failed:', error);
        toast.error('Failed to download PDF');
        setIsDownloading(false);
      });
  };

  // Calculate GST, CGST, SGST
  const totalGST = (invoiceData?.items?.reduce((sum, item) => sum + (parseFloat(item.gst_amount) || 0), 0)) || 0;
  // Prefer the split stored on the bill (handles inter-state IGST); fall back to half/half
  const hasStoredSplit = saleData && !isPreview && (parseFloat(saleData.cgst_amount) || parseFloat(saleData.igst_amount));
  const isInterstate = !!(saleData && !isPreview && saleData.is_interstate);
  const igst = hasStoredSplit ? parseFloat(saleData.igst_amount) || 0 : 0;
  const cgst = hasStoredSplit ? parseFloat(saleData.cgst_amount) || 0 : (isInterstate ? 0 : totalGST / 2);
  const sgst = hasStoredSplit ? parseFloat(saleData.sgst_amount) || 0 : (isInterstate ? 0 : totalGST / 2);
  const roundOff = saleData && !isPreview ? parseFloat(saleData.round_off) || 0 : 0;
  const isCancelled = !!(saleData && !isPreview && saleData.status === 'Cancelled');
  const payments = (saleData && !isPreview && Array.isArray(saleData.Payments)) ? saleData.Payments : [];
  const showHuid = (invoiceData?.items || []).some((item) => item.huid);

  // Add a date formatting helper
  const formatDate = (dateStr) => dateStr ? new Date(dateStr).toLocaleDateString('en-IN') : '-';

  return (
    <>
      {/* Print Styles */}
      <style jsx>{`
        @media print {
          @page {
            size: A4;
            margin: 0.5in;
          }
          
          body {
            -webkit-print-color-adjust: exact;
            color-adjust: exact;
          }
          
          .print-container {
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            border: none !important;
            font-size: 12px !important;
            line-height: 1.4 !important;
          }
          
          .print-table {
            width: 100% !important;
            border-collapse: collapse !important;
            margin-bottom: 10px !important;
          }
          
          .print-table th,
          .print-table td {
            padding: 4px !important;
            font-size: 10px !important;
            border: 1px solid #000 !important;
            word-wrap: break-word !important;
            max-width: none !important;
          }
          
          .print-header {
            margin-bottom: 15px !important;
          }
          
          .print-summary {
            width: 40% !important;
            float: right !important;
            margin-top: 10px !important;
          }
          
          .no-break {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
        }
      `}</style>

      <div className="bg-[#f6f6f7] min-h-screen py-8 print:bg-white print:py-0">
        {/* Header (Hidden in Print) */}
        <div className="print:hidden flex justify-between items-center max-w-4xl mx-auto mb-6 px-4">
          <button
            className="flex items-center text-gray-600 hover:text-primary-700"
            onClick={() => navigate('/saleslist')}
            disabled={isDownloading}
          >
            <FiArrowLeft className="mr-2" /> Back to Sales
          </button>
          <div className="flex gap-4">
            <button
              className="btn btn-gold"
              onClick={handlePrint}
              disabled={isDownloading}
            >
              <FiPrinter className="mr-2" /> Print
            </button>
            <button
              className="btn btn-secondary"
              onClick={handleWhatsApp}
              disabled={isDownloading || !invoiceData}
              title="Send bill summary on WhatsApp"
            >
              <FiSend className="mr-2" /> WhatsApp
            </button>
            <button
              className="btn bg-emerald-600 text-white shadow-sm hover:bg-emerald-500"
              onClick={handleDownloadPDF}
              disabled={isDownloading}
            >
              <FiDownload className="mr-2" /> Download PDF
            </button>
          </div>
        </div>

        {/* Spinner/message while downloading PDF */}
        <BusyIndicator show={isDownloading} label="Generating PDF…" />

        {/* Invoice Content */}
        <div
          ref={invoiceRef}
          className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6 print:shadow-none print:p-0 border border-zinc-300 print:border-none print-container"
          style={{ fontFamily: 'Arial, sans-serif' }}
        >
          {/* Branding */}
          <div className="flex justify-between items-start border-b-2 border-zinc-900 pb-4 mb-4 print-header no-break">
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-zinc-900 mb-2 print:text-xl">
                {invoiceData?.store?.store_name || 'Store Name'}
              </h1>
              <div className="text-sm text-gray-700 space-y-1">
                <p>{invoiceData?.store?.address || 'Address'}</p>
                <p>Phone: {invoiceData?.store?.phone || '-'}</p>
                <p>GSTIN: {invoiceData?.store?.GSTIN || '-'}</p>
              </div>
            </div>
          </div>

          {/* Invoice Info & Customer Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 no-break">
            {/* Left Side - Invoice Info */}
            <div>
              <div className="text-lg font-bold text-gray-800 mb-2">
                {invoiceData.invoice_id ? `Invoice #${invoiceData.invoice_id}` : 'Invoice'}
              </div>
              <div className="text-sm text-gray-600 space-y-1">
                <div>Date: {formatDate(invoiceData.date)}</div>
                {isInterstate && <div>Supply: Inter-state (IGST)</div>}
                {saleData?.irn && (
                  <div className="text-[11px] leading-snug">
                    <div className="break-all">IRN: <span className="font-mono">{saleData.irn}</span></div>
                    {saleData.irn_ack_no && <div>Ack No: {saleData.irn_ack_no}{saleData.irn_ack_date ? ` · ${formatDate(saleData.irn_ack_date)}` : ''}</div>}
                    {saleData.irn_signed_qr && (
                      <div className="mt-2">
                        <QRCodeSVG value={saleData.irn_signed_qr} size={110} level="L" />
                        <div className="mt-0.5 text-[10px] text-gray-500">e-Invoice QR</div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              {isCancelled && (
                <div className="mt-3 inline-block rounded-md border-2 border-rose-600 px-3 py-1 text-sm font-bold uppercase tracking-widest text-rose-600">
                  Cancelled
                  {saleData?.cancel_reason && (
                    <span className="ml-2 text-xs font-medium normal-case tracking-normal">— {saleData.cancel_reason}</span>
                  )}
                </div>
              )}
            </div>

            {/* Right Side - Customer & Payment Info */}
            <div>
              <div className="mb-4">
                <div className="font-semibold text-gray-700 mb-2">Billed To:</div>
                <div className="text-sm space-y-1">
                  <div className="font-bold">{invoiceData.customer?.name}</div>
                  <div>{invoiceData.customer?.mobile}</div>
                  {invoiceData.customer?.address && invoiceData.customer.address !== 'Address will appear here' && (
                    <div>{invoiceData.customer.address}</div>
                  )}
                  {!isPreview && saleData?.Customer?.gstin && <div>GSTIN: {saleData.Customer.gstin}</div>}
                  {!isPreview && saleData?.Customer?.pan_number && <div>PAN: {saleData.Customer.pan_number}</div>}
                </div>
              </div>
              
              <div className="text-sm space-y-1">
                <div><span className="font-semibold">Payment Mode:</span> {invoiceData.payment?.mode}</div>
                {payments.length > 1 && payments.map((p) => (
                  <div key={p.payment_id} className="pl-3 text-gray-600">
                    {p.payment_mode}: {formatCurrency(p.amount)}{p.reference_no ? ` (${p.reference_no})` : ''}
                  </div>
                ))}
                {invoiceData.payment?.is_credit && invoiceData.payment?.initial_payment !== undefined && (
                  <div><span className="font-semibold">Initial Payment:</span> {formatCurrency(invoiceData.payment?.initial_payment)}</div>
                )}
              </div>
            </div>
          </div>
 
          {/* Items Table */}
          <div className="mb-6 no-break">
            <div className="overflow-x-auto">
              <table className="w-full border border-gray-300 text-xs print-table">
                <thead className="bg-zinc-100">
                  <tr>
                    <th className="p-2 border border-gray-300 text-center">#</th>
                    <th className="p-2 border border-gray-300">Item</th>
                    <th className="p-2 border border-gray-300">HSN</th>
                    {showHuid && <th className="p-2 border border-gray-300">HUID</th>}
                    <th className="p-2 border border-gray-300">Qty</th>
                    <th className="p-2 border border-gray-300">Wt(g)</th>
                    <th className="p-2 border border-gray-300">Purity</th>
                    <th className="p-2 border border-gray-300">Rate/g</th>
                    <th className="p-2 border border-gray-300">VA</th>
                    <th className="p-2 border border-gray-300">GST</th>
                    <th className="p-2 border border-gray-300">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoiceData.items?.map((item, idx) => (
                    <tr key={item.id || idx}>
                      <td className="p-2 border border-gray-300 text-center text-xs">{idx + 1}</td>
                      <td className="p-2 border border-gray-300 text-xs" style={{ maxWidth: '120px', wordWrap: 'break-word' }}>
                        {item.name}
                        {stonesOf(item.product_id).map((s) => (
                          <div key={s.stone_id} className="text-[10px] leading-tight text-gray-600">
                            {s.pieces > 1 ? `${s.pieces} × ` : ''}{s.stone_type}{s.shape ? ` ${s.shape}` : ''} {parseFloat(s.carat_weight)} ct
                            {[s.color, s.clarity, s.cut].filter(Boolean).length ? ` · ${[s.color, s.clarity, s.cut].filter(Boolean).join('/')}` : ''}
                            {s.certificate_no ? ` · ${s.certificate_lab || 'Cert'} ${s.certificate_no}` : ''}
                          </div>
                        ))}
                      </td>
                      <td className="p-2 border border-gray-300 text-xs text-center">{item.hsn_code || '-'}</td>
                      {showHuid && <td className="p-2 border border-gray-300 text-xs text-center font-mono">{item.huid || '-'}</td>}
                      <td className="p-2 border border-gray-300 text-xs text-center">{item.quantity}</td>
                      <td className="p-2 border border-gray-300 text-xs text-center">{item.weight}</td>
                      <td className="p-2 border border-gray-300 text-xs text-center">{item.purity}</td>
                      <td className="p-2 border border-gray-300 text-xs text-right">
                        ₹{(parseFloat(item.rate_per_gram) || 0).toFixed(0)}
                      </td>
                      <td className="p-2 border border-gray-300 text-xs text-center">
                        {item.value_added ? `${item.value_added}%` : '-'}
                      </td>
                      <td className="p-2 border border-gray-300 text-xs text-center">
                        {item.gst_percentage ? `${item.gst_percentage}%` : '-'}
                      </td>
                      <td className="p-2 border border-gray-300 text-xs text-right">
                        {formatCurrency(item.price || item.total_price || 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Exchange Items */}
          {invoiceData.exchangeProducts?.length > 0 && (
            <div className="mb-6 no-break">
              <div className="font-semibold text-gray-700 mb-2 text-sm">Exchange Products:</div>
              <div className="overflow-x-auto">
                <table className="w-full border border-gray-300 text-xs print-table">
                  <thead className="bg-zinc-50">
                    <tr>
                      <th className="p-2 border border-gray-300">Item</th>
                      <th className="p-2 border border-gray-300">Weight (g)</th>
                      <th className="p-2 border border-gray-300">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoiceData.exchangeProducts.map((item, idx) => (
                      <tr key={item.id || idx}>
                        <td className="p-2 border border-gray-300 text-xs">{item.exchange_product_name}</td>
                        <td className="p-2 border border-gray-300 text-xs text-center">{item.weight}</td>
                        <td className="p-2 border border-gray-300 text-xs text-right">{formatCurrency(item.value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
 
          {/* Summary */}
          <div className="flex justify-end mb-6 no-break">
            <div className="w-full md:w-1/2 bg-zinc-50 rounded p-4 border border-zinc-200 print-summary">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="font-medium">Subtotal:</span>
                  <span>{formatCurrency(invoiceData.payment?.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Discount:</span>
                  <span>{formatCurrency(invoiceData.payment?.discount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Exchange Value:</span>
                  <span>{formatCurrency((invoiceData.exchangeProducts || []).reduce((sum, item) => sum + (parseFloat(item.value) || 0), 0))}</span>
                </div>
                {igst > 0 || isInterstate ? (
                  <div className="flex justify-between">
                    <span className="font-medium">IGST:</span>
                    <span>{formatCurrency(igst || totalGST)}</span>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between">
                      <span className="font-medium">CGST:</span>
                      <span>{formatCurrency(cgst)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium">SGST:</span>
                      <span>{formatCurrency(sgst)}</span>
                    </div>
                  </>
                )}
                {roundOff !== 0 && (
                  <div className="flex justify-between">
                    <span className="font-medium">Round Off:</span>
                    <span>{roundOff > 0 ? '+' : '−'}{formatCurrency(Math.abs(roundOff))}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-zinc-300 font-bold text-base">
                  <span>Total:</span>
                  <span>{formatCurrency(invoiceData.payment?.total)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Terms & Footer */}
          <div className="mt-8 pt-4 border-t border-gray-200 no-break">
            <div className="text-zinc-900 font-semibold text-sm text-center mb-6">Thank you for your purchase!</div>
            
            {/* Signature Area */}
            <div className="flex justify-between mt-8">
              <div className="text-center">
                <div className="border-t border-gray-400 w-48 mb-2"></div>
                <div className="text-sm text-gray-600">Customer Signature</div>
              </div>
              <div className="text-center">
                <div className="border-t border-gray-400 w-48 mb-2"></div>
                <div className="text-sm text-gray-600">Authorized Signature</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
 
export default Invoice;
 