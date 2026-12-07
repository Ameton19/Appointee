

function Footer() {
  return (
    <footer className="bg-gray-950 px-6 py-12 text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">

        {/* Brand */}
        <div>
          <div className="mb-4 text-2xl font-bold text-white">
            Appointee<span className="text-purple-400">.</span>
          </div>

          <p className="max-w-sm text-sm leading-7 text-gray-400">
            Making it easier to discover businesses, connect with service
            providers and book appointments without stress.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-4 font-semibold text-white">Quick Links</h3>

          <div className="flex flex-col gap-3 text-sm">
            <a href="/" className="hover:text-purple-400">Home</a>
            <a href="#categories" className="hover:text-purple-400">Categories</a>
            <a href="#businesses" className="hover:text-purple-400">Businesses</a>
            <a href="#about" className="hover:text-purple-400">About Us</a>
          </div>
        </div>

        {/* Social Links */}
        <div>
          <h3 className="mb-4 font-semibold text-white">Connect With Us</h3>

          <p className="text-sm text-gray-400">
            Stay connected with Appointee for updates and announcements.
          </p>
        </div>

      </div>

      <div className="mx-auto mt-10 max-w-7xl border-t border-gray-800 pt-6 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} Appointee. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
