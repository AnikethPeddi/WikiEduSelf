import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Play, Save, Edit3, Trash2, CheckCircle, XCircle, Clock, Sparkles, Brain, Loader } from 'lucide-react';
import { aiService } from '../utils/aiService';

interface Question {
  id: string;
  type: 'multiple-choice' | 'true-false' | 'short-answer';
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation?: string;
}

interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  timeLimit?: number;
  createdAt: Date;
}

const QuizBuilder = () => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showAIGenerator, setShowAIGenerator] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [quizResults, setQuizResults] = useState<{ score: number; total: number } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiStatus, setAiStatus] = useState({ isInitialized: false, hasTextGenerator: false });

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    timeLimit: '',
  });

  const [aiFormData, setAiFormData] = useState({
    topic: '',
    difficulty: 'intermediate',
    questionCount: '5',
    questionTypes: ['multiple-choice'],
  });

  const [questionForm, setQuestionForm] = useState({
    type: 'multiple-choice' as Question['type'],
    question: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    explanation: '',
  });

  useEffect(() => {
    // Initialize AI service and check status
    const initAI = async () => {
      try {
        await aiService.initialize();
        setAiStatus(aiService.getModelStatus());
      } catch (error) {
        console.error('Failed to initialize AI:', error);
      }
    };
    
    initAI();
  }, []);

  const createQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    const newQuiz: Quiz = {
      id: Date.now().toString(),
      title: formData.title,
      description: formData.description,
      questions: [],
      timeLimit: formData.timeLimit ? parseInt(formData.timeLimit) : undefined,
      createdAt: new Date(),
    };
    setQuizzes(prev => [...prev, newQuiz]);
    setCurrentQuiz(newQuiz);
    setShowCreateForm(false);
    setFormData({ title: '', description: '', timeLimit: '' });
  };

  const generateAIQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    
    try {
      const questionCount = parseInt(aiFormData.questionCount);
      const questions = await aiService.generateQuizQuestions(
        aiFormData.topic,
        questionCount,
        aiFormData.difficulty
      );

      const newQuiz: Quiz = {
        id: Date.now().toString(),
        title: `AI Generated Quiz: ${aiFormData.topic}`,
        description: `An AI-generated quiz about ${aiFormData.topic} with ${aiFormData.questionCount} questions at ${aiFormData.difficulty} level.`,
        questions: questions,
        timeLimit: 30,
        createdAt: new Date(),
      };

      setQuizzes(prev => [...prev, newQuiz]);
      setCurrentQuiz(newQuiz);
      setShowAIGenerator(false);
      setAiFormData({
        topic: '',
        difficulty: 'intermediate',
        questionCount: '5',
        questionTypes: ['multiple-choice'],
      });
    } catch (error) {
      console.error('Failed to generate AI quiz:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const addQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuiz) return;

    const newQuestion: Question = {
      id: Date.now().toString(),
      type: questionForm.type,
      question: questionForm.question,
      options: questionForm.type === 'multiple-choice' ? questionForm.options.filter(o => o.trim()) : undefined,
      correctAnswer: questionForm.correctAnswer,
      explanation: questionForm.explanation,
    };

    const updatedQuiz = {
      ...currentQuiz,
      questions: [...currentQuiz.questions, newQuestion],
    };

    setQuizzes(prev => prev.map(q => q.id === currentQuiz.id ? updatedQuiz : q));
    setCurrentQuiz(updatedQuiz);
    setQuestionForm({
      type: 'multiple-choice',
      question: '',
      options: ['', '', '', ''],
      correctAnswer: '',
      explanation: '',
    });
  };

  const startQuiz = () => {
    if (!currentQuiz || currentQuiz.questions.length === 0) {
      return;
    }
    
    setIsPlaying(true);
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setQuizResults(null);
  };

  const submitAnswer = (answer: string) => {
    if (!currentQuiz || currentQuiz.questions.length === 0) return;
    
    const currentQuestion = currentQuiz.questions[currentQuestionIndex];
    if (!currentQuestion) return;
    
    setUserAnswers(prev => ({ ...prev, [currentQuestion.id]: answer }));

    if (currentQuestionIndex < currentQuiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    if (!currentQuiz) return;

    let correctCount = 0;
    currentQuiz.questions.forEach(question => {
      if (userAnswers[question.id] === question.correctAnswer) {
        correctCount++;
      }
    });

    setQuizResults({
      score: correctCount,
      total: currentQuiz.questions.length,
    });
  };

  const resetQuiz = () => {
    setIsPlaying(false);
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setQuizResults(null);
  };

  const getQuestionTypeIcon = (type: Question['type']) => {
    switch (type) {
      case 'multiple-choice': return '📝';
      case 'true-false': return '✅';
      case 'short-answer': return '✍️';
      default: return '❓';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quiz Builder</h1>
          <p className="text-gray-600 mt-2">Create and take interactive quizzes with local AI assistance</p>
          {aiStatus.isInitialized && (
            <div className="mt-2 flex items-center space-x-2 text-sm text-green-600">
              <Brain className="w-4 h-4" />
              <span>Local AI models loaded and ready</span>
            </div>
          )}
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowAIGenerator(true)}
            disabled={isGenerating}
            className="flex items-center space-x-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-purple-600 hover:to-indigo-700 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50"
          >
            {isGenerating ? (
              <Loader className="w-5 h-5 animate-spin" />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
            <span>{isGenerating ? 'Generating...' : 'AI Generate'}</span>
          </button>
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            <Plus className="w-5 h-5" />
            <span>Create Quiz</span>
          </button>
        </div>
      </div>

      {/* AI Quiz Generator */}
      {showAIGenerator && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-xl p-6 shadow-lg"
        >
          <div className="flex items-center space-x-2 mb-4">
            <Brain className="w-6 h-6 text-purple-600" />
            <h2 className="text-xl font-semibold text-purple-900">Local AI Quiz Generator</h2>
            {!aiStatus.isInitialized && (
              <span className="text-sm text-orange-600">(Loading AI models...)</span>
            )}
          </div>
          <form onSubmit={generateAIQuiz} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-purple-700 mb-2">Topic</label>
                <input
                  type="text"
                  value={aiFormData.topic}
                  onChange={(e) => setAiFormData({ ...aiFormData, topic: e.target.value })}
                  className="w-full px-4 py-2 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="e.g., Machine Learning, JavaScript, Python"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-purple-700 mb-2">Difficulty</label>
                <select
                  value={aiFormData.difficulty}
                  onChange={(e) => setAiFormData({ ...aiFormData, difficulty: e.target.value })}
                  className="w-full px-4 py-2 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-purple-700 mb-2">Number of Questions</label>
                <select
                  value={aiFormData.questionCount}
                  onChange={(e) => setAiFormData({ ...aiFormData, questionCount: e.target.value })}
                  className="w-full px-4 py-2 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="3">3 Questions</option>
                  <option value="5">5 Questions</option>
                  <option value="10">10 Questions</option>
                  <option value="15">15 Questions</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowAIGenerator(false)}
                className="px-4 py-2 text-purple-600 hover:text-purple-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isGenerating}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
              >
                {isGenerating ? 'Generating...' : 'Generate Quiz'}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Manual Quiz Creation */}
      {showCreateForm && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Create New Quiz</h2>
          <form onSubmit={createQuiz} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., JavaScript Fundamentals"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Time Limit (minutes)</label>
                <input
                  type="number"
                  value={formData.timeLimit}
                  onChange={(e) => setFormData({ ...formData, timeLimit: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Optional"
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
                placeholder="Describe your quiz..."
                required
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
                Create Quiz
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Quiz Playing Mode */}
      {isPlaying && currentQuiz && currentQuiz.questions.length > 0 && !quizResults && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-lg"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{currentQuiz.title}</h2>
              <p className="text-gray-600">Question {currentQuestionIndex + 1} of {currentQuiz.questions.length}</p>
            </div>
            {currentQuiz.timeLimit && (
              <div className="flex items-center space-x-2 text-gray-600">
                <Clock className="w-4 h-4" />
                <span>{currentQuiz.timeLimit} min</span>
              </div>
            )}
          </div>

          <div className="mb-6">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestionIndex + 1) / currentQuiz.questions.length) * 100}%` }}
              />
            </div>
          </div>

          {(() => {
            const currentQuestion = currentQuiz.questions[currentQuestionIndex];
            if (!currentQuestion) return null;
            
            return (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="text-3xl mb-2">{getQuestionTypeIcon(currentQuestion.type)}</div>
                  <h3 className="text-xl font-semibold text-gray-900">{currentQuestion.question}</h3>
                </div>

                <div className="space-y-3">
                  {currentQuestion.type === 'multiple-choice' && currentQuestion.options?.map((option, index) => (
                    <button
                      key={index}
                      onClick={() => submitAnswer(option)}
                      className="w-full p-4 text-left bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-200 rounded-lg transition-all duration-300"
                    >
                      <span className="font-medium text-gray-700">{String.fromCharCode(65 + index)}.</span>
                      <span className="ml-2 text-gray-900">{option}</span>
                    </button>
                  ))}

                  {currentQuestion.type === 'true-false' && (
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        onClick={() => submitAnswer('true')}
                        className="p-4 bg-green-50 hover:bg-green-100 border border-green-200 rounded-lg transition-all duration-300 text-green-800 font-medium"
                      >
                        ✅ True
                      </button>
                      <button
                        onClick={() => submitAnswer('false')}
                        className="p-4 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-all duration-300 text-red-800 font-medium"
                      >
                        ❌ False
                      </button>
                    </div>
                  )}

                  {currentQuestion.type === 'short-answer' && (
                    <div className="space-y-4">
                      <textarea
                        placeholder="Type your answer here..."
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        rows={4}
                      />
                      <button
                        onClick={() => submitAnswer('user-answer')}
                        className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Submit Answer
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </motion.div>
      )}

      {/* Quiz Results */}
      {quizResults && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/80 backdrop-blur-sm rounded-xl p-8 border border-gray-200 shadow-lg text-center"
        >
          <div className="mb-6">
            <div className="text-6xl mb-4">
              {quizResults.score / quizResults.total >= 0.8 ? '🎉' : 
               quizResults.score / quizResults.total >= 0.6 ? '👍' : '📚'}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Quiz Complete!</h2>
            <p className="text-xl text-gray-600">
              You scored {quizResults.score} out of {quizResults.total} questions correctly
            </p>
            <div className="mt-4">
              <div className="text-3xl font-bold text-blue-600">
                {Math.round((quizResults.score / quizResults.total) * 100)}%
              </div>
            </div>
          </div>
          <div className="flex justify-center space-x-4">
            <button
              onClick={resetQuiz}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Retake Quiz
            </button>
            <button
              onClick={() => setIsPlaying(false)}
              className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Back to Quizzes
            </button>
          </div>
        </motion.div>
      )}

      {/* Quiz Management */}
      {!isPlaying && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quiz List */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">Your Quizzes</h2>
            <div className="space-y-3">
              {quizzes.map((quiz) => (
                <motion.div
                  key={quiz.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`p-4 rounded-lg border cursor-pointer transition-all duration-300 ${
                    currentQuiz?.id === quiz.id
                      ? 'bg-blue-50 border-blue-200 shadow-md'
                      : 'bg-white/60 border-gray-200 hover:shadow-lg'
                  }`}
                  onClick={() => setCurrentQuiz(quiz)}
                >
                  <h3 className="font-semibold text-gray-900">{quiz.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{quiz.description}</p>
                  <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                    <span>{quiz.questions.length} questions</span>
                    {quiz.timeLimit && <span>{quiz.timeLimit} min</span>}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Quiz Details */}
          <div className="lg:col-span-2">
            {currentQuiz ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">{currentQuiz.title}</h2>
                      <p className="text-gray-600 mt-1">{currentQuiz.description}</p>
                      <div className="mt-4 flex items-center space-x-4 text-sm text-gray-600">
                        <span>{currentQuiz.questions.length} questions</span>
                        {currentQuiz.timeLimit && (
                          <>
                            <span>•</span>
                            <span>{currentQuiz.timeLimit} minutes</span>
                          </>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={startQuiz}
                      disabled={currentQuiz.questions.length === 0}
                      className={`flex items-center space-x-2 px-6 py-3 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl ${
                        currentQuiz.questions.length === 0
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700'
                      }`}
                    >
                      <Play className="w-5 h-5" />
                      <span>Start Quiz</span>
                    </button>
                  </div>
                  {currentQuiz.questions.length === 0 && (
                    <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800">
                        This quiz has no questions yet. Add some questions below or use AI generation to create questions automatically.
                      </p>
                    </div>
                  )}
                </div>

                {/* Add Question Form */}
                <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-lg">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Question</h3>
                  <form onSubmit={addQuestion} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Question Type</label>
                      <select
                        value={questionForm.type}
                        onChange={(e) => setQuestionForm({ ...questionForm, type: e.target.value as Question['type'] })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="multiple-choice">Multiple Choice</option>
                        <option value="true-false">True/False</option>
                        <option value="short-answer">Short Answer</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Question</label>
                      <textarea
                        value={questionForm.question}
                        onChange={(e) => setQuestionForm({ ...questionForm, question: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        rows={2}
                        placeholder="Enter your question..."
                        required
                      />
                    </div>

                    {questionForm.type === 'multiple-choice' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Answer Options</label>
                        <div className="space-y-2">
                          {questionForm.options.map((option, index) => (
                            <input
                              key={index}
                              type="text"
                              value={option}
                              onChange={(e) => {
                                const newOptions = [...questionForm.options];
                                newOptions[index] = e.target.value;
                                setQuestionForm({ ...questionForm, options: newOptions });
                              }}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder={`Option ${index + 1}`}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Correct Answer</label>
                      {questionForm.type === 'multiple-choice' ? (
                        <select
                          value={questionForm.correctAnswer}
                          onChange={(e) => setQuestionForm({ ...questionForm, correctAnswer: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required
                        >
                          <option value="">Select correct answer</option>
                          {questionForm.options.filter(o => o.trim()).map((option, index) => (
                            <option key={index} value={option}>{option}</option>
                          ))}
                        </select>
                      ) : questionForm.type === 'true-false' ? (
                        <select
                          value={questionForm.correctAnswer}
                          onChange={(e) => setQuestionForm({ ...questionForm, correctAnswer: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required
                        >
                          <option value="">Select answer</option>
                          <option value="true">True</option>
                          <option value="false">False</option>
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={questionForm.correctAnswer}
                          onChange={(e) => setQuestionForm({ ...questionForm, correctAnswer: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter the correct answer"
                          required
                        />
                      )}
                    </div>

                    <button
                      type="submit"
                      className="w-full px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Add Question
                    </button>
                  </form>
                </div>

                {/* Questions List */}
                {currentQuiz.questions.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Questions</h3>
                    {currentQuiz.questions.map((question, index) => (
                      <motion.div
                        key={question.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-gray-200 hover:shadow-lg transition-all duration-300"
                      >
                        <div className="flex items-start space-x-3">
                          <div className="text-lg">{getQuestionTypeIcon(question.type)}</div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <h4 className="font-semibold text-gray-900">{question.question}</h4>
                              <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full">
                                {question.type}
                              </span>
                            </div>
                            {question.type === 'multiple-choice' && question.options && (
                              <div className="mt-2 space-y-1">
                                {question.options.map((option, optIndex) => (
                                  <div
                                    key={optIndex}
                                    className={`text-sm px-2 py-1 rounded ${
                                      option === question.correctAnswer
                                        ? 'bg-green-100 text-green-800 font-medium'
                                        : 'text-gray-600'
                                    }`}
                                  >
                                    {String.fromCharCode(65 + optIndex)}. {option}
                                    {option === question.correctAnswer && ' ✓'}
                                  </div>
                                ))}
                              </div>
                            )}
                            {question.type !== 'multiple-choice' && (
                              <div className="mt-2 text-sm text-green-600 font-medium">
                                Answer: {question.correctAnswer}
                              </div>
                            )}
                            {question.explanation && (
                              <div className="mt-2 text-sm text-gray-600 italic">
                                Explanation: {question.explanation}
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="bg-white/60 backdrop-blur-sm rounded-xl p-12 border border-gray-200 text-center">
                <div className="text-6xl mb-4">🧠</div>
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No Quiz Selected</h3>
                <p className="text-gray-500">Select a quiz from the sidebar or create a new one to get started.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizBuilder;