import { Response, NextFunction } from 'express';
import { ForbiddenError, NotFoundError } from '../utils/errors';
import prisma from '../utils/prisma';

export const authorizeProject = (allowedRoles: string[]) => {
    return async (req: any, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.userId;
            const { projectId } = req.params;

            if (!userId || !projectId) {
                throw new ForbiddenError('Missing user or project information');
            }

            const member: any = await (prisma.projectMember as any).findUnique({
                where: {
                    projectId_userId: {
                        projectId,
                        userId
                    }
                }
            });

            if (!member) {
                throw new NotFoundError('Project not found or you are not a member');
            }

            if (!allowedRoles.includes(member.role)) {
                throw new ForbiddenError('You do not have permission to perform this action');
            }

            // Attach member info for use in controllers if needed
            req.projectMember = member;

            next();
        } catch (error) {
            next(error);
        }
    };
};
