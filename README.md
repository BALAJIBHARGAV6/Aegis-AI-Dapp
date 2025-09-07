# 🏛️ Aegis AI - The Ultimate DeFi Portfolio Super App

<div align="center">
  <img src="https://img.shields.io/badge/Blockchain-Aptos-blue?style=for-the-badge&logo=aptos" alt="Aptos"/>
  <img src="https://img.shields.io/badge/AI-OpenAI_GPT-green?style=for-the-badge&logo=openai" alt="OpenAI"/>
  <img src="https://img.shields.io/badge/Frontend-React_TypeScript-blue?style=for-the-badge&logo=react" alt="React"/>
  <img src="https://img.shields.io/badge/Backend-Node.js-green?style=for-the-badge&logo=nodedotjs" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Smart_Contracts-Move-orange?style=for-the-badge&logo=move" alt="Move"/>
  <img src="https://img.shields.io/badge/Status-Live-success?style=for-the-badge" alt="Status"/>
</div>

---

## 🚀 **Vision Statement**

**Aegis AI** is a revolutionary gamified AI portfolio management super app built on Aptos, inspired by the innovative Intellifi project from ETHGlobal. We've adapted and expanded the concept to create the ultimate DeFi portfolio management experience with social trading, voice control, TradFi integration, and advanced AI-powered strategies.

> *"Where Intelligence Meets Investment - Your Personal AI Portfolio Guardian"*

---

## 🎯 **What Makes Aegis AI Special**

### 🧠 **AI-First Approach**
- **GPT-4 Integration**: Advanced strategy parsing and decision making
- **24/7 Market Intelligence**: Continuous sentiment analysis and market monitoring
- **Predictive Analytics**: Machine learning models for portfolio optimization
- **Voice Commands**: Natural language portfolio management

### 🎮 **Gamification Elements**
- **Portfolio Battles**: Compete with other traders in real-time
- **Achievement System**: Unlock badges and rewards for trading milestones
- **Social Trading**: Follow top performers and copy strategies
- **Leaderboards**: Global rankings and community competitions

### 🔗 **Comprehensive Integration**
- **TradFi Bridge**: Connect traditional bank accounts via Plaid
- **Multi-Chain Support**: Built for Aptos with expansion possibilities
- **Social Features**: Discord, Twitter, and Telegram integration
- **Mobile-First PWA**: Native app experience on all devices

---

## 🏗️ **Project Structure**

```
Aegis-Ai/
├── frontend/                 # React + TypeScript Frontend
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── ui/          # Reusable UI components
│   │   │   └── AegisAIPortfolio.tsx  # Main dashboard
│   │   ├── services/        # API and AI services
│   │   │   └── groqAI.ts    # Groq AI integration
│   │   └── lib/             # Utilities and helpers
│   ├── package.json         # Frontend dependencies
│   └── vite.config.ts       # Vite configuration
│
├── backend/                  # Node.js Backend
│   ├── src/                 # Backend source code
│   │   ├── services/        # Data services
│   │   ├── routes/          # API routes
│   │   └── index.js         # Main server file
│   ├── package.json         # Backend dependencies
│   └── .env                 # Environment variables
│
├── README.md                # This file
└── .gitignore              # Git ignore rules
```

### 🧠 **Frontend (React Dashboard)**
**Location**: `frontend/`

Enhanced React/TypeScript interface with AI voice integration:

- **Voice AI Assistant**: Groq LLaMA 3.1 70B integration with natural language processing
- **Real Portfolio**: Live Aptos wallet balance tracking and analytics
- **Market Intelligence**: Real-time APT price from 5+ sources with fallback data
- **Advanced Analytics**: AI-powered insights, market sentiment, and performance tracking

**Key Features:**
- ✅ Voice command recognition with Web Speech API
- ✅ Real-time portfolio balance from Aptos blockchain
- ✅ Comprehensive analytics with AI insights
- ✅ Responsive design with smooth animations
- ✅ No persistent loading states - graceful fallback data

### ⚙️ **Backend (API Services)**
**Location**: `backend/`

Node.js backend providing real-time data and AI processing:

