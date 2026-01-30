import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors';

// Local enum to match Prisma schema in case client is not generated yet
enum ProjectRole {
    OWNER = 'OWNER',
    ADMIN = 'ADMIN',
    MEMBER = 'MEMBER'
}

interface AuthRequest extends Request {
    user?: {
        userId: string;
        email: string;
    };
    projectMember?: any;
}

const createProjectSchema = z.object({
    name: z.string().min(1, 'Project name is required'),
    description: z.string().optional(),
});

const addMemberSchema = z.object({
    email: z.string().email('Invalid email address'),
    role: z.string().optional().default('MEMBER'),
});

/**
 * @swagger
 * /projects:
 *   post:
 *     summary: Create a new project
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string }
 *               description: { type: string }
 *     responses:
 *       201: { description: Project created }
 */
export const createProject = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { name, description } = createProjectSchema.parse(req.body);
    const userId = req.user?.userId!;

    const project = await (prisma.project as any).create({
        data: {
            name,
            description,
            members: {
                create: {
                    userId,
                    role: ProjectRole.OWNER,
                },
            },
        },
    });

    res.status(201).json(project);
});

/**
 * @swagger
 * /projects:
 *   get:
 *     summary: Get all projects for current user
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: List of projects }
 */
export const getProjects = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId!;

    const projects = await (prisma.project as any).findMany({
        where: {
            members: {
                some: {
                    userId,
                },
            },
        },
        include: {
            members: true,
        }
    });

    res.status(200).json(projects);
});

/**
 * @swagger
 * /projects/{projectId}/members:
 *   post:
 *     summary: Add a member to a project
 *     tags: [Projects]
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
 *             required: [email]
 *             properties:
 *               email: { type: string }
 *               role: { type: string, enum: [OWNER, ADMIN, MEMBER] }
 *     responses:
 *       201: { description: Member added }
 */
export const addMember = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { projectId } = req.params;
    const { email, role } = addMemberSchema.parse(req.body);
    const requestingUserId = req.user?.userId!;

    // RBAC: Only OWNER or ADMIN can add members
    const requester: any = await (prisma.projectMember as any).findUnique({
        where: { projectId_userId: { projectId, userId: requestingUserId } }
    });

    if (!requester || (requester.role !== ProjectRole.OWNER && requester.role !== ProjectRole.ADMIN)) {
        throw new ForbiddenError('Only project owners or admins can add members');
    }

    const userToAdd = await (prisma.user as any).findUnique({ where: { email } });
    if (!userToAdd) {
        throw new NotFoundError('User with this email not found');
    }

    const existingMember = await (prisma.projectMember as any).findUnique({
        where: { projectId_userId: { projectId, userId: userToAdd.id } },
    });

    if (existingMember) {
        throw new BadRequestError('User is already a member of this project');
    }

    const newMember: any = await (prisma.projectMember as any).create({
        data: {
            projectId,
            userId: userToAdd.id,
            role: role as any,
        },
        include: {
            user: {
                select: { id: true, name: true, email: true }
            }
        }
    });

    res.status(201).json({ message: 'Member added successfully', user: newMember.user });
});

/**
 * @swagger
 * /projects/{projectId}/members:
 *   get:
 *     summary: Get all members of a project
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: List of members }
 */
export const getProjectMembers = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { projectId } = req.params;
    const userId = req.user?.userId!;

    const members = await (prisma.projectMember as any).findMany({
        where: { projectId },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
        },
    });

    res.status(200).json(members.map((m: any) => m.user));
});
