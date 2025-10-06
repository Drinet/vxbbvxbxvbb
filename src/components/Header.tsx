import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Menu, X } from 'lucide-react';
import { SearchModal } from './SearchModal';

export function Header() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50 backdrop-blur-sm bg-white/90">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 py-3 sm:py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-xl sm:text-2xl font-heading font-bold text-navy">SiteSprint</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 lg:gap-8">
            <Link to="/order" className="text-gray-700 hover:text-teal transition-colors duration-200">
              Order
            </Link>
            <Link to="/faq" className="text-gray-700 hover:text-teal transition-colors duration-200">
              FAQ
            </Link>
            <a href="mailto:hello@sitesprint.app" className="text-gray-700 hover:text-teal transition-colors duration-200">
              Contact
            </a>
            <button
              onClick={() => setIsSearchOpen(true)}
              className="text-gray-700 hover:text-teal transition-colors duration-200 p-2 hover:bg-gray-50 rounded-lg"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>
          </nav>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden text-gray-700 hover:text-teal transition-colors duration-200 p-2"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white">
            <nav className="px-4 py-4 flex flex-col gap-4">
              <Link
                to="/order"
                className="text-gray-700 hover:text-teal transition-colors duration-200 py-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Order
              </Link>
              <Link
                to="/faq"
                className="text-gray-700 hover:text-teal transition-colors duration-200 py-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                FAQ
              </Link>
              <a
                href="mailto:hello@sitesprint.app"
                className="text-gray-700 hover:text-teal transition-colors duration-200 py-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Contact
              </a>
              <button
                onClick={() => {
                  setIsSearchOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="text-gray-700 hover:text-teal transition-colors duration-200 py-2 text-left flex items-center gap-2"
              >
                <Search className="w-5 h-5" />
                Search
              </button>
            </nav>
          </div>
        )}
      </header>

      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