- **Market Data Aggregation**: Live pricing from multiple exchanges
- **Blockchain Integration**: Aptos network integration for real portfolio data
- **AI Processing**: Groq SDK integration for intelligent responses
- **Real-time Updates**: WebSocket support for live data streaming

**Key Features:**
- ✅ Multi-source market data aggregation
- ✅ Real Aptos blockchain integration
- ✅ AI-powered market analysis
- ✅ RESTful API with WebSocket support

---

## 🚀 **Quick Start**

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Petra Wallet browser extension
- Groq API key (optional, has fallback)

### 1. **Clone and Setup**

```bash
git clone https://github.com/your-username/aegis-ai.git
cd Aegis-Ai
```

### 2. **Backend Setup** (Node.js + Smart Contracts)

```bash
cd backend
cp .env.example .env
# Edit .env with your API keys
npm install
npm start
```

The backend will start on `http://localhost:5000`

### 3. **Frontend Setup** (React + AI Integration)

```bash
cd ../frontend
cp .env.example .env
# Edit .env with your API keys
npm install  
npm run dev
```

The frontend will start on `http://localhost:3004`

### 4. **Smart Contracts Deployment** (Optional)

```bash
cd backend/smart-contracts
aptos init --network testnet
aptos move publish --profile default
```

### 5. **Environment Configuration**

**Frontend `.env`:**
```env
VITE_GROQ_API_KEY=your_groq_api_key_here
VITE_BACKEND_URL=http://localhost:5000
VITE_APTOS_NETWORK=testnet
```

**Backend `.env`:**
```env
PORT=5000
GROQ_API_KEY=your_groq_api_key_here
COINMARKETCAP_API_KEY=your_coinmarketcap_api_key_here
APTOS_NETWORK=testnet
```

### 1. Backend Setup

```bash
cd backend
npm install
PORT=5000 npm run dev
```

The backend will start on `http://localhost:5000`

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will start on `http://localhost:3004` (or next available port)

### 3. Environment Configuration

Create `.env` in the frontend directory:

```env
VITE_GROQ_API_KEY=your_groq_api_key_here
VITE_BACKEND_URL=http://localhost:5000
VITE_APTOS_NETWORK=testnet
```

**Backend Agent** (`.env` in `backend/`):
```env
# AI Configuration
GROQ_API_KEY=your_groq_api_key_here
COINMARKETCAP_API_KEY=your_coinmarketcap_api_key_here

# Network Configuration
APTOS_NETWORK=testnet
PORT=5000
```

## 🎮 **How to Use**

### 🔗 **Connect Wallet**
1. Click "Connect Petra" in the top right
2. Approve the connection in your Petra wallet
3. Your real portfolio balance will be displayed

### 🎤 **Voice Commands**
1. Click the "Voice AI" button (microphone icon)
2. Speak naturally: 
   - "Show my portfolio"
   - "What's the APT price?"
   - "Buy APT" 
   - "Show analytics"
   - "Analyze my portfolio"
3. AI will respond with intelligent insights and actions

### 📊 **Explore Features**
- **Portfolio Tab**: View your assets and allocation
- **AI Assistant Tab**: Chat with the AI and see voice commands
- **Analytics Tab**: Deep market analysis and insights

## 🤖 **AI Capabilities**

### Voice Commands Supported:
| Command | Action | Description |
|---------|--------|-------------|
| "Show portfolio" | Navigate to portfolio | Displays your assets and balance |
| "What's APT price?" | Show market data | Current APT price from multiple sources |
| "Buy APT" | Simulate buy order | Trading recommendation and guidance |
| "Sell APT" | Simulate sell order | Selling strategy and market timing |
| "Show analytics" | Open analytics tab | Advanced market insights |
| "Analyze my portfolio" | AI portfolio review | Personalized investment advice |
| "Help" | Show commands | List of available voice commands |

### AI Features:
- **Context Awareness**: Knows your portfolio size, market conditions, and user level
- **Personalized Advice**: Recommendations based on your holdings and experience
- **Market Intelligence**: Real-time market analysis and sentiment
- **Risk Assessment**: Portfolio risk analysis and diversification suggestions

## 🛠️ **Technical Stack**

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Recharts** for data visualization
- **Aptos SDK** for blockchain integration
- **Groq SDK** for AI processing

