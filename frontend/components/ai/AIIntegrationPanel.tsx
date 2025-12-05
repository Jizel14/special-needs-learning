'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Brain, Sparkles, TrendingUp, AlertCircle, CheckCircle2, Loader2, Heart, Lightbulb, Target, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { sentimentService } from '@/lib/ai/sentiment';
import { grokService } from '@/lib/ai/grok';

// Component to parse and display Grok analysis with visual formatting
function GrokAnalysisDisplay({ data }: { data: any }) {
  const analysis = data.analysis || data || '';
  
  // Parse sections from the analysis text
  const parseAnalysis = (text: string) => {
    const sections: { type: string; title: string; content: string; items?: string[] }[] = [];
    
    // Split by major headers (###)
    const headerRegex = /###\s+(.+?)\n\n/g;
    let lastIndex = 0;
    let match;
    
    while ((match = headerRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        const prevContent = text.substring(lastIndex, match.index).trim();
        if (prevContent) {
          sections.push({ type: 'text', title: '', content: prevContent });
        }
      }
      
      const sectionTitle = match[1];
      const nextMatch = headerRegex.exec(text);
      const sectionContent = nextMatch 
        ? text.substring(match.index + match[0].length, nextMatch.index).trim()
        : text.substring(match.index + match[0].length).trim();
      
      headerRegex.lastIndex = match.index + match[0].length;
      
      // Determine section type
      let type = 'text';
      if (sectionTitle.toLowerCase().includes('emotional') || sectionTitle.toLowerCase().includes('assessment')) {
        type = 'emotional';
      } else if (sectionTitle.toLowerCase().includes('learning') || sectionTitle.toLowerCase().includes('difficulties')) {
        type = 'learning';
      } else if (sectionTitle.toLowerCase().includes('recommendation') || sectionTitle.toLowerCase().includes('actionable')) {
        type = 'recommendations';
      } else if (sectionTitle.toLowerCase().includes('concern') || sectionTitle.toLowerCase().includes('warning')) {
        type = 'concerns';
      }
      
      // Extract bullet points
      const items = sectionContent.match(/^[-•*]\s+(.+)$/gm)?.map(item => item.replace(/^[-•*]\s+/, '')) || [];
      const cleanContent = sectionContent.replace(/^[-•*]\s+.+$/gm, '').trim();
      
      sections.push({ type, title: sectionTitle, content: cleanContent, items });
      lastIndex = nextMatch ? nextMatch.index : text.length;
    }
    
    if (lastIndex < text.length) {
      const remaining = text.substring(lastIndex).trim();
      if (remaining) {
        sections.push({ type: 'text', title: '', content: remaining });
      }
    }
    
    return sections.length > 0 ? sections : [{ type: 'text', title: '', content: text }];
  };
  
  const sections = parseAnalysis(analysis);
  
  const getSectionIcon = (type: string) => {
    switch (type) {
      case 'emotional': return <Heart className="w-5 h-5" />;
      case 'learning': return <Brain className="w-5 h-5" />;
      case 'recommendations': return <Lightbulb className="w-5 h-5" />;
      case 'concerns': return <AlertTriangle className="w-5 h-5" />;
      default: return <CheckCircle className="w-5 h-5" />;
    }
  };
  
  const getSectionColor = (type: string) => {
    switch (type) {
      case 'emotional': return 'border-purple-300 bg-purple-50 dark:bg-purple-900/20 dark:border-purple-700';
      case 'learning': return 'border-blue-300 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-700';
      case 'recommendations': return 'border-green-300 bg-green-50 dark:bg-green-900/20 dark:border-green-700';
      case 'concerns': return 'border-orange-300 bg-orange-50 dark:bg-orange-900/20 dark:border-orange-700';
      default: return 'border-gray-300 bg-gray-50 dark:bg-gray-800 dark:border-gray-700';
    }
  };
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-purple-600">
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-semibold text-lg">Grok Analysis Complete</span>
        </div>
        {data.timestamp && (
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Clock className="w-3 h-3" />
            <span>{new Date(data.timestamp).toLocaleString()}</span>
          </div>
        )}
      </div>
      
      <div className="space-y-4">
        {sections.map((section, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`p-5 rounded-lg border-2 ${getSectionColor(section.type)}`}
          >
            {section.title && (
              <div className="flex items-center gap-2 mb-3">
                {getSectionIcon(section.type)}
                <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100">
                  {section.title}
                </h3>
              </div>
            )}
            
            {section.content && (
              <div className="prose prose-sm dark:prose-invert max-w-none mb-3">
                {section.content.split('\n\n').map((para, pIndex) => {
                  // Check for bold text
                  const boldRegex = /\*\*(.+?)\*\*/g;
                  let parts: (string | JSX.Element)[] = [];
                  let lastIndex = 0;
                  let match;
                  
                  while ((match = boldRegex.exec(para)) !== null) {
                    if (match.index > lastIndex) {
                      parts.push(para.substring(lastIndex, match.index));
                    }
                    parts.push(<strong key={match.index} className="font-semibold text-gray-900 dark:text-gray-100">{match[1]}</strong>);
                    lastIndex = match.index + match[0].length;
                  }
                  if (lastIndex < para.length) {
                    parts.push(para.substring(lastIndex));
                  }
                  
                  return (
                    <p key={pIndex} className="text-gray-700 dark:text-gray-300 mb-2 leading-relaxed">
                      {parts.length > 0 ? parts : para}
                    </p>
                  );
                })}
              </div>
            )}
            
            {section.items && section.items.length > 0 && (
              <ul className="space-y-2 mt-3">
                {section.items.map((item, itemIndex) => (
                  <motion.li
                    key={itemIndex}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 + itemIndex * 0.05 }}
                    className="flex items-start gap-2 text-gray-700 dark:text-gray-300"
                  >
                    <span className="text-purple-500 mt-1">•</span>
                    <span>{item}</span>
                  </motion.li>
                ))}
              </ul>
            )}
            
            {/* Parse tables if present */}
            {section.content.includes('|') && (
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full border-collapse border border-gray-300 dark:border-gray-600">
                  <tbody>
                    {section.content.split('\n').filter(line => line.includes('|')).map((row, rowIndex) => {
                      const cells = row.split('|').map(cell => cell.trim()).filter(cell => cell && !cell.match(/^[-:]+$/));
                      if (cells.length === 0) return null;
                      
                      return (
                        <tr key={rowIndex} className={rowIndex === 0 ? 'bg-purple-100 dark:bg-purple-900/30 font-semibold' : ''}>
                          {cells.map((cell, cellIndex) => (
                            <td key={cellIndex} className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function AIIntegrationPanel() {
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [testText, setTestText] = useState('');

  const handleSentimentAnalysis = async () => {
    if (!testText.trim()) return;
    setAnalyzing(true);
    try {
      const result = await sentimentService.analyzeSentiment([testText], 'en');
      setResults({ type: 'sentiment', data: result });
    } catch (error: any) {
      setResults({ type: 'error', message: error.message });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGrokAnalysis = async () => {
    if (!testText.trim()) return;
    setAnalyzing(true);
    try {
      const result = await grokService.analyzeText(testText);
      setResults({ type: 'grok', data: result });
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Network error. Please check your API key and connection.';
      setResults({ 
        type: 'error', 
        message: `Grok API Error: ${errorMessage}. Make sure NEXT_PUBLIC_GROK_API_KEY is set in your environment variables.` 
      });
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-6 h-6 text-purple-500" />
            AI Model Integrations
          </CardTitle>
          <CardDescription>
            Test and monitor AI services: Grok API, Hugging Face, Sentiment Analysis
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-2 border-purple-200">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Grok API</CardTitle>
                  <Badge className="bg-purple-500">Active</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">Exam analysis & learning difficulty detection</p>
              </CardContent>
            </Card>

            <Card className="border-2 border-blue-200">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Hugging Face</CardTitle>
                  <Badge className="bg-blue-500">Active</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">Sentiment analysis & emotion detection</p>
              </CardContent>
            </Card>

            <Card className="border-2 border-green-200">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">TextBlob/VADER</CardTitle>
                  <Badge className="bg-green-500">Active</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">Advanced NLP processing</p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4 pt-4 border-t">
            <h3 className="text-lg font-semibold">Test AI Services</h3>
            <textarea
              value={testText}
              onChange={(e) => setTestText(e.target.value)}
              placeholder="Enter text to analyze (e.g., 'The child seems frustrated with math problems')"
              className="w-full p-3 border rounded-lg min-h-[100px] text-base"
            />
            <div className="flex gap-3">
              <Button
                onClick={handleSentimentAnalysis}
                disabled={analyzing || !testText.trim()}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Analyze Sentiment
                  </>
                )}
              </Button>
              <Button
                onClick={handleGrokAnalysis}
                disabled={analyzing || !testText.trim()}
                className="bg-purple-600 hover:bg-purple-700"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Brain className="w-4 h-4 mr-2" />
                    Grok Analysis
                  </>
                )}
              </Button>
            </div>

            {results && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 rounded-lg border-2"
              >
                {results.type === 'error' ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-red-600">
                      <AlertCircle className="w-5 h-5" />
                      <span className="font-semibold">Error</span>
                    </div>
                    <p className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 p-3 rounded">
                      {results.message}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      💡 Tip: Make sure your API keys are set in your .env.local file
                    </p>
                  </div>
                ) : results.type === 'grok' ? (
                  <GrokAnalysisDisplay data={results.data} />
                ) : results.type === 'sentiment' ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-blue-600">
                      <CheckCircle2 className="w-5 h-5" />
                      <span className="font-semibold">Sentiment Analysis Complete</span>
                    </div>
                    {results.data?.results?.map((result: any, index: number) => {
                      const sentimentColors: { [key: string]: string } = {
                        'POSITIVE': 'bg-green-100 dark:bg-green-900/20 border-green-300 dark:border-green-700 text-green-800 dark:text-green-200',
                        'NEGATIVE': 'bg-red-100 dark:bg-red-900/20 border-red-300 dark:border-red-700 text-red-800 dark:text-red-200',
                        'NEUTRAL': 'bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200'
                      };
                      
                      const sentimentIcons: { [key: string]: string } = {
                        'POSITIVE': '😊',
                        'NEGATIVE': '😔',
                        'NEUTRAL': '😐'
                      };
                      
                      const color = sentimentColors[result.sentiment] || sentimentColors['NEUTRAL'];
                      const icon = sentimentIcons[result.sentiment] || sentimentIcons['NEUTRAL'];
                      
                      return (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className={`p-4 rounded-lg border-2 ${color}`}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <span className="text-2xl">{icon}</span>
                              <span className="font-bold text-lg capitalize">{result.sentiment}</span>
                            </div>
                            <Badge className="text-sm px-3 py-1">
                              {(result.score * 100).toFixed(1)}% confidence
                            </Badge>
                          </div>
                          
                          <div className="mb-3">
                            <div className="flex items-center justify-between text-sm mb-1">
                              <span>Confidence Level</span>
                              <span>{(result.score * 100).toFixed(1)}%</span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${result.score * 100}%` }}
                                transition={{ duration: 0.5 }}
                                className={`h-full ${
                                  result.sentiment === 'POSITIVE' ? 'bg-green-500' :
                                  result.sentiment === 'NEGATIVE' ? 'bg-red-500' :
                                  'bg-gray-500'
                                }`}
                              />
                            </div>
                          </div>
                          
                          {result.emotion && (
                            <div className="mt-3 pt-3 border-t border-current/20">
                              <p className="text-sm font-semibold mb-2">Detected Emotion: <span className="capitalize">{result.emotion}</span></p>
                              {result.emotions && (
                                <div className="grid grid-cols-2 gap-2 mt-2">
                                  {result.emotions.slice(0, 4).map((emotion: any, idx: number) => (
                                    <div key={idx} className="flex items-center justify-between text-xs">
                                      <span className="capitalize">{emotion.label}</span>
                                      <span className="font-semibold">{(emotion.score * 100).toFixed(0)}%</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                          
                          <div className="mt-3 pt-3 border-t border-current/20">
                            <p className="text-xs opacity-75 italic">"{result.text.substring(0, 100)}{result.text.length > 100 ? '...' : ''}"</p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle2 className="w-5 h-5" />
                      <span className="font-semibold">Analysis Complete</span>
                    </div>
                    <pre className="bg-gray-100 dark:bg-gray-800 p-3 rounded text-sm overflow-auto max-h-96">
                      {JSON.stringify(results.data, null, 2)}
                    </pre>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

