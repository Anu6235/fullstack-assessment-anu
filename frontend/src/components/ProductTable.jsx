// src/components/ProductTable.jsx
import { useRole } from '../context/RoleContext';
import { useDeleteProductMutation } from '../app/api';

export default function ProductTable({ products, onEdit }) {
  const { role } = useRole();
  const [deleteProduct] = useDeleteProductMutation();

  return (
    <table className="table">
      <thead>
        <tr>
          <th>SKU</th><th>Name</th><th>Price</th><th>Stock</th>{role === 'Admin' && <th>Actions</th>}
        </tr>
      </thead>
      <tbody>
        {products?.map(p => (
          <tr key={p.id}>
            <td>{p.sku}</td>
            <td>{p.name}</td>
            <td>₹{Number(p.price).toFixed(2)}</td>
            <td>{p.stock?.quantity ?? 0}</td>
            {role === 'Admin' && (
              <td>
                <button onClick={() => onEdit(p)}>Edit</button>
                <button onClick={() => deleteProduct(p.id)}>Delete</button>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
