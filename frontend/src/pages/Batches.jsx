
import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Batches() {
  const [batches, setBatches] = useState([]);
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const emptyForm = {
    product: "",
    supplier: "",
    batch_number: "",
    manufacturing_date: "",
  };

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const fetchData = async () => {
    try {
      const [b, p, s] = await Promise.all([
        api.get("batches/"),
        api.get("products/"),
        api.get("suppliers/"),
      ]);

      setBatches(b.data);
      setProducts(p.data);
      setSuppliers(s.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      manufacturing_date: form.manufacturing_date || null,
    };

    try {
      if (editingId) {
        await api.put(`batches/${editingId}/`, payload);
      } else {
        await api.post("batches/", payload);
      }

      setForm(emptyForm);
      setEditingId(null);
      fetchData();
    } catch (error) {
      console.error(error.response?.data || error);
      alert("Unable to save batch. Check product, supplier and batch number.");
    }
  };

  const handleEdit = (batch) => {
    setForm({
      product: batch.product,
      supplier: batch.supplier,
      batch_number: batch.batch_number,
      manufacturing_date: batch.manufacturing_date || "",
    });

    setEditingId(batch.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this batch?")) return;

    try {
      await api.delete(`batches/${id}/`);
      fetchData();
    } catch (error) {
      console.error(error.response?.data || error);
      alert("Unable to delete batch. Check whether returns are linked to it.");
    }
  };

  return (
    <div className="page-content">
      <h2>Batch Management</h2>

      <form onSubmit={handleSubmit}>
        <select
          value={form.product}
          onChange={(e) => setForm({...form, product: e.target.value})}
          required
        >
          <option value="">Select Product</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>

        <select
          value={form.supplier}
          onChange={(e) => setForm({...form, supplier: e.target.value})}
          required
        >
          <option value="">Select Supplier</option>
          {suppliers.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

        <input
          placeholder="Batch Number"
          value={form.batch_number}
          onChange={(e) => setForm({...form, batch_number: e.target.value})}
          required
        />

        <label>Manufacturing Date</label>
        <input
          type="date"
          value={form.manufacturing_date}
          onChange={(e) => setForm({...form, manufacturing_date: e.target.value})}
        />

        <button type="submit">
          {editingId ? "Update Batch" : "Add Batch"}
        </button>

        {editingId && (
          <button type="button" onClick={() => {
            setEditingId(null);
            setForm(emptyForm);
          }}>
            Cancel
          </button>
        )}
      </form>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Product</th>
            <th>Supplier</th>
            <th>Batch Number</th>
            <th>Manufacturing Date</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {batches.map((batch) => (
            <tr key={batch.id}>
              <td>{batch.id}</td>
              <td>{products.find(p => p.id === batch.product)?.name || batch.product}</td>
              <td>{suppliers.find(s => s.id === batch.supplier)?.name || batch.supplier}</td>
              <td>{batch.batch_number}</td>
              <td>{batch.manufacturing_date || "N/A"}</td>
              <td>
                <button onClick={() => handleEdit(batch)}>Edit</button>
                <button onClick={() => handleDelete(batch.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
