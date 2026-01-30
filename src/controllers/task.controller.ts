import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ForbiddenError, NotFoundError } from '../utils/errors';

interface AuthRequest extends Request {
    user?: {
        userId: string;
        email: string;
    };
}

const createTaskSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    assignedToId: z.string().nullable().optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
});

const updateTaskSchema = z.object({
    status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
    title: z.string().optional(),
    description: z.string().optional(),
    assignedToId: z.string().nullable().optional(),
});

// Helper to check membership
const checkProjectAccess = async (userId: string, projectId: string) => {
    const member = await (prisma.projectMember as any).findUnique({
        where: { projectId_userId: { projectId, userId } }
    });
    if (!member) throw new ForbiddenError('You are not a member of this project');
    return member;
};

/**
 * @swagger
 * /projects/{projectId}/tasks:
 *   post:
 *     summary: Create a task in a project
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               assignedToId: { type: string }
 *               status: { type: string, enum: [TODO, IN_PROGRESS, DONE] }
 *     responses:
 *       201: { description: Task created }
 */
export const createTask = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { projectId } = req.params;
    const { title, description, assignedToId, status } = createTaskSchema.parse(req.body);
    const userId = req.user?.userId!;

    await checkProjectAccess(userId, projectId);

    const task = await (prisma.task as any).create({
        data: {
            title,
            description,
            status: status || 'TODO',
            projectId,
            createdById: userId,
            assignedToId,
        },
    });

    res.status(201).json(task);
});

/**
 * @swagger
 * /projects/{projectId}/tasks:
 *   get:
 *     summary: Get tasks of a project
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [TODO, IN_PROGRESS, DONE] }
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [asc, desc] }
 *     responses:
 *       200: { description: List of tasks }
 */
export const getTasks = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { projectId } = req.params;
    const { status, sort } = req.query;
    const userId = req.user?.userId!;

    await checkProjectAccess(userId, projectId);

    const where: any = { projectId };
    if (status) where.status = status;

    const tasks = await (prisma.task as any).findMany({
        where,
        orderBy: { createdAt: sort === 'asc' ? 'asc' : 'desc' },
        include: {
            assignedTo: { select: { id: true, name: true, email: true } },
            createdBy: { select: { id: true, name: true, email: true } }
        }
    });

    res.status(200).json(tasks);
});

/**
 * @swagger
 * /tasks/{taskId}:
 *   patch:
 *     summary: Update a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               status: { type: string, enum: [TODO, IN_PROGRESS, DONE] }
 *               assignedToId: { type: string }
 *     responses:
 *       200: { description: Task updated }
 */
export const updateTask = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { taskId } = req.params;
    const updates = updateTaskSchema.parse(req.body);
    const userId = req.user?.userId!;

    const task = await (prisma.task as any).findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundError('Task not found');

    await checkProjectAccess(userId, task.projectId);

    const updatedTask = await (prisma.task as any).update({
        where: { id: taskId },
        data: updates,
    });

    res.status(200).json(updatedTask);
});
