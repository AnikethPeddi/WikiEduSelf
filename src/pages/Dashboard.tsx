import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Search, HelpCircle, Library, TrendingUp, Clock, Target, Award, Sparkles, ArrowRight } from 'lucide-react';
import { useStudyPlan } from '../contexts/StudyPlanContext';
import { useBookmarks } from '../contexts/BookmarkContext';

const Dashboard = () => {
  const { studyPlans } = useStudyPlan();
  const { bookmarks } = useBookmarks();

  const stats = [
    {
      icon: BookOpen,
      label: 'Study Plans',
      value: studyPlans.length,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'from-blue-50 to-blue-100',
      textColor: 'text-blue-600',
    },
    {
      icon: Target,
      label: 'Completed Tasks',
      value: studyPlans.reduce((acc, plan) => 
        acc + plan.items.filter(item => item.completed).length, 0
      ),
      color: 'from-green-500 to-green-600',
      bgColor: 'from-green-50 to-green-100',
      textColor: 'text-green-600',
    },
    {
      icon: Library,
      label: 'Bookmarks',
      value: bookmarks.length,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'from-purple-50 to-purple-100',
      textColor: 'text-purple-600',
    },
    {
      icon: TrendingUp,
      label: 'Average Progress',
      value: studyPlans.length > 0 
        ? Math.round(studyPlans.reduce((acc, plan) => acc + plan.progress, 0) / studyPlans.length)
        : 0,
      suffix: '%',
      color: 'from-orange-500 to-orange-600',
      bgColor: 'from-orange-50 to-orange-100',
      textColor: 'text-orange-600',
    },
  ];

  const quickActions = [
    {
      title: 'Create Study Plan',
      description: 'Generate a personalized study plan with AI assistance',
      icon: BookOpen,
      link: '/study-planner',
      color: 'from-blue-500 to-blue-600',
      bgColor: 'from-blue-50 to-blue-100',
      iconBg: 'bg-blue-500',
    },
    {
      title: 'Explore Wikipedia',
      description: 'Search and explore Wikipedia articles with enhanced features',
      icon: Search,
      link: '/wiki-explorer',
      color: 'from-teal-500 to-teal-600',
      bgColor: 'from-teal-50 to-teal-100',
      iconBg: 'bg-teal-500',
    },
    {
      title: 'Browse Wikibooks',
      description: 'Access comprehensive educational textbooks and resources',
      icon: Library,
      link: '/wikibooks',
      color: 'from-indigo-500 to-indigo-600',
      bgColor: 'from-indigo-50 to-indigo-100',
      iconBg: 'bg-indigo-500',
    },
    {
      title: 'Build Quiz',
      description: 'Create interactive quizzes with local AI generation',
      icon: HelpCircle,
      link: '/quiz-builder',
      color: 'from-purple-500 to-purple-600',
      bgColor: 'from-purple-50 to-purple-100',
      iconBg: 'bg-purple-500',
    },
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
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", bounce: 0.4 }}
            className="absolute -top-4 -right-4 text-4xl"
          >
            ✨
          </motion.div>
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent leading-tight">
            Welcome to WikiEduSelf
          </h1>
        </div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed"
        >
          Your intelligent learning companion for Wikipedia exploration, study planning, and knowledge mastery.
          Discover, learn, and grow with personalized educational experiences.
        </motion.p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 + index * 0.1 }}
              whileHover={{ scale: 1.02, y: -2 }}
              className={`bg-gradient-to-br ${stat.bgColor} rounded-2xl p-6 border border-white/50 shadow-lg hover:shadow-xl transition-all duration-300`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">{stat.label}</p>
                  <p className={`text-3xl font-bold ${stat.textColor}`}>
                    {stat.value}{stat.suffix}
                  </p>
                </div>
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-r ${stat.color} flex items-center justify-center shadow-lg`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-8"
      >
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Quick Actions</h2>
          <p className="text-gray-600">Jump into your learning journey with these powerful tools</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <motion.div
                key={action.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                whileHover={{ scale: 1.02, y: -4 }}
                className="group"
              >
                <Link to={action.link} className="block">
                  <div className={`bg-gradient-to-br ${action.bgColor} rounded-2xl p-8 border border-white/50 shadow-lg hover:shadow-2xl transition-all duration-500 group-hover:border-white/80`}>
                    <div className="flex items-start space-x-6">
                      <motion.div 
                        className={`w-16 h-16 rounded-2xl ${action.iconBg} flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300`}
                        whileHover={{ rotate: 5, scale: 1.1 }}
                      >
                        <Icon className="w-8 h-8 text-white" />
                      </motion.div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors mb-2">
                          {action.title}
                        </h3>
                        <p className="text-gray-600 leading-relaxed mb-4">{action.description}</p>
                        <div className="flex items-center text-blue-600 font-medium group-hover:translate-x-2 transition-transform duration-300">
                          <span>Get Started</span>
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Recent Activity */}
      {studyPlans.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-8"
        >
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Recent Study Plans</h2>
            <p className="text-gray-600">Continue your learning journey</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {studyPlans.slice(0, 4).map((plan, index) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                whileHover={{ scale: 1.02, y: -2 }}
                className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{plan.title}</h3>
                    <p className="text-gray-600 mb-4">{plan.subject}</p>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm text-gray-600">
                        <span className="font-medium">Progress</span>
                        <span className="font-bold">{Math.round(plan.progress)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                        <motion.div
                          className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${plan.progress}%` }}
                          transition={{ delay: 0.6 + index * 0.1, duration: 1 }}
                        />
                      </div>
                    </div>
                  </div>
                  <Link
                    to="/study-planner"
                    className="ml-6 px-4 py-2 bg-blue-100 text-blue-600 rounded-xl hover:bg-blue-200 transition-colors font-medium text-sm"
                  >
                    Continue →
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Call to Action */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-600 rounded-3xl p-8 md:p-12 text-center text-white shadow-2xl"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.7, type: "spring", bounce: 0.4 }}
          className="text-6xl mb-6"
        >
          🚀
        </motion.div>
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Start Learning?</h2>
        <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
          Explore thousands of Wikipedia articles, create personalized study plans, and test your knowledge with AI-generated quizzes.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/study-planner"
            className="px-8 py-4 bg-white text-blue-600 rounded-xl font-bold hover:bg-gray-100 transition-colors shadow-lg hover:shadow-xl"
          >
            Create Study Plan
          </Link>
          <Link
            to="/wiki-explorer"
            className="px-8 py-4 bg-white/20 backdrop-blur-sm text-white rounded-xl font-bold hover:bg-white/30 transition-colors border border-white/30"
          >
            Explore Wikipedia
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;