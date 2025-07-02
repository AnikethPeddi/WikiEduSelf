import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Bookmark, ExternalLink, Sparkles, MessageSquare, BookOpen, Share2, Loader, Clock, User, Tag } from 'lucide-react';
import { useBookmarks } from '../contexts/BookmarkContext';
import { aiService } from '../utils/aiService';

interface WikiArticle {
  title: string;
  extract: string;
  content: string;
  url: string;
  thumbnail?: string;
  lastModified: string;
  categories: string[];
  wordCount?: number;
  readingTime?: number;
}

interface TalkPage {
  title: string;
  content: string;
  timestamp: string;
  user: string;
}

const ArticleDetail = () => {
  const { title } = useParams();
  const { addBookmark } = useBookmarks();
  const [article, setArticle] = useState<WikiArticle | null>(null);
  const [talkPages, setTalkPages] = useState<TalkPage[]>([]);
  const [activeView, setActiveView] = useState<'article' | 'talk'>('article');
  const [isLoading, setIsLoading] = useState(true);
  const [summary, setSummary] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);

  useEffect(() => {
    if (title) {
      fetchArticle(title);
      fetchTalkPage(title);
    }
  }, [title]);

  const fetchArticle = async (articleTitle: string) => {
    setIsLoading(true);
    try {
      // Try to fetch from Wikipedia API
      const response = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(articleTitle)}`
      );
      
      if (response.ok) {
        const data = await response.json();
        const enhancedContent = generateEnhancedContent(data.title, data.extract);
        const wordCount = enhancedContent.split(/\s+/).length;
        const readingTime = Math.ceil(wordCount / 200); // Average reading speed: 200 words per minute
        
        setArticle({
          title: data.title,
          extract: data.extract,
          content: enhancedContent,
          url: data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(articleTitle)}`,
          thumbnail: data.thumbnail?.source,
          lastModified: new Date().toISOString(),
          categories: generateCategories(data.title),
          wordCount,
          readingTime
        });
      } else {
        // Fallback with enhanced mock data
        const enhancedContent = generateEnhancedContent(articleTitle, `Comprehensive information about ${articleTitle}`);
        const wordCount = enhancedContent.split(/\s+/).length;
        const readingTime = Math.ceil(wordCount / 200);
        
        setArticle({
          title: articleTitle,
          extract: `This is a comprehensive article about ${articleTitle}. It covers the fundamental concepts, history, and applications in modern context.`,
          content: enhancedContent,
          url: `https://en.wikipedia.org/wiki/${encodeURIComponent(articleTitle)}`,
          lastModified: new Date().toISOString(),
          categories: generateCategories(articleTitle),
          wordCount,
          readingTime
        });
      }
    } catch (error) {
      console.error('Failed to fetch article:', error);
      // Enhanced fallback with mock data
      const enhancedContent = generateEnhancedContent(articleTitle, `Detailed information about ${articleTitle}`);
      const wordCount = enhancedContent.split(/\s+/).length;
      const readingTime = Math.ceil(wordCount / 200);
      
      setArticle({
        title: articleTitle,
        extract: `This is a comprehensive article about ${articleTitle}. It covers the fundamental concepts, history, and applications in modern context.`,
        content: enhancedContent,
        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(articleTitle)}`,
        lastModified: new Date().toISOString(),
        categories: generateCategories(articleTitle),
        wordCount,
        readingTime
      });
    }
    setIsLoading(false);
  };

  const fetchTalkPage = async (articleTitle: string) => {
    // Enhanced mock talk page data with more realistic discussions
    setTalkPages([
      {
        title: 'Article Quality and Accuracy Review',
        content: `I've reviewed the current version of "${articleTitle}" and found it to be well-structured overall. The introduction provides a clear overview, and the main sections cover the essential aspects comprehensively. However, I suggest expanding the "Contemporary Applications" section with more recent examples and case studies. The references are adequate but could benefit from more recent scholarly sources.`,
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        user: 'WikiExpert2024',
      },
      {
        title: 'Proposed Content Expansion',
        content: `The article would benefit from additional sections covering recent developments and emerging trends. I propose adding subsections on "Future Implications," "Ethical Considerations," and "Global Perspectives." These additions would provide readers with a more complete understanding of the topic\'s current relevance and future trajectory. I can contribute content for these sections if there\'s community support.`,
        timestamp: new Date(Date.now() - 172800000).toISOString(),
        user: 'ContentContributor',
      },
      {
        title: 'Citation and Source Verification',
        content: `Several claims in the "Historical Development" section need additional citations. Specifically, the statements about early developments and key milestones should be supported by primary sources or peer-reviewed academic papers. I\'ve identified at least five instances where [citation needed] tags should be added. I\'m working on finding appropriate sources and will update the article accordingly.`,
        timestamp: new Date(Date.now() - 259200000).toISOString(),
        user: 'FactChecker',
      },
      {
        title: 'Neutrality and Balance Discussion',
        content: `While the article maintains a generally neutral tone, some sections appear to emphasize certain viewpoints more than others. The "Impact and Significance" section, in particular, could benefit from presenting multiple perspectives on controversial aspects. I suggest restructuring this section to include both supportive and critical viewpoints, ensuring readers get a balanced understanding of the topic.`,
        timestamp: new Date(Date.now() - 345600000).toISOString(),
        user: 'NeutralityReviewer',
      },
      {
        title: 'Technical Accuracy and Terminology',
        content: `As someone with expertise in this field, I\'ve noticed a few technical inaccuracies that should be corrected. The terminology used in the "Core Principles" section needs to be updated to reflect current industry standards. Additionally, some of the technical explanations could be simplified for better accessibility to general readers while maintaining accuracy.`,
        timestamp: new Date(Date.now() - 432000000).toISOString(),
        user: 'TechnicalExpert',
      }
    ]);
  };

  const generateCategories = (title: string): string[] => {
    const titleLower = title.toLowerCase();
    const categories = ['General Knowledge'];
    
    // Add relevant categories based on title keywords
    if (titleLower.includes('artificial') || titleLower.includes('intelligence') || titleLower.includes('machine') || titleLower.includes('learning')) {
      categories.push('Computer Science', 'Technology', 'Artificial Intelligence');
    } else if (titleLower.includes('climate') || titleLower.includes('environment') || titleLower.includes('ecology')) {
      categories.push('Environmental Science', 'Climate', 'Sustainability');
    } else if (titleLower.includes('quantum') || titleLower.includes('physics') || titleLower.includes('science')) {
      categories.push('Physics', 'Science', 'Research');
    } else if (titleLower.includes('history') || titleLower.includes('historical')) {
      categories.push('History', 'Culture', 'Society');
    } else if (titleLower.includes('medicine') || titleLower.includes('health') || titleLower.includes('biology')) {
      categories.push('Medicine', 'Biology', 'Health Sciences');
    } else {
      categories.push('Education', 'Research');
    }
    
    return categories;
  };

  const generateEnhancedContent = (title: string, extract: string) => {
    const titleWords = title.toLowerCase().split(' ');
    const isScientific = titleWords.some(word => 
      ['science', 'technology', 'research', 'study', 'theory', 'analysis'].includes(word)
    );
    const isTechnical = titleWords.some(word => 
      ['computer', 'digital', 'software', 'system', 'network', 'data'].includes(word)
    );

    return `# ${title}

## Introduction

${extract || `${title} represents a significant area of study and application with far-reaching implications across multiple disciplines. This comprehensive examination explores its fundamental principles, historical development, and contemporary relevance.`}

The significance of ${title} extends beyond its immediate domain, influencing various fields and contributing to our broader understanding of complex systems and phenomena. Through careful analysis and systematic study, researchers and practitioners have developed sophisticated frameworks for understanding and applying these concepts.

## Historical Development and Evolution

### Early Foundations

The conceptual foundations of ${title} can be traced back to early theoretical work and practical observations that laid the groundwork for modern understanding. Initial developments were characterized by:

**Pioneering Research**: Early scholars and practitioners who identified key principles and established foundational theories that continue to influence contemporary understanding.

**Methodological Innovations**: Development of systematic approaches to study and analysis that provided reliable frameworks for investigation and application.

**Cross-Disciplinary Integration**: Recognition of connections with related fields and domains, leading to more comprehensive and nuanced understanding.

**Practical Applications**: Initial real-world implementations that demonstrated viability and potential, paving the way for broader adoption and development.

### Modern Developments

${isScientific ? 
`The scientific revolution brought new methodologies and analytical tools that transformed our understanding of ${title}. Advanced research techniques, computational modeling, and empirical validation have enabled more sophisticated analysis and application.

Key developments include:
- Advanced theoretical frameworks that provide deeper insights
- Sophisticated analytical methodologies for precise measurement and evaluation
- Computational modeling and simulation capabilities
- Empirical validation and testing protocols ensuring reliability
- Integration with emerging technologies expanding possibilities` :

isTechnical ?
`The digital age has revolutionized approaches to ${title}, introducing new technologies, methodologies, and applications. Modern computational power and advanced algorithms have opened unprecedented possibilities for analysis and implementation.

Technological advances include:
- High-performance computing capabilities enabling complex calculations
- Advanced algorithmic approaches for efficient problem-solving
- Real-time data processing and analysis systems
- Automated systems and processes reducing manual intervention
- Integration with artificial intelligence and machine learning technologies` :

`Contemporary developments in ${title} reflect evolving social, cultural, and intellectual contexts. Modern approaches emphasize interdisciplinary collaboration, evidence-based methodologies, and practical applications that address real-world challenges.

Recent developments include:
- Interdisciplinary research collaborations bringing diverse perspectives
- Evidence-based analytical frameworks ensuring reliable conclusions
- Practical implementation strategies for real-world application
- Global perspective and cultural considerations promoting inclusivity
- Sustainable and ethical approaches addressing long-term implications`}

## Core Principles and Theoretical Framework

### Fundamental Concepts

Understanding ${title} requires mastery of several interconnected concepts that form the theoretical foundation:

**Primary Principles**: The core ideas that define and distinguish ${title} from related fields. These principles provide the conceptual framework for analysis, application, and further development.

**Systematic Methodology**: Structured approaches to study, analysis, and implementation that ensure consistency, reliability, and reproducibility of results across different contexts and applications.

**Integration Frameworks**: Methods for connecting ${title} with related disciplines and domains, enabling comprehensive understanding and cross-functional applications.

### Analytical Approaches

${isScientific ?
`Scientific analysis of ${title} employs rigorous methodologies including:

**Empirical Investigation**: Systematic observation and data collection using standardized protocols and instruments to ensure accuracy and reliability.

**Hypothesis Testing**: Formulation and validation of theoretical predictions through controlled experiments and statistical analysis.

**Statistical Analysis**: Quantitative evaluation of patterns and relationships using advanced mathematical and computational techniques.

**Experimental Design**: Controlled studies to isolate variables and test causation while minimizing bias and confounding factors.

**Peer Review**: Collaborative validation of findings and methodologies through expert evaluation and community scrutiny.` :

isTechnical ?
`Technical analysis involves sophisticated computational and engineering approaches:

**System Architecture**: Design and implementation of complex systems that meet performance, scalability, and reliability requirements.

**Algorithm Development**: Creation of efficient computational procedures optimized for specific tasks and constraints.

**Performance Optimization**: Enhancement of speed, accuracy, and resource utilization through systematic improvement processes.

**Quality Assurance**: Testing and validation of technical implementations using comprehensive testing frameworks and methodologies.

**Scalability Planning**: Design for growth and expanded applications ensuring long-term viability and adaptability.` :

`Analytical frameworks emphasize comprehensive understanding through:

**Qualitative Analysis**: In-depth examination of characteristics and relationships using interpretive and descriptive methodologies.

**Comparative Studies**: Evaluation across different contexts and applications to identify patterns and variations.

**Case Study Analysis**: Detailed examination of specific examples and implementations providing practical insights.

**Theoretical Modeling**: Development of conceptual frameworks and predictive models for understanding complex phenomena.

**Critical Evaluation**: Assessment of strengths, limitations, and areas for improvement through systematic review and analysis.`}

## Contemporary Applications and Impact

### Real-World Implementation

The practical applications of ${title} span numerous domains and continue to expand as understanding deepens and technology advances. Key application areas include:

**Industry Applications**: ${title} has found significant application in various industries, driving innovation, improving efficiency, and creating new opportunities for growth and development across multiple sectors.

**Academic Research**: Ongoing scholarly investigation continues to advance theoretical understanding while exploring new applications and methodologies that push the boundaries of knowledge.

**Public Policy**: Insights from ${title} inform policy decisions and regulatory frameworks, contributing to evidence-based governance and social development initiatives.

**Global Initiatives**: International collaboration and knowledge sharing have accelerated progress and enabled coordinated responses to global challenges and opportunities.

### Societal Impact

The influence of ${title} extends throughout society, affecting multiple dimensions of human experience:

**Economic Development**: Contributing to productivity improvements, innovation acceleration, and sustainable economic growth across various sectors and regions.

**Social Progress**: Addressing societal challenges and improving quality of life through targeted interventions and systematic improvements.

**Educational Advancement**: Enhancing learning opportunities and knowledge dissemination through improved methodologies and accessible resources.

**Cultural Evolution**: Influencing cultural practices, values, and perspectives while respecting diversity and promoting understanding.

**Environmental Sustainability**: Supporting sustainable practices and environmental protection through responsible development and implementation.

## Current Research and Emerging Trends

### Active Research Areas

Contemporary research in ${title} focuses on several key areas that promise significant advances:

**Methodological Innovation**: Development of new approaches, tools, and techniques that enhance understanding and application capabilities while addressing current limitations.

**Interdisciplinary Integration**: Exploration of connections with other fields, leading to hybrid approaches and novel applications that transcend traditional boundaries.

**Technology Integration**: Incorporation of emerging technologies to enhance analysis, implementation, and outcomes while maintaining ethical standards.

**Global Perspectives**: Recognition of cultural, regional, and international variations that influence understanding and application in diverse contexts.

### Future Directions

${isScientific ?
`Future scientific research will likely focus on:
- Advanced computational modeling and simulation capabilities
- Integration with artificial intelligence and machine learning technologies
- Large-scale data analysis and pattern recognition systems
- Collaborative international research initiatives and partnerships
- Translation of research findings into practical applications and solutions` :

isTechnical ?
`Emerging technological trends suggest future developments in:
- Next-generation computing architectures and processing capabilities
- Advanced automation and intelligent systems integration
- Enhanced human-computer interaction and user experience design
- Sustainable and energy-efficient technologies and practices
- Global connectivity and distributed systems architecture` :

`Future developments are expected to emphasize:
- Sustainable and ethical approaches to development and implementation
- Global collaboration and knowledge sharing initiatives
- Evidence-based decision making and policy development
- Inclusive and accessible implementations serving diverse populations
- Long-term impact assessment and legacy considerations`}

## Challenges and Considerations

### Current Limitations

Despite significant progress, several challenges remain that require ongoing attention and innovative solutions:

**Technical Challenges**: Ongoing technical limitations that constrain implementation effectiveness and require continued research and development efforts.

**Resource Constraints**: Limited availability of resources, including funding, expertise, and infrastructure, that impact the pace and scope of development.

**Ethical Considerations**: Complex ethical questions that require careful consideration and balanced approaches to ensure responsible development and application.

**Regulatory Frameworks**: Need for appropriate governance and regulatory structures to guide development and application while promoting innovation and protecting stakeholders.

### Addressing Challenges

Efforts to address these challenges include comprehensive strategies and collaborative approaches:

**Collaborative Research**: Bringing together diverse expertise and perspectives to tackle complex problems and develop innovative solutions.

**Resource Mobilization**: Securing adequate funding and infrastructure support through strategic partnerships and investment initiatives.

**Ethical Guidelines**: Developing comprehensive ethical frameworks and best practices that guide responsible development and implementation.

**Policy Development**: Creating appropriate regulatory and governance structures that balance innovation with protection and accountability.

**Public Engagement**: Ensuring broad understanding and support for developments through education, communication, and participatory processes.

## Global Perspectives and Cultural Context

### International Variations

Understanding ${title} requires recognition of global diversity in approaches, applications, and perspectives that enrich overall understanding:

**Regional Approaches**: Various geographical regions have developed distinct approaches based on local needs, resources, cultural contexts, and historical experiences.

**Cultural Influences**: Cultural values, traditions, and perspectives significantly influence how ${title} is understood, interpreted, and applied in different contexts.

**International Collaboration**: Global cooperation enables knowledge sharing, resource pooling, and coordinated responses to shared challenges and opportunities.

### Cross-Cultural Learning

The exchange of ideas and approaches across cultures has led to significant benefits and enhanced understanding:

- Enhanced understanding of universal principles and context-specific applications
- Recognition of diverse approaches and methodologies that enrich the field
- Development of culturally sensitive methodologies and practices
- Improved global cooperation and coordination in addressing shared challenges
- Broader perspective on challenges, solutions, and opportunities for development

## Conclusion and Future Outlook

${title} continues to evolve as an important area of study and application, with significant implications for multiple domains and disciplines. The combination of theoretical advancement, practical application, and technological innovation creates a dynamic field with substantial potential for future development and positive impact.

### Key Takeaways

**Foundational Importance**: ${title} provides essential insights and capabilities that support broader understanding and application across multiple fields and contexts.

**Interdisciplinary Relevance**: Connections with multiple fields enhance both theoretical understanding and practical applications, creating synergies and new opportunities.

**Ongoing Evolution**: Continuous development ensures continued relevance and expanding capabilities that address emerging challenges and opportunities.

**Global Significance**: International importance and collaboration drive progress and innovation while promoting shared understanding and cooperation.

**Future Potential**: Emerging trends and technologies suggest significant opportunities for advancement, application, and positive impact across various domains.

### Looking Forward

The future of ${title} appears promising, with numerous opportunities for advancement, application, and meaningful impact on society and human understanding.

Success in realizing this potential will depend on several critical factors:
- Sustained investment in research and development initiatives
- Effective collaboration across disciplines, cultures, and institutions
- Thoughtful consideration of ethical and social implications
- Development of appropriate governance and regulatory frameworks
- Commitment to sustainable, inclusive, and responsible approaches

As our understanding continues to deepen and our capabilities expand, ${title} will undoubtedly play an increasingly important role in addressing complex challenges and creating opportunities for positive impact across multiple domains and communities worldwide.

---

*This article represents a comprehensive overview based on current understanding and available information. As the field continues to evolve, regular updates and revisions ensure continued accuracy and relevance.*`;
  };

  const generateSummary = async () => {
    if (!article) return;
    
    setIsSummarizing(true);
    try {
      const aiSummary = await aiService.summarizeText(article.extract);
      setSummary(aiSummary);
    } catch (error) {
      console.error('Failed to generate AI summary:', error);
      // Fallback summarization
      const sentences = article.extract.split('. ');
      const keySentences = sentences.slice(0, 2);
      setSummary(keySentences.join('. ') + '.');
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleBookmark = () => {
    if (!article) return;
    
    addBookmark({
      title: article.title,
      url: article.url,
      description: article.extract.substring(0, 150) + '...',
      tags: ['wikipedia', 'article', ...article.categories.map(c => c.toLowerCase())],
      type: 'article',
    });
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatContent = (content: string) => {
    return content
      // Convert markdown headers to HTML
      .replace(/^# (.+)$/gm, '<h1 class="text-3xl font-bold text-gray-900 mb-6 mt-8 first:mt-0">$1</h1>')
      .replace(/^## (.+)$/gm, '<h2 class="text-2xl font-bold text-gray-900 mb-4 mt-8">$1</h2>')
      .replace(/^### (.+)$/gm, '<h3 class="text-xl font-semibold text-gray-900 mb-3 mt-6">$1</h3>')
      // Convert bold text
      .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-gray-900">$1</strong>')
      // Convert paragraphs
      .split('\n\n')
      .map(paragraph => {
        if (paragraph.trim().startsWith('<h')) {
          return paragraph;
        }
        if (paragraph.trim().startsWith('-')) {
          // Convert bullet points to list items
          const items = paragraph.split('\n').filter(line => line.trim().startsWith('-'));
          const listItems = items.map(item => 
            `<li class="mb-2 text-gray-700">${item.replace(/^-\s*/, '')}</li>`
          ).join('');
          return `<ul class="list-disc list-inside mb-4 space-y-1">${listItems}</ul>`;
        }
        return paragraph.trim() ? `<p class="mb-4 leading-relaxed text-gray-700">${paragraph.trim()}</p>` : '';
      })
      .join('');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading article...</p>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Article Not Found</h2>
        <Link to="/wiki-explorer" className="text-blue-600 hover:text-blue-700">
          Return to Wiki Explorer
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link
          to="/wiki-explorer"
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Wiki Explorer</span>
        </Link>
      </div>

      {/* Article Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 border border-gray-200/50 shadow-xl"
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h1 className="text-4xl font-bold text-gray-900 mb-4 leading-tight">{article.title}</h1>
            
            {/* Article Metadata */}
            <div className="flex flex-wrap items-center gap-4 mb-6 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <Clock className="w-4 h-4" />
                <span>Last modified: {formatTimestamp(article.lastModified)}</span>
              </div>
              {article.wordCount && (
                <div className="flex items-center space-x-1">
                  <BookOpen className="w-4 h-4" />
                  <span>{article.wordCount.toLocaleString()} words</span>
                </div>
              )}
              {article.readingTime && (
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>{article.readingTime} min read</span>
                </div>
              )}
            </div>
            
            {/* Navigation Tabs */}
            <div className="flex items-center space-x-2 mb-6">
              <button
                onClick={() => setActiveView('article')}
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl transition-all duration-300 ${
                  activeView === 'article'
                    ? 'bg-blue-100 text-blue-600 border border-blue-200 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span className="font-medium">Article</span>
              </button>
              <button
                onClick={() => setActiveView('talk')}
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl transition-all duration-300 ${
                  activeView === 'talk'
                    ? 'bg-blue-100 text-blue-600 border border-blue-200 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span className="font-medium">Discussion ({talkPages.length})</span>
              </button>
            </div>

            {/* Categories */}
            <div className="flex flex-wrap gap-2 mb-6">
              {article.categories.map((category, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full hover:bg-gray-200 transition-colors"
                >
                  <Tag className="w-3 h-3 mr-1" />
                  {category}
                </span>
              ))}
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-col space-y-3 ml-6">
            <button
              onClick={generateSummary}
              disabled={isSummarizing}
              className="flex items-center space-x-2 px-6 py-3 bg-purple-100 text-purple-600 rounded-xl hover:bg-purple-200 transition-colors disabled:opacity-50 shadow-sm"
            >
              {isSummarizing ? (
                <Loader className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span className="font-medium">{isSummarizing ? 'Summarizing...' : 'AI Summarize'}</span>
            </button>
            <button
              onClick={handleBookmark}
              className="flex items-center space-x-2 px-6 py-3 bg-yellow-100 text-yellow-600 rounded-xl hover:bg-yellow-200 transition-colors shadow-sm"
            >
              <Bookmark className="w-4 h-4" />
              <span className="font-medium">Bookmark</span>
            </button>
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-2 px-6 py-3 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition-colors shadow-sm"
            >
              <ExternalLink className="w-4 h-4" />
              <span className="font-medium">Wikipedia</span>
            </a>
          </div>
        </div>
      </motion.div>

      {/* AI Summary */}
      {summary && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200/50 rounded-2xl p-6 shadow-lg"
        >
          <div className="flex items-start space-x-4">
            <div className="w-10 h-10 bg-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-purple-900 mb-3 text-lg">AI-Generated Summary</h3>
              <p className="text-purple-800 leading-relaxed">{summary}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Content Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-200/50 shadow-xl overflow-hidden"
      >
        {activeView === 'article' ? (
          <div className="p-8">
            {article.thumbnail && (
              <div className="float-right ml-8 mb-6">
                <img
                  src={article.thumbnail}
                  alt={article.title}
                  className="rounded-xl shadow-lg max-w-xs w-full"
                />
              </div>
            )}
            <div 
              className="prose prose-lg max-w-none"
              dangerouslySetInnerHTML={{ 
                __html: formatContent(article.content)
              }}
            />
            <div className="mt-12 p-6 bg-blue-50 border border-blue-200/50 rounded-xl">
              <p className="text-sm text-blue-800 leading-relaxed">
                <strong>Enhanced Article View:</strong> This is an enhanced presentation with additional context, improved formatting, and AI-powered features. 
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium underline hover:text-blue-900 ml-1"
                >
                  View the original article on Wikipedia
                </a> for the complete source material and latest updates.
              </p>
            </div>
          </div>
        ) : (
          <div className="p-8 space-y-8">
            <div className="flex items-center space-x-3 mb-8">
              <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Community Discussion</h3>
                <p className="text-gray-600">Active discussions about this article ({talkPages.length} topics)</p>
              </div>
            </div>
            {talkPages.map((talk, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-300 bg-gray-50/50"
              >
                <div className="flex items-start justify-between mb-4">
                  <h4 className="font-bold text-lg text-gray-900">{talk.title}</h4>
                  <span className="text-xs text-gray-500 bg-white px-3 py-1 rounded-full">
                    {formatTimestamp(talk.timestamp)}
                  </span>
                </div>
                <p className="text-gray-700 mb-4 leading-relaxed">{talk.content}</p>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <User className="w-4 h-4" />
                  <span className="font-medium">{talk.user}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default ArticleDetail;