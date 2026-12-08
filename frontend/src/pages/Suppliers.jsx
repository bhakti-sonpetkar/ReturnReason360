
import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState({
    name: "",
    contact_email: "",
    phone: "",
  });
  const [editingId, setEditingId] = useState(null);

  const fetchSuppliers = async () => {
    try {
      const res = await api.get("suppliers/");
      setSuppliers(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await api.put(`suppliers/${editingId}/`, form);
      } else {
        await api.post("suppliers/", form);
      }

      setForm({ name: "", contact_email: "", phone: "" });
      setEditingId(null);
      fetchSuppliers();
    } catch (error) {
      console.error(error.response?.data || error);
      alert("Unable to save supplier.");
    }
  };

  const handleEdit = (supplier) => {
    setForm({
      name: supplier.name || "",
      contact_email: supplier.contact_email || "",
      phone: supplier.phone || "",
    });
    setEditingId(supplier.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this supplier?")) return;

    try {
      await api.delete(`suppliers/${id}/`);
      fetchSuppliers();
    } catch (error) {
      console.error(error.response?.data || error);
      alert("Unable to delete supplier. It may be linked to existing batches.");
    }
  };

  return (
    <div className="page-content">
      <h2>Supplier Management</h2>

      <form onSubmit={handleSubmit}>
        <input
          placeholder="Supplier Name"
          value={form.name}
          onChange={(e) => setForm({...form, name: e.target.value})}
          required
        />

        <input
          type="email"
          placeholder="Contact Email"
          value={form.contact_email}
          onChange={(e) => setForm({...form, contact_email: e.target.value})}
          required
        />

        <input
          placeholder="Phone"
          value={form.phone}
          onChange={(e) => setForm({...form, phone: e.target.value})}
        />

        <button type="submit">
          {editingId ? "Update Supplier" : "Add Supplier"}
        </button>

        {editingId && (
          <button type="button" onClick={() => {
            setEditingId(null);
            setForm({name: "", contact_email: "", phone: ""});
          }}>
            Cancel
          </button>
        )}
      </form>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {suppliers.map((supplier) => (
            <tr key={supplier.id}>
              <td>{supplier.id}</td>
              <td>{supplier.name}</td>
              <td>{supplier.contact_email}</td>
              <td>{supplier.phone}</td>
              <td>
                <button onClick={() => handleEdit(supplier)}>Edit</button>
                <button onClick={() => handleDelete(supplier.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
