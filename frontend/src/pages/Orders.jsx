// src/pages/Orders.jsx
import { useGetProductsQuery } from '../app/api';
import OrderForm from '../components/OrderForm';
import OrderHistory from '../components/OrderHistory';

export default function Orders() {
  const { data: products } = useGetProductsQuery();

  return (
    <div className="page">
      <header className="header"><h2>Orders</h2></header>
      <div className="grid" >
        <OrderForm products={products} />
        <OrderHistory />
      </div>
    </div>
  );
}
