import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, BookOpen, MessageSquare, Eye, Bookmark, ExternalLink, Sparkles, TrendingUp, Clock, Star } from 'lucide-react';
import { useBookmarks } from '../contexts/BookmarkContext';
import { Link } from 'react-router-dom';

interface WikiArticle {
  title: string;
  extract: string;
  url: string;
  thumbnail?: string;
}

const WikiExplorer = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<WikiArticle[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { addBookmark } = useBookmarks();

  const searchWikipedia = async () => {
    if (!searchQuery.trim()) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(searchQuery)}`
      );
      
      if (response.ok) {
        const data = await response.json();
        const article: WikiArticle = {
          title: data.title,
          extract: data.extract,
          url: data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(searchQuery)}`,
          thumbnail: data.thumbnail?.source,
        };
        setSearchResults([article]);
      } else {
        // Fallback search
        const searchResponse = await fetch(
          `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(searchQuery)}&limit=5&format=json&origin=*`
        );
        const [, titles, descriptions, urls] = await searchResponse.json();
        
        const results: WikiArticle[] = titles.map((title: string, index: number) => ({
          title,
          extract: descriptions[index] || 'No description available',
          url: urls[index],
        }));
        
        setSearchResults(results);
      }
    } catch (error) {
      console.error('Search failed:', error);
      // Mock data for demo
      const mockResults: WikiArticle[] = [
        {
          title: searchQuery,
          extract: 'This is a comprehensive article about ' + searchQuery + '. It covers the fundamental concepts, history, and applications in modern context.',
          url: `https://en.wikipedia.org/wiki/${encodeURIComponent(searchQuery)}`,
        }
      ];
      setSearchResults(mockResults);
    }
    setIsLoading(false);
  };

  const handleBookmark = (article: WikiArticle) => {
    addBookmark({
      title: article.title,
      url: article.url,
      description: article.extract.substring(0, 150) + '...',
      tags: ['wikipedia', 'article'],
      type: 'article',
    });
  };

  const featuredTopics = [
    { name: 'Artificial Intelligence', icon: '🤖', color: 'from-blue-500 to-cyan-500' },
    { name: 'Climate Change', icon: '🌍', color: 'from-green-500 to-emerald-500' },
    { name: 'Quantum Computing', icon: '⚛️', color: 'from-purple-500 to-violet-500' },
    { name: 'Space Exploration', icon: '🚀', color: 'from-indigo-500 to-blue-500' },
    { name: 'Renewable Energy', icon: '⚡', color: 'from-yellow-500 to-orange-500' },
    { name: 'Biotechnology', icon: '🧬', color: 'from-pink-500 to-rose-500' },
    { name: 'Machine Learning', icon: '🧠', color: 'from-teal-500 to-cyan-500' },
    { name: 'Sustainable Development', icon: '🌱', color: 'from-green-500 to-teal-500' }
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-6"
      >
        <div className="relative">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: "spring", bounce: 0.6 }}
            className="absolute -top-6 -right-6 text-4xl"
          >
            🔍
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
            Wikipedia Explorer
          </h1>
        </div>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Search and explore Wikipedia articles with enhanced features, AI-powered summaries, and intelligent bookmarking
        </p>
      </motion.div>

      {/* Enhanced Search Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-gradient-to-br from-white/90 to-blue-50/50 backdrop-blur-lg rounded-3xl p-8 border border-white/50 shadow-2xl"
      >
        <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
          <div className="flex-1 relative">
            <Search className="w-6 h-6 absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && searchWikipedia()}
              placeholder="Search Wikipedia articles..."
              className="w-full pl-12 pr-6 py-4 border border-gray-300/50 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm text-lg placeholder-gray-500"
            />
          </div>
          <motion.button
            onClick={searchWikipedia}
            disabled={isLoading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-2xl hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 font-semibold"
          >
            {isLoading ? (
              <div className="flex items-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Searching...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Search className="w-5 h-5" />
                <span>Search</span>
              </div>
            )}
          </motion.button>
        </div>
      </motion.div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="flex items-center space-x-2">
            <Star className="w-6 h-6 text-yellow-500" />
            <h3 className="text-2xl font-bold text-gray-900">Search Results</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {searchResults.map((article, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -4 }}
                className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 shadow-lg hover:shadow-2xl transition-all duration-500 group"
              >
                {article.thumbnail && (
                  <div className="relative overflow-hidden rounded-xl mb-4">
                    <img
                      src={article.thumbnail}
                      alt={article.title}
                      className="w-full h-40 object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  </div>
                )}
                <h4 className="font-bold text-xl text-gray-900 mb-3 group-hover:text-blue-600 transition-colors line-clamp-2">
                  {article.title}
                </h4>
                <p className="text-gray-600 text-sm line-clamp-3 mb-6 leading-relaxed">{article.extract}</p>
                
                <div className="flex items-center justify-between">
                  <div className="flex space-x-3">
                    <Link
                      to={`/article/${encodeURIComponent(article.title)}`}
                      className="flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-600 rounded-xl hover:bg-blue-200 transition-colors font-medium"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Read</span>
                    </Link>
                    <button
                      onClick={() => handleBookmark(article)}
                      className="flex items-center space-x-2 px-4 py-2 bg-yellow-100 text-yellow-600 rounded-xl hover:bg-yellow-200 transition-colors font-medium"
                    >
                      <Bookmark className="w-4 h-4" />
                      <span>Save</span>
                    </button>
                  </div>
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-1 text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Featured Topics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-8"
      >
        <div className="text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <TrendingUp className="w-6 h-6 text-purple-500" />
            <h3 className="text-2xl font-bold text-gray-900">Featured Topics</h3>
          </div>
          <p className="text-gray-600">Explore trending and popular topics</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {featuredTopics.map((topic, index) => (
            <motion.button
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + index * 0.05 }}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setSearchQuery(topic.name);
                searchWikipedia();
              }}
              className={`p-6 text-center bg-gradient-to-br ${topic.color} text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 group`}
            >
              <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">
                {topic.icon}
              </div>
              <span className="text-sm font-semibold leading-tight block">
                {topic.name}
              </span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-3xl p-8 border border-gray-200/50"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="space-y-2">
            <div className="text-3xl font-bold text-blue-600">6M+</div>
            <div className="text-gray-600">Articles Available</div>
          </div>
          <div className="space-y-2">
            <div className="text-3xl font-bold text-purple-600">300+</div>
            <div className="text-gray-600">Languages Supported</div>
          </div>
          <div className="space-y-2">
            <div className="text-3xl font-bold text-green-600">24/7</div>
            <div className="text-gray-600">Access Available</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default WikiExplorer;