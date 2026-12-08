
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Suppliers from "./pages/Suppliers";
import Batches from "./pages/Batches";
import Returns from "./pages/Returns";
import Actions from "./pages/Actions";

const pageTitles = {
  "/": "Dashboard",
  "/products": "Products",
  "/suppliers": "Suppliers",
  "/batches": "Batches",
  "/returns": "Returns",
  "/actions": "Corrective Actions",
};

function Layout() {
  const location = useLocation();
  const title = pageTitles[location.pathname] || "Dashboard";

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar title={title} />

        <div className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/suppliers" element={<Suppliers />} />
            <Route path="/batches" element={<Batches />} />
            <Route path="/returns" element={<Returns />} />
            <Route path="/actions" element={<Actions />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}
