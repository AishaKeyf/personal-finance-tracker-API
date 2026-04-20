import express from 'express'
import { protect } from '../middlewares/auth.js'
import {
    getTransactions, createTransaction, updateTransaction, deleteTransaction, restoreTransaction, transactionStatics, balance, monthlyReport,
    getTransactionById
} from '../controller/transactions.js'

const transactionRouter = express.Router()

/**
 * @swagger
 * tags:
 *   name: Transactions
 *   description: User transaction management (income, expense, etc.)
 */


/**
 * @swagger
 * /transactions/create:
 *   post:
 *     summary: Create a new transaction
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *               - type
 *             properties:
 *               amount:
 *                 type: number
 *                 example: 100
 *               type:
 *                 type: string
 *                 enum: [income, expense, loan, debt]
 *               categoryId:
 *                 type: string
 *                 description: Category ID (ObjectId)
 *               date:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Transaction created
 */
transactionRouter.post('/create', protect, createTransaction)

/**
 * @swagger
 * /transactions:
 *   get:
 *     summary: Get all transactions for logged-in user
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of transactions
 */
transactionRouter.get('/', protect, getTransactions)


/**
 * @swagger
 * /transactions/statistics:
 *   get:
 *     summary: Get transaction statistics
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Transaction statistics retrieved successfully
 *       401:
 *         description: Unauthorized
 */
transactionRouter.get('/statistics', protect, transactionStatics)

/**
 * @swagger
 * /transactions/balance:
 *   get:
 *     summary: Get current user balance
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Balance retrieved successfully
 *       401:
 *         description: Unauthorized
 */
transactionRouter.get('/balance', protect, balance)

/**
 * @swagger
 * /transactions/report:
 *   get:
 *     summary: Get monthly transaction report
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Monthly report generated
 *       401:
 *         description: Unauthorized
 */
transactionRouter.get('/report', protect, monthlyReport)


/**
 * @swagger
 * /transactions/{id}:
 *   get:
 *     summary: Get a transaction by ID
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Transaction found
 *       404:
 *         description: Not found
 */
transactionRouter.get('/:id', protect, getTransactionById) //Get Single Transaction

/**
 * @swagger
 * /transactions/{id}:
 *   put:
 *     summary: Update a transaction
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *               category:
 *                 type: string
 *     responses:
 *       200:
 *         description: Transaction updated
 */
transactionRouter.put('/:id', protect, updateTransaction)

/**
 * @swagger
 * /transactions/{id}:
 *   delete:
 *     summary: Delete a transaction
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true         
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Transaction deleted
 */
transactionRouter.delete('/:id', protect, deleteTransaction)

/**
 * @swagger
 * /transactions/{id}/restore:
 *   patch:
 *     summary: Restore a soft-deleted transaction
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Transaction ID
 *     responses:
 *       200:
 *         description: Transaction restored successfully
 *         content:
 *           application/json:
 *             example:
 *               message: Transaction restored successfully
 *       404:
 *         description: Transaction not found or not deleted
 *         content:
 *           application/json:
 *             example:
 *               message: Transaction not found
 *       500:
 *         description: Server error
 */

transactionRouter.patch("/:id/restore", protect, restoreTransaction)

export default transactionRouter