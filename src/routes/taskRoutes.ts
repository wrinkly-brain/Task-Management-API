import express from 'express'
import { createTask, deleteTask, getTaskById, updateTask } from '../controllers/taskController';
import { body, param } from 'express-validator';
import { authGuard } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/requestValidator';
import { ownershipGuard } from '../middleware/ownershipMiddleware';
import { prisma } from '../utils/prisma';

const taskRoutes = express.Router();

taskRoutes.use(authGuard());

/**
 * @openapi
 * /tasks/{id}:
 *   get:
 *     summary: Get a task by ID
 *     tags:
 *       - Tasks
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: ID of the task
 *     responses:
 *       '200':
 *         description: Task retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       '404':
 *         description: Task not found
 *       '401':
 *         description: Unauthorized
 */
taskRoutes.get('/:id',
    [
        param('id').isInt({ gt: 0 }).withMessage("Id must be an integer greater than 0"),
        validateRequest,
    ],
    getTaskById(prisma)
);

/**
 * @openapi
 * /tasks:
 *   post:
 *     summary: Create a new task
 *     tags:
 *       - Tasks
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 4
 *                 example: Finish backend sprint
 *               description:
 *                 type: string
 *                 example: Finalize caching and CI/CD
 *     responses:
 *       '201':
 *         description: Task created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       '400':
 *         description: Validation error
 *       '401':
 *         description: Unauthorized
 */
taskRoutes.post('/',
    [
        body('title').isLength({ min: 4 }).withMessage("Title needs to be at least 4 characters"),
        validateRequest,
    ],
    createTask(prisma)
);

/**
 * @openapi
 * /tasks/{id}:
 *   put:
 *     summary: Update a task by ID
 *     tags:
 *       - Tasks
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: ID of the task
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 4
 *                 example: Update Swagger docs
 *               description:
 *                 type: string
 *                 example: Add OpenAPI annotations to task routes
 *     responses:
 *       '200':
 *         description: Task updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       '401':
 *         description: Unauthorized or forbidden
 *       '404':
 *         description: Task not found
 */
taskRoutes.put('/:id',
    [
        ownershipGuard("task"),
        param('id').isInt({ gt: 0 }).withMessage("Id must be an integer greater than 0"),
        body('title').isLength({ min: 4 }).withMessage("Title needs to be at least 4 characters"),
        validateRequest,
    ],
    updateTask(prisma)
);

/**
 * @openapi
 * /tasks/{id}:
 *   delete:
 *     summary: Delete a task by ID
 *     tags:
 *       - Tasks
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: ID of the task
 *     responses:
 *       '204':
 *         description: Task deleted successfully
 *       '401':
 *         description: Unauthorized or forbidden
 *       '404':
 *         description: Task not found
 */
taskRoutes.delete('/:id',
    [
        ownershipGuard("task"),
        param('id').isInt({ gt: 0 }).withMessage("Id must be an integer greater than 0"),
        validateRequest,
    ],
    deleteTask(prisma)
);

export default taskRoutes;