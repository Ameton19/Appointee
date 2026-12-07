
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();

  // Determine the correct dashboard for each user
  const dashboardPath =
    user?.role === "customer"
      ? "/customer/dashboard"
      : user?.role === "business"
      ? "/business/dashboard"
      : user?.role === "admin"
      ? "/admin/dashboard"
      : "/login";

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        {/* Logo */}
<Link to="/" className="flex items-center">
  <img
    src="http://localhost:5173/appointee-logo.jpg"
    alt="Appointee Logo"
    className="h-16 w-auto object-contain"
    style={{ display: "block", minWidth: "150px" }}
  />
</Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-8 md:flex">
          <Link to="/" className="font-medium text-purple-600">
            Home
          </Link>
          <a href="#categories" className="text-gray-600 hover:text-purple-600">
            Categories
          </a>
          <a href="#businesses" className="text-gray-600 hover:text-purple-600">
            Businesses
          </a>
          <a href="#about" className="text-gray-600 hover:text-purple-600">
            About
          </a>
        </div>

        {/* Account buttons */}
        <div className="hidden items-center gap-4 md:flex">
          {isAuthenticated ? (
            <Link
              to={dashboardPath}
              className="rounded-xl bg-purple-600 px-5 py-3 font-semibold text-white transition hover:bg-purple-700"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="font-semibold text-gray-700 hover:text-purple-600"
              >
                Log in
              </Link>

              <Link
                to="/register"
                className="rounded-xl bg-purple-600 px-5 py-3 font-semibold text-white transition hover:bg-purple-700"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-gray-700 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      {/* Mobile navigation */}
      {menuOpen && (
        <div className="flex flex-col gap-4 border-t border-gray-100 bg-white px-6 py-5 md:hidden">
          <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <a href="#categories" onClick={() => setMenuOpen(false)}>Categories</a>
          <a href="#businesses" onClick={() => setMenuOpen(false)}>Businesses</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>

          {isAuthenticated ? (
            <Link
              to={dashboardPath}
              onClick={() => setMenuOpen(false)}
              className="font-semibold text-purple-600"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="font-semibold text-purple-600"
              >
                Log in
              </Link>

              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl bg-purple-600 px-5 py-3 text-center font-semibold text-white"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navbar;
