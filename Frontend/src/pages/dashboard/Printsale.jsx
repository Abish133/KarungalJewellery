import { Navigate, useParams } from 'react-router-dom';

/**
 * Old print route (/print-sale/:id/:type). It used to render sample data;
 * it now forwards to the real invoice screens, which print from the saved bill.
 */
const PrintSale = () => {
  const { id, type } = useParams();
  if (!id || !/^\d+$/.test(id)) return <Navigate to={type === 'estimate' ? '/estimateslist' : '/saleslist'} replace />;
  return <Navigate to={type === 'estimate' ? `/estimateviewinvoice/${id}` : `/invoice/${id}`} replace />;
};

export default PrintSale;
