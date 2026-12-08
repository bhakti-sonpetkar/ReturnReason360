
import { useEffect, useState } from "react";
import api from "../api/axios";

import {
  RotateCcw,
  Package,
  ClipboardCheck,
  TrendingDown,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import StatCard from "../components/StatCard";

const COLORS = [
  "#6366f1",
  "#f59e0b",
  "#10b981",
  "#94a3b8",
  "#ec4899",
];

const getList = (response) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;

  return [];
};

export default function Dashboard() {
  const [returns, setReturns] = useState([]);
  const [products, setProducts] = useState([]);
  const [batches, setBatches] = useState([]);
  const [actions, setActions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboardData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const results = await Promise.allSettled([
      api.get("returns/"),
      api.get("products/"),
      api.get("corrective-actions/"),
      api.get("batches/"),
     ]);
      const [returnRes, productRes, actionRes, batchRes] = results;

      // Returns and products are required for the dashboard.
      if (
        returnRes.status === "rejected" ||
        productRes.status === "rejected"
      ) {
        throw new Error("Unable to load returns or products API.");
      }

      setReturns(getList(returnRes.value));
      setProducts(getList(productRes.value));

      // Actions and batches are optional for displaying the other sections.
      setActions(
        actionRes.status === "fulfilled"
          ? getList(actionRes.value)
          : []
      );

      setBatches(
        batchRes.status === "fulfilled"
          ? getList(batchRes.value)
          : []
      );

      if (
        actionRes.status === "rejected" ||
        batchRes.status === "rejected"
      ) {
        console.warn(
          "Actions or batches API unavailable. Some dashboard information may be incomplete."
        );
      }
    } catch (err) {
      console.error("Dashboard API Error:", err);
      setError(
        err.message || "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="dashboard">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard">
        <p className="text-red-600 mb-4">{error}</p>

        <button
          onClick={() => fetchDashboardData()}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  // Lookup helpers

  const getProductName = (item) => {
    if (item.product_name) return item.product_name;

    const productId =
      typeof item.product === "object"
        ? item.product?.id
        : item.product;

    const product = products.find(
      (p) => String(p.id) === String(productId)
    );

    return product?.name || `Product #${productId}`;
  };

  const getBatchNumber = (item) => {
    if (item.batch_number) return item.batch_number;

    const batchId =
      typeof item.batch === "object"
        ? item.batch?.id
        : item.batch;

    if (!batchId) return "N/A";

    const batch = batches.find(
      (b) => String(b.id) === String(batchId)
    );

    return batch?.batch_number || `Batch #${batchId}`;
  };

  // Statistics

  const pendingActions = actions.filter(
    (item) =>
      item.status?.toLowerCase() === "pending"
  ).length;

  const affectedProducts = new Set(
    returns.map((item) =>
      typeof item.product === "object"
        ? item.product?.id
        : item.product
    )
  ).size;

  const analyzedReturns = returns.filter(
    (item) => Boolean(item.ai_category)
  ).length;

  // Monthly return analysis

  const currentYear = new Date().getFullYear();

  const monthlyReturns = Array.from(
    { length: 12 },
    (_, index) => {
      const month = new Date(
        currentYear,
        index
      ).toLocaleString("en-US", {
        month: "short",
      });

      const count = returns.filter((item) => {
        const rawDate =
          item.return_date ||
          item.created_at ||
          item.returned_at;

        if (!rawDate) return false;

        const date = new Date(rawDate);

        return (
          !Number.isNaN(date.getTime()) &&
          date.getFullYear() === currentYear &&
          date.getMonth() === index
        );
      }).length;

      return {
        month,
        returns: count,
      };
    }
  );

  // Return reason analysis

  const reasonCounts = returns.reduce((acc, item) => {
    const reason =
      item.ai_category ||
      item.reason ||
      "OTHER";

    acc[reason] = (acc[reason] || 0) + 1;

    return acc;
  }, {});

  const reasons = Object.entries(reasonCounts).map(
    ([name, value], index) => ({
      name: name.replaceAll("_", " "),
      value,
      color: COLORS[index % COLORS.length],
    })
  );

  // Recent returns

  const recentReturns = [...returns]
    .sort((a, b) => {
      const dateA = new Date(
        a.return_date || a.created_at || a.returned_at || 0
      ).getTime();

      const dateB = new Date(
        b.return_date || b.created_at || b.returned_at || 0
      ).getTime();

      if (dateA !== dateB) return dateB - dateA;

      return (b.id || 0) - (a.id || 0);
    })
    .slice(0, 5);

  return (
    <div className="dashboard">

      {/* Page Heading */}

      <div className="page-heading">
        <div>
          <h2>Overview</h2>
          <p>
            Monitor product returns and identify recurring issues.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="date-label">
            {new Date().toLocaleString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </span>

          <button
            onClick={() => fetchDashboardData(true)}
            disabled={refreshing}
            title="Refresh dashboard"
            className="p-2 rounded-lg border hover:bg-gray-100"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
            />
          </button>
        </div>
      </div>

      {/* Statistics */}

      <div className="stats-grid">

        <StatCard
          title="Total Returns"
          value={returns.length.toLocaleString()}
          subtitle="Total recorded returns"
          icon={RotateCcw}
        />

        <StatCard
          title="Return Rate"
          value="N/A"
          subtitle="Requires sales data"
          icon={TrendingDown}
        />

        <StatCard
          title="Affected Products"
          value={affectedProducts}
          subtitle="Products with reported returns"
          icon={Package}
        />

        <StatCard
          title="Pending Actions"
          value={pendingActions}
          subtitle="Require investigation"
          icon={ClipboardCheck}
        />

      </div>

      {/* Additional Information */}

      <div className="stats-grid">
        <StatCard
          title="Total Products"
          value={products.length}
          subtitle="Products registered"
          icon={Package}
        />

        <StatCard
          title="AI Analyzed"
          value={analyzedReturns}
          subtitle="Returns with AI category"
          icon={TrendingDown}
        />
      </div>

      {/* Charts */}

      <div className="charts-grid">

        {/* Monthly Trends */}

        <div className="panel trend-panel">

          <div className="panel-heading">
            <div>
              <h3>Return Trends</h3>
              <p>Monthly product return analysis</p>
            </div>

            <span className="chart-tag">
              {currentYear}
            </span>
          </div>

          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={monthlyReturns}>

              <defs>
                <linearGradient
                  id="returnGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#6366f1"
                    stopOpacity={0.3}
                  />

                  <stop
                    offset="95%"
                    stopColor="#6366f1"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />

              <Tooltip />

              <Area
                type="monotone"
                dataKey="returns"
                stroke="#6366f1"
                strokeWidth={3}
                fill="url(#returnGradient)"
              />

            </AreaChart>
          </ResponsiveContainer>

          {!returns.some(
            (item) =>
              item.return_date ||
              item.created_at ||
              item.returned_at
          ) && (
            <p className="text-xs text-gray-400 mt-2">
              Monthly trends require a return date field in the API.
            </p>
          )}

        </div>

        {/* Return Reasons */}

        <div className="panel reason-panel">

          <div className="panel-heading">
            <div>
              <h3>Return Reasons</h3>
              <p>Distribution by complaint category</p>
            </div>
          </div>

          {reasons.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>

                  <Pie
                    data={reasons}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                  >
                    {reasons.map((item) => (
                      <Cell
                        key={item.name}
                        fill={item.color}
                      />
                    ))}
                  </Pie>

                  <Tooltip />

                </PieChart>
              </ResponsiveContainer>

              <div className="reason-legend">
                {reasons.map((item) => (
                  <div
                    className="legend-item"
                    key={item.name}
                  >
                    <span
                      className="legend-dot"
                      style={{ background: item.color }}
                    />

                    <span>{item.name}</span>

                    <strong>{item.value}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p>No return reason data available.</p>
          )}

        </div>

      </div>

      {/* Recent Returns */}

      <div className="panel recent-panel">

        <div className="panel-heading">
          <div>
            <h3>Recent Returns</h3>
            <p>
              Latest customer complaints and investigations
            </p>
          </div>

          <button
            className="view-button"
            onClick={() => {
              window.location.href = "/returns";
            }}
          >
            View all
            <ArrowUpRight size={15} />
          </button>

        </div>

        <div className="table-wrapper">

          <table>
            <thead>
              <tr>
                <th>Return ID</th>
                <th>Product</th>
                <th>Return Reason</th>
                <th>Batch</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {recentReturns.map((item) => (
                <tr key={item.id}>

                  <td>#{item.id}</td>

                  <td>{getProductName(item)}</td>

                  <td>
                    {item.ai_category ||
                      item.reason ||
                      "Other"}
                  </td>

                  <td>{getBatchNumber(item)}</td>

                  <td>
                    <span className="status pending">
                      Recorded
                    </span>
                  </td>

                </tr>
              ))}

            </tbody>
          </table>

          {recentReturns.length === 0 && (
            <p className="p-5 text-center">
              No recent returns available.
            </p>
          )}

        </div>

      </div>

    </div>
  );
}
