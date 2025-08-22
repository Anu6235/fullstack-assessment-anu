// src/components/OrderForm.jsx
import { useState } from 'react';
import { useCreateOrderMutation } from '../app/api';

export default function OrderForm({ products }) {
  const [createOrder] = useCreateOrderMutation();
  const [customer_name, setCustomerName] = useState('');
  const [lines, setLines] = useState([{ product_id: '', quantity: 1 }]);

  const addLine = () => setLines([...lines, { product_id: '', quantity: 1 }]);
  const updateLine = (i, patch) => setLines(lines.map((l, idx) => idx === i ? { ...l, ...patch } : l));
  const submit = async (e) => {
    e.preventDefault();
    const items = lines.filter(l => l.product_id && l.quantity > 0).map(l => ({ product_id: Number(l.product_id), quantity: Number(l.quantity) }));
    await createOrder({ customer_name, items });
    setCustomerName(''); setLines([{ product_id: '', quantity: 1 }]);
  };

  return (
    <form className="card" onSubmit={submit}>
      <h3>Place Order</h3>
      <input placeholder="Customer name" value={customer_name} onChange={e=>setCustomerName(e.target.value)} required />
      {lines.map((l, i) => (
        <div key={i} className="row">
          <select value={l.product_id} onChange={e=>updateLine(i, { product_id: e.target.value })} required>
            <option value="">Select product</option>
            {products?.map(p => <option key={p.id} value={p.id}>{p.sku} — {p.name} (Stock {p.stock?.quantity ?? 0})</option>)}
          </select>
          <input type="number" min="1" value={l.quantity} onChange={e=>updateLine(i, { quantity: e.target.value })} />
        </div>
      ))}
      <button type="button" onClick={addLine}>+ Add Item</button>
      <button type="submit">Submit Order</button>
    </form>
  );
}