### Backend
- **Node.js** with Express
- **Real-time Data** from multiple market APIs
- **Aptos Blockchain** integration
- **WebSocket** for live updates
- **Market Data Aggregation** from 5+ sources

### AI & Voice
- **Groq AI** with LLaMA 3.1 70B model
- **Web Speech API** for voice recognition
- **Speech Synthesis** for AI responses
- **Natural Language Processing** for command understanding

## 🐛 **Troubleshooting**

### Common Issues

**Voice not working?**
- Enable microphone permissions in browser
- Check if HTTPS is enabled (required for speech API)
- Ensure supported browser (Chrome, Edge, Safari)

**Portfolio showing $0.00?**
- Connect Petra wallet properly
- Ensure wallet has APT balance
- Check if on Aptos testnet
- Try refreshing the page

**Backend connection issues?**
- Verify backend is running on port 5000
- Check VITE_BACKEND_URL in .env
- Ensure no firewall blocking

**AI not responding?**
- Check VITE_GROQ_API_KEY in .env
- Fallback responses work without API key
- Check browser console for errors

---

## 📱 **Features Overview**

### 🎯 **Core Features**

| Feature | Status | Description |
|---------|--------|-------------|
| 🏦 **Portfolio Management** | ✅ Live | Real Aptos wallet integration with live balance tracking |
| � **Voice AI Assistant** | ✅ Live | Groq LLaMA 3.1 70B with natural language commands |
| � **Market Analytics** | ✅ Live | Real-time APT price from 5+ sources with AI insights |
| 🎮 **Interactive Dashboard** | ✅ Live | Responsive design with smooth animations |
| 🔗 **Blockchain Integration** | ✅ Live | Direct Aptos blockchain data fetching |
| 🤖 **AI Insights** | ✅ Live | Personalized portfolio advice and market analysis |
| 📱 **Mobile Responsive** | ✅ Live | Optimized for all device sizes |
| 🔔 **Real-time Updates** | ✅ Live | Live portfolio and market data updates |

### 🎮 **Gamification Features**

- **🏆 Achievement System**: Unlock badges for trading milestones
- **⚔️ Portfolio Battles**: Real-time competitive trading
- **📊 Leaderboards**: Global and friend rankings
- **🎖️ Reputation System**: Build your trading reputation
- **💰 Rewards Program**: Earn tokens for platform engagement
- **🎯 Challenges**: Daily and weekly trading challenges

### 🤖 **AI Features**

- **📊 Market Sentiment**: Real-time social media sentiment analysis
- **🐋 Whale Tracking**: Monitor large wallet movements
- **📈 Trend Analysis**: Advanced technical analysis
- **💡 Strategy Suggestions**: AI-powered investment recommendations
- **⚡ Arbitrage Detection**: Cross-exchange opportunity identification
- **📋 Risk Assessment**: Automated portfolio risk analysis

---

## 🛠️ **Technology Stack**

### **Blockchain Layer**
- **Aptos**: High-performance L1 blockchain
- **Move**: Safe and flexible smart contract language
- **Petra Wallet**: Aptos ecosystem wallet integration

### **Backend Infrastructure**
- **Node.js**: JavaScript runtime
- **Express.js**: Web application framework
- **Groq SDK**: Lightning-fast AI inference with LLaMA 3.1 70B
- **Market APIs**: CoinGecko, CoinMarketCap integration
- **WebSocket**: Real-time data streaming

### **Frontend Technology**
- **React 18**: Modern UI framework
- **TypeScript**: Type-safe JavaScript
- **Vite**: Next-generation build tool
- **Tailwind CSS**: Utility-first CSS framework
- **Framer Motion**: Animation library
- **Recharts**: Data visualization library
- **Lucide React**: Modern icon system

### **AI & Analytics**
- **Groq AI**: LLaMA 3.1 70B model for intelligent responses
- **Web Speech API**: Voice recognition and synthesis
- **Natural Language Processing**: Command understanding
- **Market Intelligence**: Real-time analysis and insights

### **Integrations**
- **Plaid**: Banking and financial data
- **CoinMarketCap**: Cryptocurrency data
- **Twitter API**: Social sentiment analysis
- **Discord/Telegram**: Community integration

