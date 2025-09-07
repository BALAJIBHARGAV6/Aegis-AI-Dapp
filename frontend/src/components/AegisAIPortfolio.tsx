import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useWallet } from '@aptos-labs/wallet-adapter-react';
import { Aptos, AptosConfig, Network } from '@aptos-labs/ts-sdk';
import {
  TrendingUp, Users, Trophy, Brain, Mic, MicOff, Volume2, Shield, Zap,
  BarChart3, Coins, Target, Globe, Activity, DollarSign, Wallet, AlertCircle
} from 'lucide-react';
import { GroqAIService } from '../services/groqAI';

// Voice Recognition Hook with Groq AI Integration
const useVoiceControl = (onCommand: (command: string) => void) => {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const speechRecognition = new SpeechRecognition();
      speechRecognition.continuous = false;
      speechRecognition.interimResults = false;
      speechRecognition.lang = 'en-US';
      speechRecognition.maxAlternatives = 1;
      
      speechRecognition.onstart = () => {
        console.log('🎤 Voice recognition started');
        setIsListening(true);
      };
      
      speechRecognition.onresult = (event: any) => {
        console.log('🎤 Voice recognition result:', event);
        const transcript = event.results[0][0].transcript;
        console.log('🎤 Transcript:', transcript);
        onCommand(transcript.toLowerCase().trim());
      };

      speechRecognition.onend = () => {
        console.log('🎤 Voice recognition ended');
        setIsListening(false);
      };

      speechRecognition.onerror = (event: any) => {
        console.error('🎤 Voice recognition error:', event.error);
        setIsListening(false);
      };

      setRecognition(speechRecognition);
    }
  }, [onCommand]);

  const startListening = () => {
    if (recognition && !isListening) {
      recognition.start();
    }
  };

  const stopListening = () => {
    if (recognition && isListening) {
      recognition.stop();
    }
  };

  return { isListening, startListening, stopListening };
};

