
import { useEffect, useState } from "react";
import api from "../api/axios";

export default function CorrectiveActions() {
  const emptyForm = {
    return_record: "",
    description: "",
    assigned_to: "",
    status: "PENDING",
  };

  const [actions, setActions] = useState([]);
  const [returns, setReturns] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");

  const statusChoices = [
    { value: "PENDING", label: "Pending" },
    { value: "IN_PROGRESS", label: "In Progress" },
    { value: "COMPLETED", label: "Completed" },
  ];

  const fetchData = async () => {
    setFetching(true);
    setError("");

    try {
      const [actionsResponse, returnsResponse] = await Promise.all([
        api.get("corrective-actions/"),
        api.get("returns/"),
      ]);

      const actionData = actionsResponse.data;
      const returnData = returnsResponse.data;

      setActions(
        Array.isArray(actionData)
          ? actionData
          : actionData.results || []
      );

      setReturns(
        Array.isArray(returnData)
          ? returnData
          : returnData.results || []
      );
    } catch (err) {
      console.error("Fetch error:", err.response?.data || err.message);
      setError("Unable to load data. Please check your backend connection.");
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.return_record || !form.description.trim()) {
      alert("Please select a return and enter a description.");
      return;
    }

    const payload = {
      ...form,
      return_record: Number(form.return_record),
      description: form.description.trim(),
      assigned_to: form.assigned_to.trim(),
    };

    setLoading(true);

    try {
      if (editingId) {
        await api.patch(`corrective-actions/${editingId}/`, payload);
        alert("Corrective action updated successfully.");
      } else {
        await api.post("corrective-actions/", payload);
        alert("Corrective action created successfully.");
      }

      setForm(emptyForm);
      setEditingId(null);
      await fetchData();
    } catch (err) {
      console.error("Save error:", err.response?.data || err.message);
      alert(
        "Unable to save corrective action: " +
        JSON.stringify(err.response?.data || err.message)
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setForm({
      return_record: String(item.return_record),
      description: item.description || "",
      assigned_to: item.assigned_to || "",
      status: item.status,
    });

    setEditingId(item.id);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this action?")) {
      return;
    }

    try {
      await api.delete(`corrective-actions/${id}/`);
      await fetchData();
      alert("Corrective action deleted successfully.");
    } catch (err) {
      console.error("Delete error:", err.response?.data || err.message);
      alert("Unable to delete corrective action.");
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-700";
      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  const getStatusLabel = (status) => {
    const choice = statusChoices.find((item) => item.value === status);
    return choice ? choice.label : status;
  };

  const completed = actions.filter(
    (item) => item.status === "COMPLETED"
  ).length;

  const inProgress = actions.filter(
    (item) => item.status === "IN_PROGRESS"
  ).length;

  const pending = actions.filter(
    (item) => item.status === "PENDING"
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">

      {/* PAGE HEADER */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 text-sm font-medium text-indigo-600">
            ReturnReason360 / Management
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Corrective Actions
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Track investigations and manage preventive measures.
          </p>
        </div>

        <div className="rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3">
          <p className="text-xs font-medium text-indigo-600">
            TOTAL ACTIONS
          </p>
          <p className="text-2xl font-bold text-indigo-900">
            {actions.length}
          </p>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Actions
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {actions.length}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            All corrective actions
          </p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-amber-600">
            Pending
          </p>
          <h2 className="mt-2 text-3xl font-bold text-amber-700">
            {pending}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Awaiting action
          </p>
        </div>

        <div className="rounded-xl border border-blue-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-blue-600">
            In Progress
          </p>
          <h2 className="mt-2 text-3xl font-bold text-blue-700">
            {inProgress}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Currently being handled
          </p>
        </div>

        <div className="rounded-xl border border-green-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-green-600">
            Completed
          </p>
          <h2 className="mt-2 text-3xl font-bold text-green-700">
            {completed}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Successfully completed
          </p>
        </div>

      </div>

      {/* CREATE FORM */}
      <div className="mb-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
          <h2 className="text-lg font-bold text-slate-900">
            {editingId ? "Edit Corrective Action" : "Create Corrective Action"}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Add details about the investigation and preventive measures.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-7">

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

            {/* RETURN */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Select Return <span className="text-red-500">*</span>
              </label>

              <select
                name="return_record"
                value={form.return_record}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">Select a return</option>

                {returns.map((item) => (
                  <option key={item.id} value={item.id}>
                    Return #{item.id}
                  </option>
                ))}
              </select>
            </div>

            {/* ASSIGNED TO */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Assigned To
              </label>

              <input
                type="text"
                name="assigned_to"
                value={form.assigned_to}
                onChange={handleChange}
                placeholder="Enter responsible person"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {/* DESCRIPTION */}
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Corrective Action Description <span className="text-red-500">*</span>
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the corrective and preventive measure..."
                rows={4}
                required
                className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {/* STATUS */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Status
              </label>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                {statusChoices.map((choice) => (
                  <option key={choice.value} value={choice.value}>
                    {choice.label}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* BUTTONS */}
          <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Saving..."
                : editingId
                  ? "Update Action"
                  : "+ Create Action"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={handleCancel}
                className="rounded-lg border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Cancel
              </button>
            )}

          </div>

        </form>
      </div>

      {/* ACTION TRACKING */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Action Tracking
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Monitor and manage all corrective actions.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchData}
            disabled={fetching}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            {fetching ? "Refreshing..." : "↻ Refresh"}
          </button>
        </div>

        {error && (
          <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">

          <table className="w-full min-w-[850px] text-left">

            <thead className="bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Return ID</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Assigned To</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {fetching ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-sm text-slate-500">
                    Loading corrective actions...
                  </td>
                </tr>
              ) : actions.length > 0 ? (

                actions.map((item) => (
                  <tr
                    key={item.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-5 text-sm font-semibold text-slate-800">
                      #{item.id}
                    </td>

                    <td className="px-6 py-5 text-sm text-slate-600">
                      #{item.return_record}
                    </td>

                    <td className="max-w-xs px-6 py-5 text-sm leading-6 text-slate-700">
                      {item.description}
                    </td>

                    <td className="px-6 py-5 text-sm text-slate-600">
                      {item.assigned_to || "Unassigned"}
                    </td>

                    <td className="px-6 py-5">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(item.status)}`}>
                        {getStatusLabel(item.status)}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">

                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="rounded-md border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                        >
                          Delete
                        </button>

                      </div>
                    </td>
                  </tr>
                ))

              ) : (

                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <p className="font-semibold text-slate-700">
                      No corrective actions found
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      Create your first corrective action using the form above.
                    </p>
                  </td>
                </tr>

              )}

            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-6 py-4 text-xs text-slate-500">
          Showing {actions.length} corrective action(s)
        </div>

      </div>

    </div>
  );
}
