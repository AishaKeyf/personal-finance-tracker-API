import express from "express";
import { swaggerSpec } from '../utils/swagger.js'

// middleware
import { protect } from "../middlewares/auth.js";
import { adminOnly } from "../middlewares/admin.js";

// controllers
import {
   getAllUsers,
   deleteUser,
   restoreUser,
   getDeletedUsers,
   getAllTransactions,
   getAllCategories
} from "../controller/admin.js";

import { getDashboardAnalytics } from "../controller/adminDashboard.js";
import { getAuditLogs } from "../controller/adminAudit.js";

const adminRouter = express.Router();

/* =========================================================
   SWAGGER GLOBALS
========================================================= */
/**
 * @swagger
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 *   schemas:
 *
 *     Error:
 *       type: object
 *       example:
 *         message: "Something went wrong"
 *
 *     User:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         name:
 *           type: string
 *         email:
 *           type: string
 *       example:
 *         _id: "64f123abc"
 *         name: "John Doe"
 *         email: "john@email.com"
 *
 *     Category:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         name:
 *           type: string
 *         userId:
 *           type: string
 *         transactionCount:
 *           type: number
 *         totalAmount:
 *           type: number
 *       example:
 *         _id: "69e332726aa20175f95f6b49"
 *         name: "Food"
 *         userId: "user1"
 *         transactionCount: 12
 *         totalAmount: 500
 *
 *     Transaction:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         title:
 *           type: string
 *         description:
 *           type: string
 *         amount:
 *           type: number
 *         type:
 *           type: string
 *           enum: [income, expense, loan, debt]
 *         categories:
 *           type: string
 *           description: Category ID (ObjectId)
 *         userId:
 *           type: string
 *         createdAt:
 *           type: string
 *       example:
 *         _id: "tx123"
 *         title: "Salary"
 *         description: "Monthly salary"
 *         amount: 3000
 *         type: "income"
 *         categories: "69e332726aa20175f95f6b49"
 *         userId: "user1"
 *         createdAt: "2025-01-01T12:00:00Z"
 *
 * 
 *     Dashboard:
 *       type: object
 *       properties:
 *         users:
 *           type: number
 *         txCount:
 *           type: number
 *         avg:
 *           type: number
 *         totals:
 *           type: array
 *           items:
 *             type: array
 *             items:
 *               oneOf:
 *                 - type: string
 *                 - type: number
 *         trend:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               label:
 *                 type: string
 *               value:
 *                 type: number
 *         topCatAmount:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               value:
 *                 type: number
 *         topCatCount:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               value:
 *                 type: number
 *
 *       example:
 *         users: 4456
 *         txCount: 77687
 *         avg: 4885.86
 *         totals:
 *           - ["income", 72350]
 *           - ["expense", 19422]
 *         trend:
 *           - label: "2026-04"
 *             value: 33422
 *         topCatAmount:
 *           - name: "Freelance Income"
 *             value: 6400
 *         topCatCount:
 *           - name: "Loan Received"
 *             value: 2
    
 *
 *     AuditLog:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         action:
 *           type: string
 *         userId:
 *           type: string
 *         targetType:
 *           type: string
 *         targetId:
 *           type: string
 *         details:
 *           type: string
 *         createdAt:
 *           type: string
 *       example:
 *         _id: "log1"
 *         action: "DELETE_USER"
 *         userId: "admin1"
 *         targetType: "User"
 *         targetId: "user123"
 *         details: "Deleted user john@email.com"
 *         createdAt: "2025-01-01T12:00:00Z"
 */


/* =========================================================
   USERS
========================================================= */

/**
 * @swagger
 * tags:
 *   name: Admin Users
 *   description: Admin user management
 */

/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: Get all active users
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: number }
 *       - in: query
 *         name: limit
 *         schema: { type: number }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Users fetched successfully
 *         content:
 *           application/json:
 *             example:
 *               total: 2
 *               page: 1
 *               pages: 1
 *               users:
 *                 - _id: "1"
 *                   name: "John"
 *                   email: "john@email.com"
 *       400: { description: Bad request }
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 *       500: { description: Server error }
 */
adminRouter.get("/users", protect, adminOnly, getAllUsers);

/**
 * @swagger
 * /admin/users/deleted:
 *   get:
 *     summary: Get soft deleted users
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Deleted users fetched
 */
adminRouter.get("/users/deleted", protect, adminOnly, getDeletedUsers);

/**
 * @swagger
 * /admin/users/{id}:
 *   delete:
 *     summary: Soft delete a user
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: User deleted successfully
 */
adminRouter.delete("/users/:id", protect, adminOnly, deleteUser);

/**
 * @swagger
 * /admin/users/{id}/restore:
 *   patch:
 *     summary: Restore deleted user
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User restored
 */
adminRouter.patch("/users/:id/restore", protect, adminOnly, restoreUser);


/* =========================================================
   TRANSACTIONS
========================================================= */

/**
 * @swagger
 * tags:
 *   name: Admin Transactions
 *   description: Admin transaction management
 */

/**
 * @swagger
 * /admin/transactions:
 *   get:
 *     summary: Get all transactions with filters
 *     tags: [Admin Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *       - in: query
 *         name: user
 *       - in: query
 *         name: type
 *       - in: query
 *         name: min
 *       - in: query
 *         name: max
 *     responses:
 *       200:
 *         description: Transactions fetched
 *         content:
 *           application/json:
 *             example:
 *               total: 1
 *               transactions:
 *                 - title: "Salary"
 *                   amount: 3000
 */
adminRouter.get("/transactions", protect, adminOnly, getAllTransactions);


/* =========================================================
   CATEGORIES
========================================================= */

/**
 * @swagger
 * tags:
 *   name: Admin Categories
 *   description: Admin category management
 */

/**
 * @swagger
 * /admin/categories:
 *   get:
 *     summary: Get all categories with stats
 *     tags: [Admin Categories]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Categories fetched
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Category'
 */

adminRouter.get("/categories", protect, adminOnly, getAllCategories);


/* =========================================================
   DASHBOARD
========================================================= */

/**
 * @swagger
 * tags:
 *   name: Admin Dashboard
 *   description: Admin analytics and system overview
 */


/**
 * @swagger
 * /admin/dashboard:
 *   get:
 *     summary: Get system analytics
 *     tags: [Admin Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Dashboard'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
adminRouter.get("/dashboard", protect, adminOnly, getDashboardAnalytics);


/* =========================================================
   AUDIT LOGS
========================================================= */

/**
 * @swagger
 * tags:
 *   name: Admin Audit Logs
 *   description: Admin activity tracking and audit history
 */

/**
 * @swagger
 * /admin/audit-logs:
 *   get:
 *     summary: Get audit logs
 *     tags: [Admin Audit Logs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Audit logs fetched
 */
adminRouter.get("/audit-logs", protect, adminOnly, getAuditLogs);

export default adminRouter;