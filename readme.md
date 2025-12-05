# Special Needs Learning Platform

A comprehensive bilingual (Arabic/English) educational web platform designed for children with special needs (ages 4-18) in Tunisia. This platform addresses the critical need for inclusive education tools, providing AI-powered assessment, personalized learning spaces, and comprehensive dashboards for children, parents, and teachers.

## 🌟 Project Overview

This platform is built to ensure real inclusion of children with special needs in the Tunisian education system, addressing the lack of adapted tools, low awareness, and persistent stigmatization. The solution aligns with **SDG 4 (Quality Education)** and **SDG 10 (Reduced Inequalities)**.

## ✨ Key Features

### 🤖 AI-Powered Features

#### 1. **AI Psychologist Assistant**
- **Location**: `frontend/components/ai/PsychologistAssistant.tsx`
- **Powered by**: Grok AI (xAI)
- **Features**:
  - Conversational AI assistant for parents and teachers
  - Provides professional guidance and support for children's emotional, behavioral, and learning needs
  - Empathetic, evidence-based advice and recommendations
  - Practical strategies and interventions
  - Available 24/7 for immediate support
  - Private and secure conversations

#### 2. **AI Insights & Analytics**
- **Exam Analysis**: AI-powered exam result analysis using Grok API
  - Learning difficulty detection
  - Emotional state detection during exams
  - Comprehensive reports with actionable recommendations
  - Identifies areas of strength and improvement
- **Sentiment Analysis**: 
  - Real-time emotion detection using Hugging Face models
  - Text sentiment analysis (TextBlob, VADER)
  - Emotion tracking throughout learning activities
- **Progress Insights**:
  - AI-generated insights for parents and teachers
  - Predictive analytics for learning outcomes
  - Personalized recommendations based on performance patterns

### 👥 User Dashboards

#### **Child Dashboard**
- Condition-specific learning spaces:
  - **TSA (Autism Spectrum)**: Emotion recognition and social understanding games
  - **Dyslexia**: Reading, syllable matching, and phoneme practice games
  - **Dyscalculia**: Number recognition and quantity matching games
  - **Hearing Impairment**: Visual matching and story sequencing games
  - **Motor Impairment**: Large-button, motor-friendly games
- Real-time progress tracking (Reading, Math, Visual Recognition)
- Achievement system with badges and rewards
- Personalized avatar support
- Child-friendly, intuitive interface

#### **Parent Dashboard**
- Comprehensive child progress analytics
- Time usage tracking and activity monitoring
- Exam results with AI-generated insights
- Custom exercise creator for personalized learning
- Alert system for detected learning difficulties
- Access to AI Psychologist Assistant
- Performance trends and recommendations
- Multi-child management support

#### **Teacher Dashboard**
- Class management and student roster
- Learning path creation and customization
- Exam creation and administration tools
- Student performance analytics across all conditions
- AI-powered difficulty detection reports
- Progress comparison and benchmarking
- Resource library and teaching materials
- Communication tools with parents

### 🎮 Educational Games

10+ specialized games tailored for each condition:

- **TSA Games**: Emotion Recognition, Social Understanding
- **Dyslexia Games**: Syllable Match, Phoneme Practice
- **Dyscalculia Games**: Number Recognition, Quantity Match
- **Hearing Impairment Games**: Visual Match, Story Sequencing
- **Motor Impairment Games**: Color Match, Simple Tap

All games feature:
- Condition-appropriate design
- Accessibility-first approach
- Progress tracking
- Adaptive difficulty levels

### ♿ Accessibility Features

- **OpenDyslexic Font**: Dyslexia-friendly typography option
- **Text-to-Speech**: Eleven Labs integration (Arabic + English)
- **Keyboard/Switch Navigation**: Full keyboard accessibility
- **High Contrast Mode**: Enhanced visibility options
- **Adjustable Learning Pace**: Slow/Normal/Fast modes
- **Sensory-Friendly Color Schemes**: Reduced visual overload
- **Full RTL Support**: Complete Arabic language support
- **Screen Reader Compatible**: WCAG 2.1 AA compliant

### 🌍 Bilingual Support

- Complete Arabic and English translations
- i18next integration with automatic language detection
- Automatic RTL/LTR switching
- Language persistence across sessions
- Cultural adaptation for Tunisian context

### 📊 AI-Powered Exam System

- Intuitive exam creation interface for teachers
- Child-friendly exam taking interface
- Multi-stage AI analysis pipeline:
  1. Grok API for learning difficulty detection
  2. Sentiment analysis (Hugging Face)
  3. Emotion detection during exam
  4. Comprehensive reports with recommendations
- Real-time feedback and insights

## 🏗️ Technical Architecture

### Frontend (`frontend/` branch)
- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn/ui
- **Animations**: Framer Motion
- **State Management**: Zustand
- **Internationalization**: i18next
- **API Client**: Axios
- **3D Graphics**: Three.js, React Three Fiber

### Backend (`backend/` branch)
- **Framework**: Express.js with TypeScript
- **Database**: MongoDB with Prisma ORM
- **Authentication**: JWT-based authentication
- **Real-time**: Socket.io for live updates
- **API Structure**: RESTful API design
- **Security**: bcryptjs for password hashing

