import { NavLink } from "react-router-dom";

const Sidebar = () => {
  const navItem =
    "block px-4 py-3 rounded hover:bg-blue-100 transition";
  const activeItem =
    "bg-blue-600 text-white";

  return (
    <aside className="w-1/4 min-h-screen bg-white border-r shadow-sm p-4">
      <h1 className="text-xl font-bold mb-8 text-blue-600">
        Student Portal
      </h1>

     <nav className="flex flex-col space-y-2 text-gray-700">
        <NavLink to="/" className={({ isActive }) =>
          `${navItem} ${isActive ? activeItem : ""}`
        }>
          Dashboard
        </NavLink>

        <NavLink to="/academics" className={navItem}>
          Academics
        </NavLink>

        <NavLink to="/timetable" className={navItem}>
          Timetable
        </NavLink>

        <NavLink to="/announcements" className={navItem}>
          Announcements / News
        </NavLink>

        <NavLink to="/fees" className={navItem}>
          Fees & Payments
        </NavLink>

        <NavLink to="/elearning" className={navItem}>
          eLearning
        </NavLink>

        <NavLink to="/profile" className={navItem}>
          Profile
        </NavLink>

        <NavLink to="/settings" className={navItem}>
          Settings
        </NavLink>

        <hr className="my-4" />

        <NavLink
          to="/logout"
          className="block px-4 py-3 rounded text-red-600 hover:bg-red-50"
        >
          Logout
        </NavLink>
      </nav>
    </aside>
  );
};

export default Sidebar;
