
import { Bell, Search } from "lucide-react";

export default function Navbar({ title }) {
  return (
    <header className="navbar">
      <div>
        <h1>{title}</h1>
        <p>Monitor and manage product return operations</p>
      </div>

      <div className="navbar-right">
        <div className="search-box">
          <Search size={17} />
          <input placeholder="Search..." />
        </div>
        <button className="icon-button" aria-label="Notifications">
          <Bell size={19} />
        </button>
        <div className="avatar">A</div>
      </div>
    </header>
  );
}
