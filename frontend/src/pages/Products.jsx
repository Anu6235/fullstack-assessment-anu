// src/pages/Products.jsx
import { useState } from 'react';
import { useGetProductsQuery } from '../app/api';
import ProductTable from '../components/ProductTable';
import ProductForm from '../components/ProductForm';
import { useRole } from '../context/RoleContext';

export default function Products() {
  const { data } = useGetProductsQuery();
  const [editing, setEditing] = useState(null);
  const { role, setRole } = useRole();

  return (
    <div className="page">
     <header className="header">
  <h2>Products</h2>
  <div>Role: <strong>{role}</strong></div>
</header>

      <div className="grid">
        <ProductTable products={data} onEdit={setEditing} />
        <ProductForm editing={editing} onDone={()=>setEditing(null)} />
      </div>
    </div>
  );
}
