import express from 'express'
import { authGuard } from '../middleware/authMiddleware';
import { body, param } from 'express-validator';
import { ownershipGuard } from '../middleware/ownershipMiddleware';
import { validateRequest } from '../middleware/requestValidator';
import { deleteUser, getUserById, updateUser } from '../controllers/userController';
import { prisma } from '../utils/prisma';

const userRoutes = express.Router();

userRoutes.use(authGuard());

/**
 * @openapi
 * /users/{id}:
 *   get:
 *     summary: Get a user by ID
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: ID of the user
 *     responses:
 *       '200':
 *         description: User retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserWithTasks'
 *       '404':
 *         description: User not found
 *       '401':
 *         description: Unauthorized
 */
userRoutes.get('/:id',
    [
        param('id').isInt({ gt: 0 }).withMessage("Id must be an integer greater than 0"),
        validateRequest,
    ],
    getUserById(prisma)
);

/**
 * @openapi
 * /users/{id}:
 *   put:
 *     summary: Update a user by ID
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: ID of the user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: updated@example.com
 *               password:
 *                 type: string
 *                 minLength: 10
 *                 example: newsecurepassword
 *     responses:
 *       '200':
 *         description: User updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       '400':
 *         description: Validation error
 *       '401':
 *         description: Unauthorized or forbidden
 *       '404':
 *         description: User not found
 */
userRoutes.put('/:id',
    [
        ownershipGuard("user"),
        param('id').isInt({ gt: 0 }).withMessage("Id must be an integer greater than 0"),
        body('email').isEmail().withMessage("Invalid email"),
        body('password').isLength({ min: 10 }).withMessage("Password must be at least 10 characters."),
        validateRequest,
    ],
    updateUser(prisma)
);

/**
 * @openapi
 * /users/{id}:
 *   delete:
 *     summary: Delete a user by ID
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: ID of the user
 *     responses:
 *       '204':
 *         description: User deleted successfully
 *       '401':
 *         description: Unauthorized or forbidden
 *       '404':
 *         description: User not found
 */
userRoutes.delete('/:id',
    [
        ownershipGuard("user"),
        param('id').isInt({ gt: 0 }).withMessage("Id must be an integer greater than 0"),
        validateRequest,
    ],
    deleteUser(prisma)
);

export default userRoutes;