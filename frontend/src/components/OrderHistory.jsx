// src/components/OrderHistory.jsx
import { useGetOrdersQuery } from '../app/api';

export default function OrderHistory() {
  const { data } = useGetOrdersQuery();
  return (
    <div className="card" style={{ minWidth: '500px' }}>
      <h3>Order History</h3>
      <table className="table">
        <thead><tr><th>#</th><th>Customer</th><th>Status</th><th>Total</th><th>Date</th></tr></thead>
        <tbody>
        {data?.map(o => (
          <tr key={o.id}>
            <td>{o.id}</td>
            <td>{o.customer_name}</td>
            <td>{o.status}</td>
            <td>₹{Number(o.total_amount).toFixed(2)}</td>
            <td>{new Date(o.created_at).toLocaleString()}</td>
          </tr>
        ))}
        </tbody>
      </table>
    </div>
  );
}
