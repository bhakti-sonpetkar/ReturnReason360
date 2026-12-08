
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Truck,
  Layers,
  RotateCcw,
  ClipboardCheck,
  BrainCircuit,
} from "lucide-react";

const links = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Products", path: "/products", icon: Package },
  { name: "Suppliers", path: "/suppliers", icon: Truck },
  { name: "Batches", path: "/batches", icon: Layers },
  { name: "Returns", path: "/returns", icon: RotateCcw },
  { name: "Corrective Actions", path: "/actions", icon: ClipboardCheck },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">R</div>
        <div>
          <h2>ReturnReason</h2>
          <span>360 Intelligence</span>
        </div>
      </div>

      <p className="menu-label">WORKSPACE</p>

      <nav>
        {links.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
          >
            <Icon size={19} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <BrainCircuit size={20} />
        <div>
          <strong>AI Insights</strong>
          <span>Coming soon</span>
        </div>
      </div>
    </aside>
  );
}
