import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true
});

export interface AIResponse {
  message: string;
  action?: string;
  data?: any;
}

export class GroqAIService {
  private static instance: GroqAIService;

  public static getInstance(): GroqAIService {
    if (!GroqAIService.instance) {
      GroqAIService.instance = new GroqAIService();
    }
    return GroqAIService.instance;
  }

  async processVoiceCommand(
    command: string, 
    portfolioData: any,
    marketData: any,
    userLevel: number
  ): Promise<AIResponse> {
    try {
      console.log('🎤 Processing command with Groq AI:', command);
      
      const systemPrompt = `You are Aegis AI, an advanced blockchain portfolio assistant. 
      Current user level: ${userLevel}
      Portfolio balance: $${portfolioData?.balance || 0}
      Current APT price: $${marketData?.aggregated?.weightedPrice || 4.2489}
      
      Respond to voice commands with helpful, actionable advice. Be concise and friendly.
      For trading commands, suggest specific actions.
      For market questions, provide current data analysis.
      Always include the user's level in context and be conversational.`;

      const completion = await groq.chat.completions.create({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Voice command: "${command}"` }
        ],
        model: 'llama-3.1-70b-versatile',
        temperature: 0.7,
        max_tokens: 150
      });

      const aiMessage = completion.choices[0]?.message?.content || 'I didn\'t understand that command.';

      // Determine action based on command
      let action: string | undefined;
      if (command.includes('buy') || command.includes('purchase')) {
        action = 'BUY_APT';
      } else if (command.includes('sell')) {
        action = 'SELL_APT';
      } else if (command.includes('portfolio') || command.includes('balance')) {
        action = 'SHOW_PORTFOLIO';
      } else if (command.includes('price') || command.includes('market')) {
        action = 'SHOW_MARKET';
      } else if (command.includes('analytics') || command.includes('analysis')) {
        action = 'SHOW_ANALYTICS';
      }

      return {
        message: aiMessage,
        action,
        data: {
          originalCommand: command,
          timestamp: new Date().toISOString()
        }
      };

    } catch (error) {
      console.error('Groq AI Error:', error);
      // Fallback to mock responses
      return this.getMockResponse(command, portfolioData, marketData, userLevel);
    }
  }

  private getMockResponse(command: string, portfolioData: any, marketData: any, userLevel: number): AIResponse {
    let aiMessage = '';
    let action: string | undefined;

    if (command.includes('buy') || command.includes('purchase')) {
      aiMessage = `Level ${userLevel} detected! I recommend considering APT at $${marketData?.aggregated?.weightedPrice || 4.2489}. Always invest responsibly!`;
      action = 'BUY_APT';
    } else if (command.includes('sell')) {
      aiMessage = `For level ${userLevel}, selling at current market conditions could be strategic. Your portfolio value is $${portfolioData?.balance || 0}.`;
      action = 'SELL_APT';
    } else if (command.includes('portfolio') || command.includes('balance')) {
      aiMessage = `Your current portfolio value is $${portfolioData?.balance || 0} with ${portfolioData?.positions?.length || 0} assets. Level ${userLevel} portfolio analysis ready!`;
      action = 'SHOW_PORTFOLIO';
    } else if (command.includes('price') || command.includes('apt')) {
      aiMessage = `Current APT price is $${marketData?.aggregated?.weightedPrice || 4.2489} from ${marketData?.aggregated?.sourcesActive || 0} verified sources!`;
      action = 'SHOW_MARKET';
    } else if (command.includes('analytics') || command.includes('analysis')) {
      aiMessage = `Loading advanced analytics for level ${userLevel} user. Market trends and insights coming up!`;
      action = 'SHOW_ANALYTICS';
    } else if (command.includes('help')) {
      aiMessage = `I'm Aegis AI Level ${userLevel}! Try commands like "show my portfolio", "buy APT", "what's the price", or "show analytics".`;
    } else {
      aiMessage = `Level ${userLevel} command processed! I heard "${command}". Try specific commands for better assistance.`;
    }

    return {
      message: aiMessage,
      action,
      data: {
        originalCommand: command,
        timestamp: new Date().toISOString()
      }
    };
  }

  async getMarketInsights(marketData: any): Promise<string> {
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: 'You are a blockchain market analyst. Provide brief, actionable market insights.'
          },
          {
            role: 'user',
            content: `Current APT price: $${marketData?.aggregated?.weightedPrice || 4.2489}. 
            Sources active: ${marketData?.aggregated?.sourcesActive || 0}. 
            24h change: ${marketData?.aggregated?.change24h || 0}%
            Provide a brief market insight.`
          }
        ],
        model: 'llama-3.1-70b-versatile',
        temperature: 0.5,
        max_tokens: 100
      });

      return completion.choices[0]?.message?.content || 'Market data is looking stable.';
    } catch (error) {
      console.error('Market insights error:', error);
      // Fallback
      const price = marketData?.aggregated?.weightedPrice || 4.2489;
      const sources = marketData?.aggregated?.sourcesActive || 0;
      const change = marketData?.aggregated?.change24h || 0;
      
      let insight = `APT trading at $${price.toFixed(4)} with ${sources} data sources active. `;
      
      if (change > 5) {
        insight += `Strong bullish momentum with +${change.toFixed(2)}% 24h gain!`;
      } else if (change > 0) {
        insight += `Positive trend with +${change.toFixed(2)}% daily growth.`;
      } else if (change < -5) {
        insight += `Market correction phase with ${change.toFixed(2)}% decline.`;
      } else {
        insight += `Stable market conditions, good for long-term positions.`;
      }

      return insight;
    }
  }

  async getPortfolioAdvice(portfolioData: any, userLevel: number): Promise<string> {
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `You are a DeFi portfolio advisor. User is level ${userLevel}.`
          },
          {
            role: 'user',
            content: `Portfolio value: $${portfolioData?.balance || 0}. 
            Assets: ${portfolioData?.positions?.length || 0}. 
            Provide brief portfolio advice for level ${userLevel}.`
          }
        ],
        model: 'llama-3.1-70b-versatile',
        temperature: 0.6,
        max_tokens: 120
      });

      return completion.choices[0]?.message?.content || 'Your portfolio is looking good!';
    } catch (error) {
      console.error('Portfolio advice error:', error);
      // Fallback
      const balance = portfolioData?.balance || 0;
      const positions = portfolioData?.positions?.length || 0;
      
      let advice = `Level ${userLevel} Portfolio Analysis: `;
      
      if (balance === 0) {
        advice += `Start your DeFi journey! Connect your wallet and consider a small APT position.`;
      } else if (balance < 100) {
        advice += `Great start with $${balance.toFixed(2)}! Focus on accumulating more APT.`;
      } else if (balance < 1000) {
        advice += `Solid foundation at $${balance.toFixed(2)}! Consider diversifying.`;
      } else {
        advice += `Impressive portfolio at $${balance.toFixed(2)}! Time for advanced DeFi strategies.`;
      }

      return advice;
    }
  }
}
