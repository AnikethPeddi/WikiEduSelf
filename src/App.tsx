import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import StudyPlanner from './pages/StudyPlanner';
import StudyItemDetail from './pages/StudyItemDetail';
import WikiExplorer from './pages/WikiExplorer';
import ArticleDetail from './pages/ArticleDetail';
import Bookmarks from './pages/Bookmarks';
import QuizBuilder from './pages/QuizBuilder';
import WikibooksNavigator from './pages/WikibooksNavigator';
import { StudyPlanProvider } from './contexts/StudyPlanContext';
import { BookmarkProvider } from './contexts/BookmarkContext';

function App() {
  return (
    <Router>
      <StudyPlanProvider>
        <BookmarkProvider>
          <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
            <Header />
            <main className="container mx-auto px-4 py-8 max-w-7xl">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/study-planner" element={<StudyPlanner />} />
                <Route path="/study-item/:planId/:itemId" element={<StudyItemDetail />} />
                <Route path="/wiki-explorer" element={<WikiExplorer />} />
                <Route path="/article/:title" element={<ArticleDetail />} />
                <Route path="/bookmarks" element={<Bookmarks />} />
                <Route path="/quiz-builder" element={<QuizBuilder />} />
                <Route path="/wikibooks" element={<WikibooksNavigator />} />
              </Routes>
            </main>
          </div>
        </BookmarkProvider>
      </StudyPlanProvider>
    </Router>
  );
}

export default App;