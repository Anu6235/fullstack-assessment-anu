// src/components/ProductForm.jsx
import { useEffect, useState } from 'react';
import { useAddProductMutation, useEditProductMutation } from '../app/api';
import { useRole } from '../context/RoleContext';

export default function ProductForm({ editing, onDone }) {
  const { role } = useRole();
  const [addProduct] = useAddProductMutation();
  const [editProduct] = useEditProductMutation();

  const [form, setForm] = useState({ sku: '', name: '', price: '', description: '', initial_quantity: 0 });

  useEffect(() => { if (editing) {
    setForm({ sku: editing.sku, name: editing.name, price: editing.price, description: editing.description || '' });
  }}, [editing]);

  if (role !== 'Admin') return null;

  const submit = async (e) => {
    e.preventDefault();
    if (editing) {
      await editProduct({ id: editing.id, ...form });
    } else {
      await addProduct({ ...form, price: Number(form.price), initial_quantity: Number(form.initial_quantity) });
    }
    onDone?.();
    setForm({ sku: '', name: '', price: '', description: '', initial_quantity: 0 });
  };

  return (
    <form className="card" onSubmit={submit}>
      <h3>{editing ? 'Edit Product' : 'Add Product'}</h3>
      <input placeholder="SKU" value={form.sku} onChange={e=>setForm({...form, sku:e.target.value})} required disabled={!!editing}/>
      <input placeholder="Name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} required/>
      <input placeholder="Price" type="number" step="0.01" value={form.price} onChange={e=>setForm({...form, price:e.target.value})} required/>
      {!editing && (
        <input placeholder="Initial Qty" type="number" min="0" value={form.initial_quantity}
               onChange={e=>setForm({...form, initial_quantity:e.target.value})}/>
      )}
      <textarea placeholder="Description" value={form.description} onChange={e=>setForm({...form, description:e.target.value})}/>
      <button type="submit">{editing ? 'Save' : 'Create'}</button>
    </form>
  );
}