### AI Service (`ai-service/` branch)
- **Framework**: FastAPI (Python)
- **Sentiment Analysis**: 
  - Hugging Face Inference API
  - TextBlob
  - VADER Sentiment
- **NLP Processing**: spaCy
- **Emotion Detection**: Hugging Face transformer models
- **API**: RESTful endpoints for AI services

## 🔌 API Integrations

1. **Grok API (xAI)**: 
   - Exam analysis and learning difficulty detection
   - AI Psychologist Assistant conversations
   - Educational insights generation

2. **Eleven Labs API**: 
   - Text-to-speech (Arabic + English)
   - Natural voice synthesis

3. **Hugging Face Inference API**: 
   - Sentiment analysis
   - Emotion detection
   - NLP model inference

4. **Python FastAPI Microservice**: 
   - Advanced NLP processing
   - Batch sentiment analysis
   - Custom emotion detection

## 📁 Project Structure

```
special-needs-learning/
├── frontend/          # Next.js application (frontend branch)
│   ├── app/          # App router pages
│   ├── components/   # React components
│   ├── lib/          # Utilities and API clients
│   └── public/       # Static assets
├── backend/           # Node.js Express API (backend branch)
│   ├── src/          # TypeScript source code
│   ├── prisma/       # Database schema
│   └── scripts/      # Utility scripts
├── ai-service/        # Python FastAPI service (ai-service branch)
│   ├── sentiment/    # Sentiment analysis modules
│   └── nlp/          # NLP processing modules
└── docs/              # Project documentation
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Python 3.9+
- MongoDB (local or Atlas)
- API Keys:
  - Grok API (xAI)
  - Eleven Labs API
  - Hugging Face API

### Installation

#### Frontend Setup

```bash
# Switch to frontend branch
git checkout frontend

cd frontend
npm install

# Create .env.local file
cp .env.example .env.local
# Add your API keys to .env.local

npm run dev
# Frontend runs on http://localhost:3000
```

#### Backend Setup

```bash
# Switch to backend branch
git checkout backend

cd backend
npm install

# Create .env file
cp .env.example .env
# Add MongoDB URI and API keys

# Run database migrations
npx prisma generate
npx prisma migrate dev

npm run dev
# Backend runs on http://localhost:5000
```

#### AI Service Setup

```bash
# Switch to ai-service branch
git checkout ai-service

cd ai-service
pip install -r requirements.txt

# Create .env file
# Add Hugging Face API key

python main.py
# AI Service runs on http://localhost:8000
```

## 🔐 Environment Variables

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_GROK_API_KEY=your_grok_api_key
NEXT_PUBLIC_HF_API_KEY=your_huggingface_api_key
NEXT_PUBLIC_ELEVENLABS_API_KEY=your_elevenlabs_api_key
```

### Backend (.env)
```env
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
GROK_API_KEY=your_grok_api_key
```

### AI Service (.env)
```env
HF_API_KEY=your_huggingface_api_key
```

## 📱 Deployment

### Frontend
- **Platform**: Vercel (recommended)
- **Build Command**: `npm run build`
- **Output Directory**: `.next`

### Backend
- **Platform**: Railway or Render
- **Build Command**: `npm run build`
- **Start Command**: `npm start`

### AI Service
- **Platform**: Railway, Render, or Heroku
- **Runtime**: Python 3.9+
- **Start Command**: `uvicorn main:app --host 0.0.0.0 --port 8000`

### Database
- **Platform**: MongoDB Atlas (recommended)
- **Setup**: Create cluster and configure connection string

## 🎯 SDG Alignment

### SDG 4: Quality Education
- ✅ Inclusive learning modules for all conditions
- ✅ Progress tracking and metrics
- ✅ Personalized education paths
- ✅ Teacher training resources
- ✅ Accessible educational content

### SDG 10: Reduced Inequalities
- ✅ Accessibility-first design
- ✅ Support for multiple disabilities
- ✅ Bilingual content (Arabic/English)
- ✅ Free/low-cost access model
- ✅ Cultural adaptation for Tunisia

## 👨‍💻 Development

### Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Structure

- **Frontend**: Component-based architecture with TypeScript
- **Backend**: RESTful API with Express and Prisma
- **AI Service**: Microservice architecture with FastAPI

## 📄 License

MIT License - see LICENSE file for details

## 👤 Author

**Jizel Ziadi**
- Email: jizel.ziadi@esprit.tn
- GitHub: [@Jizel14](https://github.com/Jizel14)

## 🙏 Acknowledgments

- Special thanks to the Tunisian special needs education community
- AI models powered by xAI (Grok), Hugging Face, and Eleven Labs
- Built with modern web technologies for maximum accessibility

## 📞 Contact

For questions, support, or collaboration opportunities, please contact:
- **Email**: jizel.ziadi@esprit.tn
- **GitHub**: [Jizel14](https://github.com/Jizel14)

---

**Making education accessible for every child, one innovation at a time.** 🌟
