import axios from 'axios';

const GROK_API_URL = 'https://api.x.ai/v1/chat/completions';
const GROK_API_KEY = process.env.GROK_API_KEY || '';

export const grokService = {
  async analyzeExamResults(exam: any, answers: any[], percentage: number) {
    try {
      const prompt = `Analyze the following exam results for a child with special educational needs:

Exam: ${exam.title}
Score: ${percentage}%
Total Questions: ${exam.questions.length}

Answers:
${answers.map((a, i) => `${i + 1}. ${a.answer} (${a.isCorrect ? 'Correct' : 'Incorrect'})`).join('\n')}

Please provide:
1. Potential learning difficulties detected (if any)
2. Specific recommendations for improvement
3. Areas of strength

Respond in JSON format with "difficulties" and "recommendations" arrays.`;

      const response = await axios.post(
        GROK_API_URL,
        {
          model: 'grok-beta',
          messages: [
            {
              role: 'system',
              content: 'You are an expert educational psychologist specializing in special needs education. Provide clear, actionable insights.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 1000
        },
        {
          headers: {
            'Authorization': `Bearer ${GROK_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const content = response.data.choices[0]?.message?.content || '';
      
      // Try to parse JSON from response
      let analysis;
      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          analysis = JSON.parse(jsonMatch[0]);
        } else {
          // Fallback parsing
          analysis = {
            difficulties: content.includes('difficulty') ? ['Learning difficulties detected'] : [],
            recommendations: content.split('\n').filter((line: string) => line.includes('recommend') || line.includes('suggest')).slice(0, 5)
          };
        }
      } catch {
        analysis = {
          difficulties: [],
          recommendations: ['Continue practicing', 'Review incorrect answers']
        };
      }

      return {
        difficulties: analysis.difficulties || [],
        recommendations: analysis.recommendations || []
      };
    } catch (error: any) {
      console.error('Grok API error:', error.message);
      return {
        difficulties: [],
        recommendations: ['Unable to analyze at this time. Please review results manually.']
      };
    }
  }
};

