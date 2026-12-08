
import { useEffect, useState } from "react";
import api from "../api/axios";
import {
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Package,
  RotateCcw,
  Sparkles,
  X,
  AlertCircle,
  Loader2,
} from "lucide-react";

export default function Returns() {
  const emptyForm = {
    product: "",
    batch: "",
    reason: "",
    customer_feedback: "",
  };

  const [returns, setReturns] = useState([]);
  const [products, setProducts] = useState([]);
  const [batches, setBatches] = useState([]);
  const [reasonChoices, setReasonChoices] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [aiLoadingId, setAiLoadingId] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [error, setError] = useState("");

  // Fetch all required data
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [r, p, b, options] = await Promise.all([
        api.get("returns/"),
        api.get("products/"),
        api.get("batches/"),
        api.options("returns/"),
      ]);

      setReturns(
        Array.isArray(r.data) ? r.data : r.data.results || []
      );

      setProducts(
        Array.isArray(p.data) ? p.data : p.data.results || []
      );

      setBatches(
        Array.isArray(b.data) ? b.data : b.data.results || []
      );

      setReasonChoices(
        options.data.actions?.POST?.reason?.choices || []
      );
    } catch (err) {
      console.error(err.response?.data || err);
      setError("Unable to load return data. Check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "product" ? { batch: "" } : {}),
    }));
  };

  // Create or update return
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      product: Number(form.product),
      batch: form.batch ? Number(form.batch) : null,
    };

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await api.patch(`returns/${editingId}/`, payload);
      } else {
        await api.post("returns/", payload);
      }

      setForm(emptyForm);
      setEditingId(null);
      setAiResult(null);

      await fetchData();
    } catch (err) {
      console.error(err.response?.data || err);

      alert(
        JSON.stringify(
          err.response?.data || "Unable to save return."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  // Analyze an existing return using AI
  const handleAnalyzeWithAI = async (returnId) => {
    try {
      setAiLoadingId(returnId);
      setError("");
      setAiResult(null);

      const response = await api.post("ai/analyze/", {
        return_id: returnId,
      });

      if (!response.data.success) {
        throw new Error(
          response.data.message || "AI analysis failed."
        );
      }

      setAiResult(response.data);

      await fetchData();

    } catch (err) {
      console.error(
        "AI Analysis Error:",
        err.response?.data || err
      );

      alert(
        err.response?.data?.message ||
        err.message ||
        "AI analysis failed. Check backend logs."
      );
    } finally {
      setAiLoadingId(null);
    }
  };

  // Edit return
  const handleEdit = (item) => {
    setForm({
      product: String(
        typeof item.product === "object"
          ? item.product.id
          : item.product
      ),
      batch: item.batch
        ? String(
            typeof item.batch === "object"
              ? item.batch.id
              : item.batch
          )
        : "",
      reason: item.reason || "",
      customer_feedback: item.customer_feedback || "",
    });

    setEditingId(item.id);
    setAiResult(null);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Cancel edit
  const handleCancel = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  // Delete return
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this return?")) {
      return;
    }

    try {
      await api.delete(`returns/${id}/`);
      await fetchData();
    } catch (err) {
      console.error(err.response?.data || err);
      alert("Unable to delete return.");
    }
  };

  // Helper functions
  const getProductName = (item) => {
    if (item.product_name) return item.product_name;

    if (typeof item.product === "object" && item.product !== null) {
      return item.product.name || "Unknown Product";
    }

    return (
      products.find(
        (p) => String(p.id) === String(item.product)
      )?.name || `Product #${item.product}`
    );
  };

  const getBatchNumber = (item) => {
    if (!item.batch) return "N/A";

    if (typeof item.batch === "object") {
      return item.batch.batch_number || "N/A";
    }

    return (
      batches.find(
        (b) => String(b.id) === String(item.batch)
      )?.batch_number || "N/A"
    );
  };

  const getCategory = (item) =>
    item.ai_category || "Pending";

  const getSeverity = (item) =>
    item.ai_severity || "Pending";

  const defectiveCount = returns.filter(
    (item) => item.ai_category === "DEFECTIVE"
  ).length;

  const pendingCount = returns.filter(
    (item) => !item.ai_category
  ).length;

  return (
    <div className="p-6 space-y-6">

      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Product Returns
          </h1>
          <p className="text-gray-500 mt-1">
            Manage returns and analyze product quality issues.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Total Returns"
          value={returns.length}
          icon={<RotateCcw size={22} />}
        />

        <StatCard
          title="Defective Returns"
          value={defectiveCount}
          icon={<AlertCircle size={22} />}
        />

        <StatCard
          title="Pending AI Analysis"
          value={pendingCount}
          icon={<Sparkles size={22} />}
        />
      </div>

      {/* Return Form */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-5">
          <Package className="text-blue-600" size={22} />
          <h2 className="text-lg font-semibold text-gray-800">
            {editingId ? "Update Return" : "Add New Return"}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div>
              <label className="block text-sm font-medium mb-2">
                Product
              </label>

              <select
                name="product"
                value={form.product}
                onChange={handleChange}
                required
                className="w-full border rounded-lg p-3"
              >
                <option value="">Select Product</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Batch (Optional)
              </label>

              <select
                name="batch"
                value={form.batch}
                onChange={handleChange}
                className="w-full border rounded-lg p-3"
              >
                <option value="">Select Batch</option>

                {batches
                  .filter(
                    (b) =>
                      !form.product ||
                      String(b.product) === String(form.product)
                  )
                  .map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.batch_number}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Return Reason
              </label>

              <select
                name="reason"
                value={form.reason}
                onChange={handleChange}
                required
                className="w-full border rounded-lg p-3"
              >
                <option value="">Select Return Reason</option>

                {reasonChoices.map((choice) => (
                  <option key={choice.value} value={choice.value}>
                    {choice.display_name || choice.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Customer Feedback
            </label>

            <textarea
              name="customer_feedback"
              value={form.customer_feedback}
              onChange={handleChange}
              required
              rows={4}
              placeholder="Describe the customer's product complaint..."
              className="w-full border rounded-lg p-3 resize-none"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving || aiLoadingId !== null || !reasonChoices.length}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {editingId ? <Pencil size={17} /> : <Plus size={17} />}
              {saving
                ? "Saving..."
                : editingId
                ? "Update Return"
                : "Add Return"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={handleCancel}
                className="flex items-center gap-2 px-5 py-2.5 border rounded-lg hover:bg-gray-100"
              >
                <X size={17} />
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* AI Analysis Results */}
      {aiResult?.analysis && (
        <div className="bg-white border border-purple-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="text-purple-600" size={22} />
            <h2 className="text-lg font-semibold text-gray-800">
              AI Root Cause Analysis
            </h2>
          </div>

          <p className="text-sm text-gray-500 mb-5">
            Return ID: #{aiResult.return_id}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ResultCard
              title="Category"
              value={aiResult.analysis.category}
            />

            <ResultCard
              title="Severity"
              value={aiResult.analysis.severity}
            />

            <ResultCard
              title="Root Cause"
              value={aiResult.analysis.root_cause}
              fullWidth
            />

            <ResultCard
              title="Explanation"
              value={aiResult.analysis.explanation}
              fullWidth
            />

            <ResultCard
              title="Suggested Corrective Action"
              value={aiResult.analysis.suggested_action}
              fullWidth
            />
          </div>
        </div>
      )}

      {/* Returns Table */}
      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        <div className="p-5 border-b">
          <h2 className="text-lg font-semibold text-gray-800">
            Return Records
          </h2>
        </div>

        {loading ? (
          <p className="p-8 text-center text-gray-500">
            Loading return records...
          </p>
        ) : error ? (
          <p className="p-8 text-center text-red-600">
            {error}
          </p>
        ) : returns.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            <Package size={35} className="mx-auto mb-3" />
            No return records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-4">ID</th>
                  <th className="p-4">Product</th>
                  <th className="p-4">Batch</th>
                  <th className="p-4">Reason</th>
                  <th className="p-4">Customer Feedback</th>
                  <th className="p-4">AI Category</th>
                  <th className="p-4">Severity</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {returns.map((item) => (
                  <tr key={item.id} className="border-t hover:bg-gray-50">
                    <td className="p-4 font-medium">
                      #{item.id}
                    </td>

                    <td className="p-4">
                      {getProductName(item)}
                    </td>

                    <td className="p-4">
                      {getBatchNumber(item)}
                    </td>

                    <td className="p-4">
                      {item.reason}
                    </td>

                    <td className="p-4 max-w-xs">
                      <p className="line-clamp-2">
                        {item.customer_feedback}
                      </p>
                    </td>

                    <td className="p-4">
                      <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700">
                        {getCategory(item)}
                      </span>
                    </td>

                    <td className="p-4">
                      {getSeverity(item)}
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAnalyzeWithAI(item.id)}
                          disabled={aiLoadingId !== null || saving}
                          title="Analyze with AI"
                          className="p-2 text-purple-600 hover:bg-purple-50 rounded disabled:opacity-50"
                        >
                          {aiLoadingId === item.id ? (
                            <Loader2 size={17} className="animate-spin" />
                          ) : (
                            <Sparkles size={17} />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          title="Edit"
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          title="Delete"
                          className="p-2 text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// Statistics Card
function StatCard({ title, value, icon }) {
  return (
    <div className="bg-white border rounded-xl p-5 shadow-sm">
      <div className="flex justify-between items-center">
        <p className="text-gray-500 text-sm">{title}</p>
        <span className="text-blue-600">{icon}</span>
      </div>

      <h2 className="text-2xl font-bold text-gray-800 mt-3">
        {value}
      </h2>
    </div>
  );
}

// AI Result Card
function ResultCard({ title, value, fullWidth }) {
  return (
    <div
      className={`p-4 bg-gray-50 rounded-lg ${
        fullWidth ? "md:col-span-2" : ""
      }`}
    >
      <p className="text-sm text-gray-500 mb-1">
        {title}
      </p>

      <p className="font-medium text-gray-800 whitespace-pre-wrap">
        {value || "Not available"}
      </p>
    </div>
  );
}
