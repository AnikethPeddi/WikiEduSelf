import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bookmark, ExternalLink, Search, Tag, Trash2, Filter, Eye } from 'lucide-react';
import { useBookmarks } from '../contexts/BookmarkContext';
import { Link } from 'react-router-dom';

const Bookmarks = () => {
  const { bookmarks, removeBookmark, searchBookmarks, getBookmarksByTag } = useBookmarks();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const allTags = [...new Set(bookmarks.flatMap(bookmark => bookmark.tags))];
  const types = ['all', 'article', 'wikibook', 'discussion'];

  const filteredBookmarks = bookmarks.filter(bookmark => {
    const matchesSearch = searchQuery ? 
      searchBookmarks(searchQuery).includes(bookmark) : true;
    const matchesTag = selectedTag === 'all' || 
      bookmark.tags.some(tag => tag.toLowerCase().includes(selectedTag.toLowerCase()));
    const matchesType = typeFilter === 'all' || bookmark.type === typeFilter;
    
    return matchesSearch && matchesTag && matchesType;
  });

  const handleBookmarkClick = (bookmark: any) => {
    if (bookmark.url.startsWith('#')) {
      // Internal navigation for Wikibooks
      const [bookId, chapterId] = bookmark.url.substring(1).split('-');
      // Navigate to Wikibooks page with selected book/chapter
      window.location.href = `/wikibooks?book=${bookId}&chapter=${chapterId}`;
    } else if (bookmark.type === 'article') {
      // Navigate to article detail page
      const title = bookmark.title.split(' - ')[0]; // Remove any suffixes
      return `/article/${encodeURIComponent(title)}`;
    } else {
      // External Wikipedia links
      window.open(bookmark.url, '_blank', 'noopener,noreferrer');
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'article': return 'bg-blue-100 text-blue-800';
      case 'wikibook': return 'bg-green-100 text-green-800';
      case 'discussion': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'article': return '📄';
      case 'wikibook': return '📚';
      case 'discussion': return '💬';
      default: return '🔖';
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">Bookmarks</h1>
        <p className="text-gray-600">Manage your saved articles, discussions, and Wikibooks</p>
      </div>

      {/* Search and Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-lg"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search bookmarks..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="relative">
            <Tag className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Tags</option>
              {allTags.map(tag => (
                <option key={tag} value={tag}>{tag}</option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Filter className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {types.map(type => (
                <option key={type} value={type}>
                  {type === 'all' ? 'All Types' : type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </motion.div>

      {/* Bookmarks Grid */}
      {filteredBookmarks.length > 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredBookmarks.map((bookmark, index) => (
            <motion.div
              key={bookmark.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all duration-300 group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">{getTypeIcon(bookmark.type)}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(bookmark.type)}`}>
                    {bookmark.type}
                  </span>
                </div>
                <button
                  onClick={() => removeBookmark(bookmark.id)}
                  className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all duration-300"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 mb-2 cursor-pointer hover:text-blue-600 transition-colors">
                {bookmark.title}
              </h3>
              
              <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                {bookmark.description}
              </p>

              <div className="flex flex-wrap gap-1 mb-4">
                {bookmark.tags.map((tag, tagIndex) => (
                  <span
                    key={tagIndex}
                    className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full hover:bg-gray-200 cursor-pointer transition-colors"
                    onClick={() => setSelectedTag(tag)}
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  {bookmark.createdAt.toLocaleDateString()}
                </span>
                <div className="flex space-x-2">
                  {bookmark.type === 'article' ? (
                    <Link
                      to={`/article/${encodeURIComponent(bookmark.title.split(' - ')[0])}`}
                      className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      <span className="text-sm font-medium">Read</span>
                    </Link>
                  ) : (
                    <button
                      onClick={() => handleBookmarkClick(bookmark)}
                      className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span className="text-sm font-medium">Open</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/60 backdrop-blur-sm rounded-xl p-12 border border-gray-200 text-center"
        >
          <Bookmark className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            {bookmarks.length === 0 ? 'No Bookmarks Yet' : 'No Matching Bookmarks'}
          </h3>
          <p className="text-gray-500">
            {bookmarks.length === 0 
              ? 'Start exploring Wikipedia articles and Wikibooks to build your collection!'
              : 'Try adjusting your search or filter criteria.'
            }
          </p>
        </motion.div>
      )}

      {/* Statistics */}
      {bookmarks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-lg"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Statistics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{bookmarks.length}</div>
              <div className="text-sm text-gray-600">Total</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {bookmarks.filter(b => b.type === 'article').length}
              </div>
              <div className="text-sm text-gray-600">Articles</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {bookmarks.filter(b => b.type === 'wikibook').length}
              </div>
              <div className="text-sm text-gray-600">Wikibooks</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {allTags.length}
              </div>
              <div className="text-sm text-gray-600">Tags</div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Bookmarks;