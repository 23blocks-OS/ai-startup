import Anthropic from '@anthropic-ai/sdk';
import { logger } from '../utils/logger';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AISessionContext {
  companyName?: string;
  industry?: string;
  stage?: string;
  context?: string;
}

class AIService {
  async createSession(
    userId: string,
    companyId: string,
    type: string,
    title: string,
    context: AISessionContext
  ) {
    return await prisma.aISession.create({
      data: {
        userId,
        companyId,
        type: type as any,
        title,
        context: context as any,
        messages: [],
      },
    });
  }

  async chat(
    sessionId: string,
    userMessage: string,
    userId: string
  ): Promise<{ message: string; session: any }> {
    const session = await prisma.aISession.findUnique({
      where: { id: sessionId },
      include: { company: true },
    });

    if (!session) {
      throw new AppError('AI session not found', 404);
    }

    if (session.userId !== userId) {
      throw new AppError('Unauthorized access to session', 403);
    }

    const messages = session.messages as AIMessage[];
    messages.push({ role: 'user', content: userMessage });

    const systemPrompt = this.getSystemPrompt(session.type, session.context);

    try {
      const response = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4096,
        system: systemPrompt,
        messages: messages.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
      });

      const assistantMessage = response.content[0].type === 'text'
        ? response.content[0].text
        : 'Unable to generate response';

      messages.push({ role: 'assistant', content: assistantMessage });

      const updatedSession = await prisma.aISession.update({
        where: { id: sessionId },
        data: {
          messages: messages as any,
          updatedAt: new Date(),
        },
      });

      return {
        message: assistantMessage,
        session: updatedSession,
      };
    } catch (error) {
      logger.error('AI chat error:', error);
      throw new AppError('Failed to generate AI response', 500);
    }
  }

  async exploreIdea(
    companyId: string,
    userId: string,
    ideaDescription: string
  ): Promise<any> {
    const session = await this.createSession(
      userId,
      companyId,
      'IDEA_EXPLORATION',
      'Idea Exploration Session',
      { context: ideaDescription }
    );

    const prompt = `I have a startup idea: ${ideaDescription}

Please help me explore this idea by:
1. Identifying the core problem it solves
2. Analyzing the potential market
3. Suggesting key validation steps
4. Highlighting potential challenges
5. Recommending next steps`;

    return await this.chat(session.id, prompt, userId);
  }

  async generateBusinessPlan(
    companyId: string,
    userId: string,
    companyInfo: any
  ): Promise<any> {
    const session = await this.createSession(
      userId,
      companyId,
      'BUSINESS_PLANNING',
      'Business Plan Generation',
      companyInfo
    );

    const prompt = `Help me create a comprehensive business plan for my startup:
Company: ${companyInfo.name}
Industry: ${companyInfo.industry}
Stage: ${companyInfo.stage}
Description: ${companyInfo.description}

Please provide:
1. Executive Summary
2. Problem Statement
3. Solution
4. Market Analysis
5. Competitive Landscape
6. Business Model
7. Go-to-Market Strategy
8. Financial Overview`;

    return await this.chat(session.id, prompt, userId);
  }

  async analyzeMarket(
    companyId: string,
    userId: string,
    marketInfo: string
  ): Promise<any> {
    const session = await this.createSession(
      userId,
      companyId,
      'MARKET_ANALYSIS',
      'Market Analysis',
      { context: marketInfo }
    );

    const prompt = `Analyze the market for: ${marketInfo}

Please provide:
1. Market size and growth trends
2. Key customer segments
3. Main competitors
4. Market dynamics and trends
5. Opportunities and threats
6. Recommended positioning strategy`;

    return await this.chat(session.id, prompt, userId);
  }

  async planExitStrategy(
    companyId: string,
    userId: string,
    companyData: any
  ): Promise<any> {
    const session = await this.createSession(
      userId,
      companyId,
      'EXIT_PLANNING',
      'Exit Strategy Planning',
      companyData
    );

    const prompt = `Help me develop an exit strategy for my startup:
${JSON.stringify(companyData, null, 2)}

Please analyze:
1. Potential exit options (acquisition, IPO, etc.)
2. Optimal timing considerations
3. Valuation expectations
4. Preparation requirements
5. Potential acquirers/buyers
6. Key milestones to achieve`;

    return await this.chat(session.id, prompt, userId);
  }

  private getSystemPrompt(sessionType: string, context: any): string {
    const basePrompt = `You are an expert AI co-founder and business advisor. You provide thoughtful, strategic advice to startup founders.`;

    const typePrompts: { [key: string]: string } = {
      IDEA_EXPLORATION: `${basePrompt} Focus on helping founders validate and refine their startup ideas. Be analytical but encouraging. Ask probing questions.`,
      BUSINESS_PLANNING: `${basePrompt} Help create comprehensive, realistic business plans. Be detailed and structured.`,
      MARKET_ANALYSIS: `${basePrompt} Provide data-driven market insights. Be objective and thorough in your analysis.`,
      FINANCIAL_MODELING: `${basePrompt} Help with financial projections and modeling. Be precise and explain assumptions.`,
      EXIT_PLANNING: `${basePrompt} Guide founders on exit strategy planning. Be realistic about valuations and timelines.`,
      GENERAL_ADVICE: `${basePrompt} Provide general startup advice and mentorship.`,
    };

    return typePrompts[sessionType] || typePrompts.GENERAL_ADVICE;
  }

  async getSessions(companyId: string, userId: string) {
    return await prisma.aISession.findMany({
      where: {
        companyId,
        userId,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
  }

  async getSession(sessionId: string, userId: string) {
    const session = await prisma.aISession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    if (session.userId !== userId) {
      throw new AppError('Unauthorized access', 403);
    }

    return session;
  }
}

export default new AIService();
