import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Clock, Target, CheckCircle, Plus, Edit3, Trash2, ExternalLink } from 'lucide-react';
import { useStudyPlan, StudyPlanItem } from '../contexts/StudyPlanContext';
import { Link } from 'react-router-dom';

const StudyPlanner = () => {
  const { studyPlans, currentPlan, setCurrentPlan, createStudyPlan, toggleItemCompletion } = useStudyPlan();
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    description: '',
    targetDate: '',
  });

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Generate AI study plan items
    const generateItems = (subject: string): StudyPlanItem[] => {
      const baseItems = [
        {
          id: '1',
          title: `Introduction to ${subject}`,
          description: `Learn the fundamental concepts and terminology of ${subject}`,
          type: 'reading' as const,
          completed: false,
          estimatedTime: 60,
          difficulty: 'beginner' as const,
          resources: [`https://en.wikipedia.org/wiki/${subject.replace(/\s+/g, '_')}`],
        },
        {
          id: '2',
          title: `Core Principles of ${subject}`,
          description: `Deep dive into the main principles and theories`,
          type: 'research' as const,
          completed: false,
          estimatedTime: 90,
          difficulty: 'intermediate' as const,
          resources: ['Research papers', 'Academic sources'],
        },
        {
          id: '3',
          title: `Practice Exercises`,
          description: `Apply your knowledge through practical exercises`,
          type: 'practice' as const,
          completed: false,
          estimatedTime: 120,
          difficulty: 'intermediate' as const,
          resources: ['Practice problems', 'Case studies'],
        },
        {
          id: '4',
          title: `Assessment Quiz`,
          description: `Test your understanding with a comprehensive quiz`,
          type: 'quiz' as const,
          completed: false,
          estimatedTime: 45,
          difficulty: 'advanced' as const,
          resources: ['Self-assessment tools'],
        },
      ];
      return baseItems;
    };

    const newPlan = {
      title: formData.title,
      subject: formData.subject,
      description: formData.description,
      items: generateItems(formData.subject),
      targetDate: formData.targetDate ? new Date(formData.targetDate) : undefined,
    };

    createStudyPlan(newPlan);
    setShowCreateForm(false);
    setFormData({ title: '', subject: '', description: '', targetDate: '' });
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'reading': return '📖';
      case 'practice': return '✍️';
      case 'quiz': return '❓';
      case 'research': return '🔍';
      default: return '📝';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Study Planner</h1>
          <p className="text-gray-600 mt-2">Create and manage your AI-powered study plans</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
        >
          <Plus className="w-5 h-5" />
          <span>Create New Plan</span>
        </button>
      </div>

      {showCreateForm && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Create New Study Plan</h2>
          <form onSubmit={handleCreatePlan} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Machine Learning Fundamentals"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Computer Science"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder="Describe what you want to learn..."
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Target Date (Optional)</label>
              <input
                type="date"
                value={formData.targetDate}
                onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Generate Plan
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Study Plans List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Plans Sidebar */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">Your Plans</h2>
          <div className="space-y-3">
            {studyPlans.map((plan) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`p-4 rounded-lg border cursor-pointer transition-all duration-300 ${
                  currentPlan?.id === plan.id
                    ? 'bg-blue-50 border-blue-200 shadow-md'
                    : 'bg-white/60 border-gray-200 hover:shadow-lg'
                }`}
                onClick={() => setCurrentPlan(plan)}
              >
                <h3 className="font-semibold text-gray-900">{plan.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{plan.subject}</p>
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                    <span>Progress</span>
                    <span>{Math.round(plan.progress)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-blue-600 h-1.5 rounded-full transition-all duration-300"
                      style={{ width: `${plan.progress}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Plan Details */}
        <div className="lg:col-span-2">
          {currentPlan ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-lg">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{currentPlan.title}</h2>
                    <p className="text-gray-600 mt-1">{currentPlan.subject}</p>
                    <p className="text-gray-700 mt-2">{currentPlan.description}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-blue-600">
                      {Math.round(currentPlan.progress)}%
                    </div>
                    <div className="text-sm text-gray-600">Complete</div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-gray-900">Study Items</h3>
                {currentPlan.items.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-gray-200 transition-all duration-300 hover:shadow-lg ${
                      item.completed ? 'opacity-75' : ''
                    }`}
                  >
                    <div className="flex items-start space-x-4">
                      <button
                        onClick={() => toggleItemCompletion(currentPlan.id, item.id)}
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                          item.completed
                            ? 'bg-green-500 border-green-500 text-white'
                            : 'border-gray-300 hover:border-green-400'
                        }`}
                      >
                        {item.completed && <CheckCircle className="w-4 h-4" />}
                      </button>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <span className="text-lg">{getTypeIcon(item.type)}</span>
                            <h4 className={`font-semibold ${item.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                              {item.title}
                            </h4>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(item.difficulty)}`}>
                              {item.difficulty}
                            </span>
                          </div>
                          <Link
                            to={`/study-item/${currentPlan.id}/${item.id}`}
                            className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 transition-colors"
                          >
                            <ExternalLink className="w-4 h-4" />
                            <span className="text-sm font-medium">Open</span>
                          </Link>
                        </div>
                        <p className="text-gray-600 text-sm mb-2">{item.description}</p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span>{item.estimatedTime} min</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Target className="w-3 h-3" />
                            <span>{item.type}</span>
                          </div>
                        </div>
                        {item.notes && (
                          <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm">
                            <strong>Notes:</strong> {item.notes}
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : (
            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-12 border border-gray-200 text-center">
              <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No Plan Selected</h3>
              <p className="text-gray-500">Select a study plan from the sidebar or create a new one to get started.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudyPlanner;