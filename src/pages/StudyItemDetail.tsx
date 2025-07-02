import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, Target, CheckCircle, BookOpen, Edit3, Save, X } from 'lucide-react';
import { useStudyPlan } from '../contexts/StudyPlanContext';

const StudyItemDetail = () => {
  const { planId, itemId } = useParams();
  const { studyPlans, toggleItemCompletion, addNoteToItem } = useStudyPlan();
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [noteText, setNoteText] = useState('');

  const plan = studyPlans.find(p => p.id === planId);
  const item = plan?.items.find(i => i.id === itemId);

  if (!plan || !item) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Study Item Not Found</h2>
        <Link to="/study-planner" className="text-blue-600 hover:text-blue-700">
          Return to Study Planner
        </Link>
      </div>
    );
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800 border-green-200';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'advanced': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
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

  const handleSaveNotes = () => {
    addNoteToItem(planId!, itemId!, noteText);
    setIsEditingNotes(false);
    setNoteText('');
  };

  const startEditingNotes = () => {
    setNoteText(item.notes || '');
    setIsEditingNotes(true);
  };

  // Generate detailed content based on the item
  const generateDetailedContent = () => {
    const subject = plan.subject;
    const title = item.title;
    
    switch (item.type) {
      case 'reading':
        return {
          sections: [
            {
              title: 'Overview',
              content: `This section provides a comprehensive introduction to ${title.toLowerCase()}. You'll learn the fundamental concepts, key terminology, and basic principles that form the foundation of ${subject}.`
            },
            {
              title: 'Key Concepts',
              content: `Understanding the core concepts is essential for mastering ${subject}. This includes theoretical frameworks, practical applications, and real-world examples that demonstrate how these concepts are applied in various contexts.`
            },
            {
              title: 'Learning Objectives',
              content: `By the end of this study session, you should be able to:\n• Define key terms and concepts\n• Explain fundamental principles\n• Identify practical applications\n• Connect concepts to real-world scenarios`
            },
            {
              title: 'Further Reading',
              content: `To deepen your understanding, consider exploring additional resources such as academic papers, textbooks, and online courses related to ${subject}.`
            }
          ]
        };
      case 'research':
        return {
          sections: [
            {
              title: 'Research Methodology',
              content: `This research component focuses on developing a deeper understanding of ${title.toLowerCase()} through systematic investigation and analysis.`
            },
            {
              title: 'Key Questions',
              content: `Consider these research questions:\n• What are the current trends in ${subject}?\n• How do different approaches compare?\n• What are the practical implications?\n• What gaps exist in current knowledge?`
            },
            {
              title: 'Resources',
              content: `Utilize academic databases, peer-reviewed journals, and reputable online sources to gather comprehensive information about your research topic.`
            }
          ]
        };
      case 'practice':
        return {
          sections: [
            {
              title: 'Practice Exercises',
              content: `Apply your knowledge through hands-on exercises and practical applications related to ${title.toLowerCase()}.`
            },
            {
              title: 'Problem-Solving Approach',
              content: `1. Analyze the problem\n2. Identify relevant concepts\n3. Apply appropriate methods\n4. Evaluate your solution\n5. Reflect on the learning process`
            },
            {
              title: 'Self-Assessment',
              content: `After completing the exercises, assess your understanding and identify areas that may need additional review or practice.`
            }
          ]
        };
      case 'quiz':
        return {
          sections: [
            {
              title: 'Assessment Overview',
              content: `This quiz will test your understanding of ${title.toLowerCase()} and help identify areas for further study.`
            },
            {
              title: 'Preparation Tips',
              content: `• Review key concepts and definitions\n• Practice with sample questions\n• Focus on understanding rather than memorization\n• Take breaks to avoid fatigue`
            },
            {
              title: 'Quiz Format',
              content: `The assessment includes multiple choice questions, short answers, and practical applications to comprehensively evaluate your knowledge.`
            }
          ]
        };
      default:
        return {
          sections: [
            {
              title: 'Study Content',
              content: `Detailed study material for ${title} in ${subject}.`
            }
          ]
        };
    }
  };

  const content = generateDetailedContent();

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link
          to="/study-planner"
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Study Planner</span>
        </Link>
      </div>

      {/* Item Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-lg"
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-4">
              <span className="text-3xl">{getTypeIcon(item.type)}</span>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{item.title}</h1>
                <p className="text-gray-600">from {plan.title}</p>
              </div>
            </div>
            
            <p className="text-gray-700 mb-4">{item.description}</p>
            
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-1 text-gray-600">
                <Clock className="w-4 h-4" />
                <span>{item.estimatedTime} minutes</span>
              </div>
              <div className="flex items-center space-x-1 text-gray-600">
                <Target className="w-4 h-4" />
                <span className="capitalize">{item.type}</span>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getDifficultyColor(item.difficulty)}`}>
                {item.difficulty}
              </span>
            </div>
          </div>
          
          <button
            onClick={() => toggleItemCompletion(planId!, itemId!)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-300 ${
              item.completed
                ? 'bg-green-100 text-green-700 border border-green-200'
                : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-green-50 hover:text-green-600'
            }`}
          >
            <CheckCircle className="w-5 h-5" />
            <span>{item.completed ? 'Completed' : 'Mark Complete'}</span>
          </button>
        </div>
      </motion.div>

      {/* Content Sections */}
      <div className="space-y-6">
        {content.sections.map((section, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-lg"
          >
            <h2 className="text-xl font-semibold text-gray-900 mb-4">{section.title}</h2>
            <div className="prose max-w-none">
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {section.content}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Resources */}
      {item.resources && item.resources.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Resources</h2>
          <div className="space-y-2">
            {item.resources.map((resource, index) => (
              <div key={index} className="flex items-center space-x-2">
                <BookOpen className="w-4 h-4 text-gray-500" />
                {resource.startsWith('http') ? (
                  <a
                    href={resource}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 underline"
                  >
                    {resource}
                  </a>
                ) : (
                  <span className="text-gray-700">{resource}</span>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Notes Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-lg"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Notes</h2>
          {!isEditingNotes && (
            <button
              onClick={startEditingNotes}
              className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Notes</span>
            </button>
          )}
        </div>
        
        {isEditingNotes ? (
          <div className="space-y-4">
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={6}
              placeholder="Add your notes here..."
            />
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setIsEditingNotes(false)}
                className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
              <button
                onClick={handleSaveNotes}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>Save Notes</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="min-h-[100px]">
            {item.notes ? (
              <p className="text-gray-700 whitespace-pre-line">{item.notes}</p>
            ) : (
              <p className="text-gray-500 italic">No notes added yet. Click "Edit Notes" to add your thoughts and observations.</p>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default StudyItemDetail;