---

## 📊 **Architecture Diagram**

```mermaid
graph TB
    A[👤 User] --> B[🎮 Frontend React App]
    B --> C[🧠 AI Agent Backend]
    B --> D[🏛️ Move Smart Contracts]
    
    C --> E[📊 Market Intelligence]
    C --> F[🤖 Strategy Engine]
    C --> G[🏦 TradFi Integration]
    
    D --> H[💰 Portfolio Manager]
    D --> I[⚡ Smart Splitter]
    
    E --> J[🐋 Whale Tracking]
    E --> K[📈 Sentiment Analysis]
    
    F --> L[🧠 OpenAI GPT-4]
    
    G --> M[🏛️ Plaid API]
    G --> N[💱 Exchange APIs]
    
    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style C fill:#e8f5e8
    style D fill:#fff3e0
```

---

## 🔒 **Security Features**

### **Smart Contract Security**
- ✅ Multi-signature wallet support
- ✅ Emergency withdrawal mechanisms
- ✅ Access control and permissions
- ✅ Reentrancy protection
- ✅ Integer overflow protection

### **Application Security**
- ✅ JWT authentication
- ✅ API rate limiting
- ✅ Input validation and sanitization
- ✅ CORS protection
- ✅ Helmet.js security headers
- ✅ Environment variable protection

### **Data Security**
- ✅ Private key encryption
- ✅ Sensitive data hashing
- ✅ Secure API key storage
- ✅ HTTPS enforcement
- ✅ User data privacy compliance

---

## 🎯 **Roadmap**

### **Phase 1: Foundation** ✅ Complete
- [x] Core architecture implementation
- [x] Basic portfolio management
- [x] Aptos integration
- [x] AI agent development

### **Phase 2: Enhancement** 🔄 In Progress
- [ ] Advanced gamification features
- [ ] Social trading expansion
- [ ] Mobile app deployment
- [ ] Additional AI strategies

### **Phase 3: Scale** 📋 Planned
- [ ] Multi-chain support
- [ ] Advanced analytics dashboard
- [ ] Institutional features
- [ ] API marketplace

### **Phase 4: Enterprise** 🎯 Future
- [ ] White-label solutions
- [ ] Enterprise integrations
- [ ] Advanced compliance tools
- [ ] Global expansion

---

## 🤝 **Contributing**

We welcome contributions from the community! Here's how you can help:

### **Ways to Contribute**
- 🐛 **Bug Reports**: Found an issue? Report it!
- 💡 **Feature Requests**: Have an idea? Share it!
- 🔧 **Code Contributions**: Submit pull requests
- 📚 **Documentation**: Help improve our docs
- 🧪 **Testing**: Help us test new features

### **Development Setup**
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

---

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 **Acknowledgments**

- **Intellifi Team**: Original inspiration from ETHGlobal
- **Aptos Foundation**: Blockchain infrastructure
- **OpenAI**: AI capabilities
- **React Team**: Frontend framework
- **Move Community**: Smart contract language

---

## 📞 **Contact & Support**

### **Community Links**
- 💬 **Discord**: [Join our community](https://discord.gg/aegis-ai)
- 🐦 **Twitter**: [@AegisAI_DeFi](https://twitter.com/AegisAI_DeFi)
- 📧 **Email**: support@aegis-ai.com
- 🌐 **Website**: [aegis-ai.com](https://aegis-ai.com)

### **Development Support**
- 📖 **Documentation**: [docs.aegis-ai.com](https://docs.aegis-ai.com)
- 🐛 **Issue Tracker**: [GitHub Issues](https://github.com/aegis-ai/aegis-ai/issues)
- 💡 **Feature Requests**: [GitHub Discussions](https://github.com/aegis-ai/aegis-ai/discussions)

---

## ⭐ **Star History**

[![Star History Chart](https://api.star-history.com/svg?repos=aegis-ai/aegis-ai&type=Date)](https://star-history.com/#aegis-ai/aegis-ai&Date)

---

<div align="center">
  <h3>🏛️ Built with ❤️ on Aptos 🏛️</h3>
  <p><em>The future of DeFi portfolio management is here!</em></p>
</div>
