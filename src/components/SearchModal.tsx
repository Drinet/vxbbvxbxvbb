import { useState, useEffect } from 'react';
import { X, Search as SearchIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchResult {
  title: string;
  description: string;
  path: string;
  keywords: string[];
}

const searchData: SearchResult[] = [
  {
    title: 'Order My Site',
    description: 'Start your custom website order',
    path: '/order',
    keywords: ['order', 'buy', 'purchase', 'start', 'new', 'website', 'site', 'custom', 'get']
  },
  {
    title: 'Draw Your Site',
    description: 'Sketch your website idea on canvas',
    path: '/draw',
    keywords: ['draw', 'sketch', 'canvas', 'design', 'paint', 'create', 'visual', 'idea']
  },
  {
    title: 'Templates',
    description: 'Browse our website templates',
    path: '/templates',
    keywords: ['templates', 'examples', 'designs', 'styles', 'themes', 'browse', 'gallery']
  },
  {
    title: 'FAQ',
    description: 'Frequently asked questions',
    path: '/faq',
    keywords: ['faq', 'questions', 'help', 'support', 'answers', 'info', 'information']
  },
  {
    title: 'Privacy Policy',
    description: 'Our privacy policy',
    path: '/privacy',
    keywords: ['privacy', 'policy', 'data', 'security', 'protection', 'gdpr']
  },
  {
    title: 'Terms of Service',
    description: 'Terms and conditions',
    path: '/terms',
    keywords: ['terms', 'conditions', 'service', 'legal', 'agreement', 'tos']
  },
  {
    title: 'Contact Us',
    description: 'Get in touch with our team',
    path: 'mailto:hello@sitesprint.app',
    keywords: ['contact', 'email', 'reach', 'talk', 'message', 'support', 'help']
  }
];

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setResults([]);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setResults([]);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = searchData.filter(item => {
      const titleMatch = item.title.toLowerCase().includes(query);
      const descriptionMatch = item.description.toLowerCase().includes(query);
      const keywordMatch = item.keywords.some(keyword =>
        keyword.toLowerCase().includes(query)
      );

      return titleMatch || descriptionMatch || keywordMatch;
    });

    setResults(filtered);
  }, [searchQuery]);

  const handleResultClick = (path: string) => {
    if (path.startsWith('mailto:')) {
      window.location.href = path;
    } else {
      navigate(path);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl">
        <div className="flex items-center gap-3 p-4 border-b border-gray-200">
          <SearchIcon className="w-5 h-5 text-gray-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search for features, pages, or actions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 outline-none text-lg text-gray-900 placeholder-gray-400"
            autoFocus
          />
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto">
          {searchQuery.trim() === '' ? (
            <div className="p-8 text-center text-gray-500">
              <SearchIcon className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>Type to search for features, pages, or actions</p>
            </div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <p>No results found for "{searchQuery}"</p>
            </div>
          ) : (
            <div className="py-2">
              {results.map((result, index) => (
                <button
                  key={index}
                  onClick={() => handleResultClick(result.path)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0"
                >
                  <div className="font-semibold text-navy mb-1">{result.title}</div>
                  <div className="text-sm text-gray-600">{result.description}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
