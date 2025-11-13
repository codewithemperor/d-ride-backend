import {
  createDispute,
  getUserDisputes,
  getDisputeDetails,
  getAllDisputes,
  updateDisputeStatus,
  resolveDispute,
} from './dispute.service.js';
import { successResponse, errorResponse } from '../../shared/utils/response.js';
import { logger } from '../../shared/utils/logger.js';
import { ValidationError } from '../../shared/errors/index.js';

/**
 * Create dispute
 */
export const createDisputeController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const disputeData = req.body;

    const result = await createDispute(userId, disputeData);
    
    successResponse(res, 'Dispute created successfully', result, 201);
  } catch (error) {
    logger.error('Create dispute controller error:', error);
    next(error);
  }
};

/**
 * Get user's disputes
 */
export const getUserDisputesController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page, limit } = req.query;

    const pagination = {
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    };

    const result = await getUserDisputes(userId, pagination);
    
    successResponse(res, 'User disputes retrieved successfully', result);
  } catch (error) {
    logger.error('Get user disputes controller error:', error);
    next(error);
  }
};

/**
 * Get dispute details
 */
export const getDisputeDetailsController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { disputeId } = req.params;

    const result = await getDisputeDetails(disputeId, userId);
    
    successResponse(res, 'Dispute details retrieved successfully', result);
  } catch (error) {
    logger.error('Get dispute details controller error:', error);
    next(error);
  }
};

/**
 * Get all disputes (Admin only)
 */
export const getAllDisputesController = async (req, res, next) => {
  try {
    const { page, limit, status, search, startDate, endDate } = req.query;

    const filters = {
      status,
      search,
      startDate,
      endDate,
    };

    const pagination = {
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    };

    const result = await getAllDisputes(filters, pagination);
    
    successResponse(res, 'All disputes retrieved successfully', result);
  } catch (error) {
    logger.error('Get all disputes controller error:', error);
    next(error);
  }
};

/**
 * Update dispute status (Admin only)
 */
export const updateDisputeStatusController = async (req, res, next) => {
  try {
    const adminId = req.user.id;
    const { disputeId } = req.params;
    const updateData = req.body;

    const result = await updateDisputeStatus(disputeId, adminId, updateData);
    
    successResponse(res, 'Dispute status updated successfully', result);
  } catch (error) {
    logger.error('Update dispute status controller error:', error);
    next(error);
  }
};

/**
 * Resolve dispute (Admin only)
 */
export const resolveDisputeController = async (req, res, next) => {
  try {
    const adminId = req.user.id;
    const { disputeId } = req.params;
    const resolutionData = req.body;

    const result = await resolveDispute(disputeId, adminId, resolutionData);
    
    successResponse(res, 'Dispute resolved successfully', result);
  } catch (error) {
    logger.error('Resolve dispute controller error:', error);
    next(error);
  }
};

/**
 * Get dispute statistics (Admin only)
 */
export const getDisputeStatsController = async (req, res, next) => {
  try {
    // This would fetch dispute statistics from database
    // For now, return mock data
    const stats = {
      totalDisputes: 0,
      openDisputes: 0,
      inProgressDisputes: 0,
      resolvedDisputes: 0,
      closedDisputes: 0,
      disputesThisMonth: 0,
      averageResolutionTime: 0, // in hours
      commonIssues: [], // top 5 most common issues
    };
    
    successResponse(res, 'Dispute statistics retrieved successfully', stats);
  } catch (error) {
    logger.error('Get dispute stats controller error:', error);
    next(error);
  }
};

/**
 * Get dispute timeline
 */
export const getDisputeTimelineController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { disputeId } = req.params;

    // This would fetch dispute timeline events
    // For now, return mock data
    const timeline = {
      disputeId,
      events: [
        {
          id: '1',
          type: 'DISPUTE_CREATED',
          title: 'Dispute Created',
          description: 'Dispute was created by customer',
          timestamp: new Date(),
          userId: userId,
        },
      ],
    };
    
    successResponse(res, 'Dispute timeline retrieved successfully', timeline);
  } catch (error) {
    logger.error('Get dispute timeline controller error:', error);
    next(error);
  }
};