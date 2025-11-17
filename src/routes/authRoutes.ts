import express from "express"
import { body } from "express-validator";
import { login, register } from "../controllers/authController";
import { validateRequest } from "../middleware/requestValidator";
import { prisma } from "../utils/prisma";

const authRoutes = express.Router();


/**
 * @openapi
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 minLength: 10
 *                 example: supersecurepassword
 *               role:
 *                 type: string
 *                 enum: [BASIC, ADMIN]
 *                 example: BASIC
 *     parameters:
 *       - in: header
 *         name: x-admin-secret
 *         schema:
 *           type: string
 *         required: false
 *         description: Required only when registering an ADMIN user
 *     responses:
 *       '201':
 *         description: User created successfully
 *       '400':
 *         description: Validation error or email already in use
 *       '401':
 *         description: Unauthorized admin registration attempt
 */
console.log("Prisma in route:", prisma);
authRoutes.post('/register',
    [
        body('email').isEmail().withMessage("Invalid email").trim(),
        body('password').isLength({ min: 10 }).withMessage("Password must be at least 10 characters.").trim(),
        validateRequest,
    ],
    register(prisma)
);


/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Log in a user and return a JWT
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 example: supersecurepassword
 *     responses:
 *       '200':
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                 role:
 *                   type: string
 *                   enum: [BASIC, ADMIN]
 *       '401':
 *         description: Invalid credentials
 */
authRoutes.post('/login', login(prisma));

export default authRoutes;