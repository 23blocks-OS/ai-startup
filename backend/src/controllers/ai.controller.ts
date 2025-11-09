import { Response, NextFunction } from 'express';
import aiService from '../services/ai.service';
import { AuthRequest } from '../middleware/auth';

export const createSession = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { companyId, type, title, context } = req.body;
    const session = await aiService.createSession(
      req.user!.id,
      companyId,
      type,
      title,
      context
    );

    res.status(201).json({
      status: 'success',
      data: { session },
    });
  } catch (error) {
    next(error);
  }
};

export const chat = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { sessionId } = req.params;
    const { message } = req.body;

    const result = await aiService.chat(sessionId, message, req.user!.id);

    res.status(200).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const exploreIdea = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { companyId, ideaDescription } = req.body;

    const result = await aiService.exploreIdea(
      companyId,
      req.user!.id,
      ideaDescription
    );

    res.status(200).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const generateBusinessPlan = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { companyId, companyInfo } = req.body;

    const result = await aiService.generateBusinessPlan(
      companyId,
      req.user!.id,
      companyInfo
    );

    res.status(200).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const analyzeMarket = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { companyId, marketInfo } = req.body;

    const result = await aiService.analyzeMarket(
      companyId,
      req.user!.id,
      marketInfo
    );

    res.status(200).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const planExitStrategy = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { companyId, companyData } = req.body;

    const result = await aiService.planExitStrategy(
      companyId,
      req.user!.id,
      companyData
    );

    res.status(200).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getSessions = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { companyId } = req.params;

    const sessions = await aiService.getSessions(companyId, req.user!.id);

    res.status(200).json({
      status: 'success',
      data: { sessions },
    });
  } catch (error) {
    next(error);
  }
};

export const getSession = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { sessionId } = req.params;

    const session = await aiService.getSession(sessionId, req.user!.id);

    res.status(200).json({
      status: 'success',
      data: { session },
    });
  } catch (error) {
    next(error);
  }
};