// Main Component
const AegisAIPortfolio: React.FC = () => {
  const { account, connected, wallet } = useWallet();
  const [activeTab, setActiveTab] = useState('portfolio');
  const [portfolioData, setPortfolioData] = useState<any>({
    balance: 0,
    positions: [],
    totalValue: 0
  });
  const [marketData, setMarketData] = useState<any>({});
  const [aiResponse, setAiResponse] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [userLevel] = useState(3); // Mock user level

  const aiService = GroqAIService.getInstance();

  // Voice command handler
  const handleVoiceCommand = useCallback(async (command: string) => {
    console.log('🎤 Processing voice command:', command);
    setIsLoading(true);
    
    try {
      const response = await aiService.processVoiceCommand(
        command,
        portfolioData,
        marketData,
        userLevel
      );

      setAiResponse(response.message);

      // Handle actions
      if (response.action === 'SHOW_PORTFOLIO') {
        setActiveTab('portfolio');
      } else if (response.action === 'SHOW_ANALYTICS') {
        setActiveTab('analytics');
      } else if (response.action === 'SHOW_MARKET') {
        setActiveTab('portfolio'); // Show market data in portfolio tab
      }

      // Text-to-speech response
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(response.message);
        utterance.rate = 0.8;
        utterance.pitch = 1;
        window.speechSynthesis.speak(utterance);
      }

    } catch (error) {
      console.error('Voice command error:', error);
      setAiResponse('Sorry, I encountered an error processing your command.');
    } finally {
      setIsLoading(false);
    }
  }, [portfolioData, marketData, userLevel, aiService]);

  const { isListening, startListening, stopListening } = useVoiceControl(handleVoiceCommand);

  // Fetch portfolio data
  const fetchPortfolioData = useCallback(async () => {
    if (!account?.address) {
      console.log('⚠️ No account address available');
      return;
    }

    try {
      console.log('🔄 Fetching portfolio data for:', account.address);
      
      const config = new AptosConfig({ network: Network.TESTNET });
      const aptos = new Aptos(config);
      
      let balance = 0;
      
      try {
        // Method 1: Try to get balance directly
        const resources = await aptos.getAccountResources({ accountAddress: account.address });
        console.log('📊 Account resources:', resources.length);
        
        // Look for APT coin resource
        const coinResource = resources.find((r: any) => 
          r.type === '0x1::coin::CoinStore<0x1::aptos_coin::AptosCoin>'
        );
        
        if (coinResource) {
          const coinValue = (coinResource.data as any)?.coin?.value;
          if (coinValue) {
            balance = parseInt(coinValue) / 100000000; // Convert from octas
            console.log('💰 Found APT balance:', balance);
          }
        }
        
        // Method 2: Fallback to account info
        if (balance === 0) {
          const accountInfo = await aptos.getAccountInfo({ accountAddress: account.address });
          console.log('👤 Account info:', accountInfo);
        }
        
      } catch (resourceError) {
        console.warn('⚠️ Resource fetch failed:', resourceError);
        // Set a default balance if we can't fetch
        balance = 0;
      }

      // Fetch current APT price
      const aptPrice = marketData?.aggregated?.weightedPrice || 4.2489;
      const totalValue = balance * aptPrice;

      setPortfolioData({
        balance: totalValue,
        aptBalance: balance,
        positions: balance > 0 ? [{ symbol: 'APT', amount: balance, value: totalValue }] : [],
        totalValue
      });

      console.log('✅ Portfolio updated:', { balance, totalValue, aptPrice });

    } catch (error) {
      console.error('❌ Portfolio fetch error:', error);
      // Set default data on error
      setPortfolioData({
        balance: 0,
        aptBalance: 0,
        positions: [],
        totalValue: 0
      });
    }
  }, [account?.address, marketData]);

  // Fetch market data
  const fetchMarketData = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:3003/realtime/market');
      if (response.ok) {
        const data = await response.json();
        setMarketData(data);
        console.log('📊 Market data updated:', data.aggregated);
      }
    } catch (error) {
      console.error('Market data error:', error);
      // Default market data
      setMarketData({
        aggregated: {
          weightedPrice: 4.2489,
          sourcesActive: 3,
          change24h: 2.15,
          volume24h: 125000000,
          lastUpdate: new Date().toISOString()
        }
      });
    }
  }, []);

  // Initialize data
  useEffect(() => {
    fetchMarketData();
    const marketInterval = setInterval(fetchMarketData, 30000); // 30 seconds
    return () => clearInterval(marketInterval);
  }, [fetchMarketData]);

  useEffect(() => {
    if (connected && account) {
      fetchPortfolioData();
    }
  }, [connected, account, fetchPortfolioData]);

  // Mock chart data
  const chartData = [
    { date: '1D', value: portfolioData.balance * 0.95 },
    { date: '7D', value: portfolioData.balance * 0.88 },
    { date: '30D', value: portfolioData.balance * 1.12 },
    { date: 'Now', value: portfolioData.balance }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-3">
            <Shield className="w-8 h-8 text-blue-400" />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Aegis AI Portfolio
            </h1>
            <Badge variant="outline" className="border-green-400 text-green-400">Level {userLevel}</Badge>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Voice Control Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={isListening ? stopListening : startListening}
              className={`p-3 rounded-full transition-colors ${
                isListening 
                  ? 'bg-red-500 hover:bg-red-600' 
                  : 'bg-blue-500 hover:bg-blue-600'
              }`}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </motion.button>
            
            {/* Wallet Connection */}
            {connected ? (
              <div className="flex items-center space-x-2 bg-green-500/20 px-4 py-2 rounded-full">
                <Wallet className="w-4 h-4 text-green-400" />
                <span className="text-sm text-green-400">
                  {account?.address?.slice(0, 6)}...{account?.address?.slice(-4)}
                </span>
              </div>
            ) : (
              <Button className="bg-blue-600 hover:bg-blue-700">
                Connect Petra
              </Button>
            )}
          </div>
        </div>

        {/* AI Response Display */}
        {aiResponse && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Brain className="w-5 h-5 text-blue-400 mt-1" />
                <div>
                  <p className="text-sm font-medium text-blue-400 mb-1">Aegis AI Response:</p>
                  <p className="text-white">{aiResponse}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Main Content Tabs */}
        <div className="space-y-6">
          <div className="border-b border-slate-700">
            <nav className="flex space-x-8">
              {[
                { id: 'portfolio', label: 'Portfolio', icon: DollarSign },
                { id: 'ai', label: 'AI Assistant', icon: Brain },
                { id: 'analytics', label: 'Analytics', icon: BarChart3 }
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center space-x-2 py-3 px-1 border-b-2 transition-colors ${
                    activeTab === id
                      ? 'border-blue-400 text-blue-400'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Portfolio Tab */}
          {activeTab === 'portfolio' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Portfolio Overview */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700">
                  <h3 className="text-xl font-semibold mb-4">Portfolio Overview</h3>
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div>
                      <p className="text-slate-400 text-sm">Total Balance</p>
                      <p className="text-3xl font-bold text-green-400">
                        ${portfolioData.balance?.toFixed(2) || '0.00'}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm">APT Holdings</p>
                      <p className="text-xl font-semibold">
                        {portfolioData.aptBalance?.toFixed(4) || '0.0000'} APT
                      </p>
                    </div>
                  </div>
                  
                  {/* Portfolio Chart */}
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="date" stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#1f2937', 
                            border: '1px solid #374151',
                            borderRadius: '8px'
                          }} 
                        />
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke="#3b82f6"
                          fillOpacity={1}
                          fill="url(#colorValue)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Market Data */}
              <div className="space-y-6">
                <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700">
                  <h3 className="text-xl font-semibold mb-4">Market Data</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">APT Price</span>
                        <span className="text-lg font-semibold">
                          ${marketData?.aggregated?.weightedPrice?.toFixed(4) || '4.2489'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">24h Change</span>
                        <span className={`text-sm font-medium ${
                          (marketData?.aggregated?.change24h || 0) >= 0 
                            ? 'text-green-400' 
                            : 'text-red-400'
                        }`}>
                          {(marketData?.aggregated?.change24h || 2.15) >= 0 ? '+' : ''}
                          {(marketData?.aggregated?.change24h || 2.15).toFixed(2)}%
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Data Sources</span>
                        <span className="text-sm text-blue-400">
                          {marketData?.aggregated?.sourcesActive || 3} Active
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700">
                  <h3 className="text-xl font-semibold mb-4">Quick Actions</h3>
                  <div className="space-y-3">
                    <Button className="w-full bg-blue-600 hover:bg-blue-700">
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Buy APT
                    </Button>
                    <Button variant="outline" className="w-full border-slate-600 hover:bg-slate-700">
                      <Coins className="w-4 h-4 mr-2" />
                      Swap Tokens
                    </Button>
                    <Button variant="outline" className="w-full border-slate-600 hover:bg-slate-700">
                      <Activity className="w-4 h-4 mr-2" />
                      View Transactions
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* AI Assistant Tab */}
          {activeTab === 'ai' && (
            <div className="max-w-4xl mx-auto">
              <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700">
                <h3 className="text-xl font-semibold mb-4 flex items-center">
                  <Brain className="w-5 h-5 mr-2 text-blue-400" />
                  AI Voice Assistant
                </h3>
                
                <div className="space-y-6">
                  {/* Voice Commands */}
                  <div>
                    <h4 className="text-lg font-medium mb-3">Available Voice Commands:</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {[
                        { command: '"Show my portfolio"', action: 'View portfolio overview' },
                        { command: '"What\'s the APT price?"', action: 'Get current market price' },
                        { command: '"Buy APT"', action: 'Trading recommendation' },
                        { command: '"Show analytics"', action: 'View market insights' },
                        { command: '"Analyze my portfolio"', action: 'AI portfolio review' },
                        { command: '"Help"', action: 'Show available commands' }
                      ].map(({ command, action }, index) => (
                        <div key={index} className="bg-slate-700/50 rounded-lg p-3">
                          <p className="text-blue-400 font-medium text-sm">{command}</p>
                          <p className="text-slate-400 text-xs mt-1">{action}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Voice Control Interface */}
                  <div className="text-center py-8">
                    <motion.div
                      animate={{ 
                        scale: isListening ? [1, 1.1, 1] : 1,
                        opacity: isListening ? [1, 0.8, 1] : 1
                      }}
                      transition={{ 
                        duration: 1.5, 
                        repeat: isListening ? Infinity : 0
                      }}
                      className="inline-block"
                    >
                      <button
                        onClick={isListening ? stopListening : startListening}
                        disabled={isLoading}
                        className={`p-8 rounded-full text-white transition-all ${
                          isListening 
                            ? 'bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/50' 
                            : isLoading
                            ? 'bg-slate-600 cursor-not-allowed'
                            : 'bg-blue-500 hover:bg-blue-600 shadow-lg shadow-blue-500/50'
                        }`}
                      >
                        {isLoading ? (
                          <Brain className="w-12 h-12 animate-spin" />
                        ) : isListening ? (
                          <MicOff className="w-12 h-12" />
                        ) : (
                          <Mic className="w-12 h-12" />
                        )}
                      </button>
                    </motion.div>
                    <p className="mt-4 text-slate-400">
                      {isLoading 
                        ? 'Processing your command...' 
                        : isListening 
                          ? 'Listening... Speak your command'
                          : 'Click to start voice command'
                      }
                    </p>
                  </div>

                  {/* AI Response */}
                  {aiResponse && (
                    <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 rounded-lg p-4">
                      <div className="flex items-start space-x-3">
                        <Volume2 className="w-5 h-5 text-blue-400 mt-1" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-blue-400 mb-2">Aegis AI says:</p>
                          <p className="text-white leading-relaxed">{aiResponse}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* AI Insights */}
                <div className="md:col-span-2">
                  <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700">
                    <h3 className="text-xl font-semibold mb-4 flex items-center">
                      <Brain className="w-5 h-5 mr-2 text-purple-400" />
                      AI Market Analysis
                    </h3>
                    
                    <div className="space-y-4">
                      {/* Market Insight Cards */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-blue-400">Price Analysis</h4>
                            <TrendingUp className="w-4 h-4 text-blue-400" />
                          </div>
                          <p className="text-sm text-slate-300">
                            APT showing bullish momentum with strong support at ${(marketData?.aggregated?.weightedPrice * 0.95)?.toFixed(4) || '4.04'}. 
                            Technical indicators suggest continued upward movement.
                          </p>
                        </div>
                        
                        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-green-400">Portfolio Health</h4>
                            <Shield className="w-4 h-4 text-green-400" />
                          </div>
                          <p className="text-sm text-slate-300">
                            Your Level {userLevel} portfolio is well-positioned. Consider diversifying into other Aptos ecosystem tokens.
                          </p>
                        </div>
                        
                        <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-purple-400">Market Sentiment</h4>
                            <Globe className="w-4 h-4 text-purple-400" />
                          </div>
                          <p className="text-sm text-slate-300">
                            Social sentiment analysis shows 72% bullish indicators across crypto communities.
                          </p>
                        </div>
                        
                        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-yellow-400">Risk Assessment</h4>
                            <AlertCircle className="w-4 h-4 text-yellow-400" />
                          </div>
                          <p className="text-sm text-slate-300">
                            Current volatility is moderate. Recommended position sizing: 5-10% of portfolio.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Performance Metrics */}
                <div className="space-y-6">
                  <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700">
                    <h3 className="text-xl font-semibold mb-4">Performance</h3>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-slate-400 text-sm">Total Return</span>
                          <span className="text-green-400 font-medium">+12.4%</span>
                        </div>
                        <div className="w-full bg-slate-700 rounded-full h-2">
                          <div className="bg-green-400 h-2 rounded-full" style={{width: '62%'}}></div>
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-slate-400 text-sm">Risk Score</span>
                          <span className="text-yellow-400 font-medium">6.2/10</span>
                        </div>
                        <div className="w-full bg-slate-700 rounded-full h-2">
                          <div className="bg-yellow-400 h-2 rounded-full" style={{width: '62%'}}></div>
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-slate-400 text-sm">Diversification</span>
                          <span className="text-blue-400 font-medium">3.1/10</span>
                        </div>
                        <div className="w-full bg-slate-700 rounded-full h-2">
                          <div className="bg-blue-400 h-2 rounded-full" style={{width: '31%'}}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700">
                    <h3 className="text-xl font-semibold mb-4">AI Recommendations</h3>
                    <div className="space-y-3">
                      <div className="flex items-start space-x-3 p-3 bg-blue-500/10 rounded-lg border border-blue-500/30">
                        <Target className="w-4 h-4 text-blue-400 mt-1" />
                        <div>
                          <p className="text-sm font-medium text-blue-400">Diversify Holdings</p>
                          <p className="text-xs text-slate-400 mt-1">Consider adding stablecoins to reduce volatility</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3 p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                        <Zap className="w-4 h-4 text-green-400 mt-1" />
                        <div>
                          <p className="text-sm font-medium text-green-400">DeFi Opportunities</p>
                          <p className="text-xs text-slate-400 mt-1">Explore Aptos DeFi protocols for yield</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3 p-3 bg-purple-500/10 rounded-lg border border-purple-500/30">
                        <Trophy className="w-4 h-4 text-purple-400 mt-1" />
                        <div>
                          <p className="text-sm font-medium text-purple-400">Level Up Strategy</p>
                          <p className="text-xs text-slate-400 mt-1">Reach Level 4 by increasing portfolio value</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AegisAIPortfolio;
