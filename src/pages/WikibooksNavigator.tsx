import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Book, ChevronDown, ChevronRight, BookOpen, Bookmark, Search, List, ExternalLink } from 'lucide-react';
import { useBookmarks } from '../contexts/BookmarkContext';

interface Chapter {
  id: string;
  title: string;
  content: string;
  subChapters?: Chapter[];
}

interface Wikibook {
  id: string;
  title: string;
  description: string;
  subject: string;
  chapters: Chapter[];
  thumbnail?: string;
  url?: string;
}

const WikibooksNavigator = () => {
  const [selectedBook, setSelectedBook] = useState<Wikibook | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [wikibooks, setWikibooks] = useState<Wikibook[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { addBookmark } = useBookmarks();

  useEffect(() => {
    fetchWikibooks();
  }, []);

  const fetchWikibooks = async () => {
    setIsLoading(true);
    try {
      // Try to fetch real Wikibooks data
      const response = await fetch(
        'https://en.wikibooks.org/w/api.php?action=query&list=categorymembers&cmtitle=Category:Subject:Computer_science&cmlimit=10&format=json&origin=*'
      );
      
      if (response.ok) {
        const data = await response.json();
        const books = await Promise.all(
          data.query.categorymembers.slice(0, 5).map(async (member: any) => {
            try {
              const bookResponse = await fetch(
                `https://en.wikibooks.org/api/rest_v1/page/summary/${encodeURIComponent(member.title)}`
              );
              
              if (bookResponse.ok) {
                const bookData = await bookResponse.json();
                return {
                  id: member.pageid.toString(),
                  title: bookData.title,
                  description: bookData.extract || 'A comprehensive educational resource',
                  subject: 'Computer Science',
                  url: bookData.content_urls?.desktop?.page,
                  chapters: generateChapters(bookData.title),
                  thumbnail: bookData.thumbnail?.source,
                };
              }
            } catch (error) {
              console.error('Error fetching book:', error);
            }
            return null;
          })
        );
        
        const validBooks = books.filter(Boolean) as Wikibook[];
        setWikibooks([...validBooks, ...getMockWikibooks()]);
      } else {
        setWikibooks(getMockWikibooks());
      }
    } catch (error) {
      console.error('Failed to fetch Wikibooks:', error);
      setWikibooks(getMockWikibooks());
    }
    setIsLoading(false);
  };

  const generateChapters = (bookTitle: string): Chapter[] => {
    const baseChapters = [
      {
        id: '1',
        title: 'Introduction',
        content: `Welcome to ${bookTitle}. This comprehensive guide will take you through the fundamental concepts and advanced topics in this field.`,
        subChapters: [
          {
            id: '1-1',
            title: 'Overview',
            content: `This section provides a broad overview of ${bookTitle}, covering the scope, objectives, and learning outcomes you can expect.`,
          },
          {
            id: '1-2',
            title: 'Prerequisites',
            content: `Before diving into ${bookTitle}, it's important to understand the prerequisites and background knowledge that will help you succeed.`,
          },
        ],
      },
      {
        id: '2',
        title: 'Fundamentals',
        content: `This chapter covers the fundamental principles and core concepts that form the foundation of ${bookTitle}.`,
        subChapters: [
          {
            id: '2-1',
            title: 'Basic Concepts',
            content: `Learn the essential concepts and terminology that you'll encounter throughout your study of ${bookTitle}.`,
          },
          {
            id: '2-2',
            title: 'Key Principles',
            content: `Understand the key principles that govern the field and how they apply to real-world scenarios.`,
          },
        ],
      },
      {
        id: '3',
        title: 'Advanced Topics',
        content: `Explore advanced topics and specialized areas within ${bookTitle} that build upon the fundamental concepts.`,
      },
      {
        id: '4',
        title: 'Practical Applications',
        content: `Discover how the concepts from ${bookTitle} are applied in practice through examples, case studies, and hands-on exercises.`,
      },
    ];
    
    return baseChapters;
  };

  const getMockWikibooks = (): Wikibook[] => [
    {
      id: 'mock-1',
      title: 'Introduction to Programming',
      description: 'A comprehensive guide to learning programming fundamentals',
      subject: 'Computer Science',
      url: 'https://en.wikibooks.org/wiki/Introduction_to_Programming',
      chapters: [
        {
          id: '1-1',
          title: 'Getting Started',
          content: 'Programming is the process of creating a set of instructions that tell a computer how to perform a task. This chapter introduces the basic concepts and tools you\'ll need to begin your programming journey.\n\nProgramming languages are formal languages comprising a set of instructions that produce various kinds of output. They are used in computer programming to implement algorithms and create software applications.',
          subChapters: [
            {
              id: '1-1-1',
              title: 'What is Programming?',
              content: 'Programming involves writing code in a specific language that computers can understand and execute. Different programming languages have different strengths and are suited for different types of tasks.\n\nAt its core, programming is about problem-solving. You identify a problem, break it down into smaller, manageable pieces, and then write instructions to solve each piece.',
            },
            {
              id: '1-1-2',
              title: 'Setting Up Your Environment',
              content: 'Before you can start programming, you need to set up a development environment. This includes installing a text editor or IDE (Integrated Development Environment), and the necessary compilers or interpreters for your chosen language.\n\nPopular development environments include Visual Studio Code, IntelliJ IDEA, and Eclipse.',
            },
          ],
        },
        {
          id: '1-2',
          title: 'Basic Concepts',
          content: 'This chapter covers fundamental programming concepts including variables, data types, operators, and control structures.\n\nUnderstanding these concepts is crucial as they form the building blocks of all programming languages.',
          subChapters: [
            {
              id: '1-2-1',
              title: 'Variables and Data Types',
              content: 'Variables are containers for storing data values. Different programming languages support different data types such as integers, strings, booleans, and arrays.\n\nChoosing the right data type is important for memory efficiency and program correctness.',
            },
            {
              id: '1-2-2',
              title: 'Control Structures',
              content: 'Control structures determine the order in which statements are executed. They include conditional statements (if/else), loops (for, while), and switch statements.\n\nThese structures allow you to create programs that can make decisions and repeat actions.',
            },
          ],
        },
      ],
    },
    {
      id: 'mock-2',
      title: 'Calculus',
      description: 'Complete guide to differential and integral calculus',
      subject: 'Mathematics',
      url: 'https://en.wikibooks.org/wiki/Calculus',
      chapters: [
        {
          id: '2-1',
          title: 'Limits and Continuity',
          content: 'The concept of limits is fundamental to calculus. A limit describes the behavior of a function as its input approaches a particular value.\n\nLimits are essential for defining derivatives and integrals, making them the foundation of calculus.',
        },
        {
          id: '2-2',
          title: 'Derivatives',
          content: 'The derivative of a function measures how the function changes as its input changes. It\'s the slope of the tangent line to the function at any given point.\n\nDerivatives have many applications in physics, engineering, economics, and other fields.',
        },
        {
          id: '2-3',
          title: 'Integrals',
          content: 'Integration is the reverse process of differentiation. It\'s used to find areas under curves, volumes of solids, and solve many other mathematical problems.\n\nThe fundamental theorem of calculus connects derivatives and integrals.',
        },
      ],
    },
    {
      id: 'mock-3',
      title: 'General Chemistry',
      description: 'Fundamental principles of chemistry for beginners',
      subject: 'Chemistry',
      url: 'https://en.wikibooks.org/wiki/General_Chemistry',
      chapters: [
        {
          id: '3-1',
          title: 'Atomic Structure',
          content: 'Atoms are the basic building blocks of matter. They consist of protons, neutrons, and electrons arranged in specific configurations.\n\nUnderstanding atomic structure is crucial for understanding chemical behavior and bonding.',
        },
        {
          id: '3-2',
          title: 'Chemical Bonding',
          content: 'Chemical bonds are forces that hold atoms together in molecules and compounds. The main types are ionic, covalent, and metallic bonds.\n\nThe type of bonding determines many properties of substances, including melting point, conductivity, and solubility.',
        },
      ],
    },
  ];

  const subjects = ['all', ...new Set(wikibooks.map(book => book.subject))];

  const filteredBooks = wikibooks.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         book.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSubject = selectedSubject === 'all' || book.subject === selectedSubject;
    return matchesSearch && matchesSubject;
  });

  const toggleChapter = (chapterId: string) => {
    const newExpanded = new Set(expandedChapters);
    if (newExpanded.has(chapterId)) {
      newExpanded.delete(chapterId);
    } else {
      newExpanded.add(chapterId);
    }
    setExpandedChapters(newExpanded);
  };

  const handleBookmark = () => {
    if (!selectedBook || !selectedChapter) return;
    
    addBookmark({
      title: `${selectedBook.title} - ${selectedChapter.title}`,
      url: selectedBook.url || `#${selectedBook.id}-${selectedChapter.id}`,
      description: selectedChapter.content.substring(0, 150) + '...',
      tags: ['wikibook', selectedBook.subject.toLowerCase()],
      type: 'wikibook',
    });
  };

  const renderChapterTree = (chapters: Chapter[], level = 0) => {
    return chapters.map((chapter) => (
      <div key={chapter.id} className={`${level > 0 ? 'ml-4' : ''}`}>
        <div
          className={`flex items-center space-x-2 p-2 rounded-lg cursor-pointer transition-all duration-200 ${
            selectedChapter?.id === chapter.id
              ? 'bg-blue-100 text-blue-700 border border-blue-200'
              : 'hover:bg-gray-100 text-gray-700'
          }`}
          onClick={() => setSelectedChapter(chapter)}
        >
          {chapter.subChapters && chapter.subChapters.length > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleChapter(chapter.id);
              }}
              className="flex-shrink-0"
            >
              {expandedChapters.has(chapter.id) ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
          )}
          <BookOpen className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm font-medium truncate">{chapter.title}</span>
        </div>
        
        {chapter.subChapters && 
         expandedChapters.has(chapter.id) && 
         renderChapterTree(chapter.subChapters, level + 1)}
      </div>
    ));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Wikibooks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">Wikibooks Navigator</h1>
        <p className="text-gray-600">Browse and read educational textbooks from Wikibooks</p>
      </div>

      {/* Search and Filter */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-lg"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Wikibooks..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {subjects.map(subject => (
              <option key={subject} value={subject}>
                {subject === 'all' ? 'All Subjects' : subject}
              </option>
            ))}
          </select>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Book List */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">Available Books</h2>
          <div className="space-y-3">
            {filteredBooks.map((book) => (
              <motion.div
                key={book.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`p-4 rounded-lg border cursor-pointer transition-all duration-300 ${
                  selectedBook?.id === book.id
                    ? 'bg-blue-50 border-blue-200 shadow-md'
                    : 'bg-white/60 border-gray-200 hover:shadow-lg'
                }`}
                onClick={() => {
                  setSelectedBook(book);
                  setSelectedChapter(null);
                }}
              >
                <div className="flex items-start space-x-3">
                  {book.thumbnail ? (
                    <img
                      src={book.thumbnail}
                      alt={book.title}
                      className="w-12 h-12 object-cover rounded flex-shrink-0"
                    />
                  ) : (
                    <Book className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{book.title}</h3>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">{book.description}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="inline-block px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                        {book.subject}
                      </span>
                      {book.url && (
                        <a
                          href={book.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-700"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Chapter Navigation */}
        <div className="space-y-4">
          {selectedBook && (
            <>
              <div className="flex items-center space-x-2">
                <List className="w-5 h-5 text-gray-600" />
                <h2 className="text-xl font-semibold text-gray-900">Chapters</h2>
              </div>
              <div className="bg-white/60 backdrop-blur-sm rounded-lg border border-gray-200 max-h-96 overflow-y-auto">
                <div className="p-4 space-y-1">
                  {renderChapterTree(selectedBook.chapters)}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Content Viewer */}
        <div className="lg:col-span-2">
          {selectedBook && selectedChapter ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-lg">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{selectedChapter.title}</h2>
                    <p className="text-gray-600 mt-1">from {selectedBook.title}</p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={handleBookmark}
                      className="flex items-center space-x-2 px-4 py-2 bg-yellow-100 text-yellow-600 rounded-lg hover:bg-yellow-200 transition-colors"
                    >
                      <Bookmark className="w-4 h-4" />
                      <span>Bookmark</span>
                    </button>
                    {selectedBook.url && (
                      <a
                        href={selectedBook.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Source</span>
                      </a>
                    )}
                  </div>
                </div>
                
                <div className="prose max-w-none">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {selectedChapter.content}
                  </p>
                </div>

                {selectedChapter.subChapters && selectedChapter.subChapters.length > 0 && (
                  <div className="mt-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Subsections</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {selectedChapter.subChapters.map((subChapter) => (
                        <div
                          key={subChapter.id}
                          className="p-4 bg-gray-50 rounded-lg border border-gray-200 cursor-pointer hover:shadow-md transition-all duration-300"
                          onClick={() => setSelectedChapter(subChapter)}
                        >
                          <h4 className="font-semibold text-gray-900 mb-2">{subChapter.title}</h4>
                          <p className="text-sm text-gray-600 line-clamp-3">
                            {subChapter.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ) : selectedBook ? (
            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-12 border border-gray-200 text-center">
              <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">Select a Chapter</h3>
              <p className="text-gray-500">Choose a chapter from the navigation to start reading.</p>
            </div>
          ) : (
            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-12 border border-gray-200 text-center">
              <Book className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">Select a Wikibook</h3>
              <p className="text-gray-500">Choose a book from the sidebar to view its chapters and content.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WikibooksNavigator;