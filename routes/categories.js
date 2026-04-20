import express from 'express'
import { protect } from '../middlewares/auth.js'
//import { validate } from '../middlewares/validateZod.js'
//import { userShchema } from '../schemas/userSchema.js'
import { createCategory, getCategory, updateCategory, deleteCategory, restoreCategory } from '../controller/categories.js'

const categoriesRouter = express.Router()
//categoriesRouter.get('/', protect, )

/**
 * @swagger
 * tags:
 *   name: Categories
 *   description: User category management
 */


/**
 * @swagger
 * /categories/create:
 *   post:
 *     summary: Create a new category
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: Electronics
 *               description:
 *                 type: string
 *                 example: Category for electronic items
 *     responses:
 *       201:
 *         description: Category created
 */
categoriesRouter.post('/create', protect, createCategory)

/**
 * @swagger
 * /categories:
 *   get:
 *     summary: Get all categories
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Categories retrieved successfully
 */
categoriesRouter.get('/', protect, getCategory)

/**
 * @swagger
 * /categories/update/{id}:
 *   put:
 *     summary: Update a category
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Category ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Updated Electronics
 *               description:
 *                 type: string
 *                 example: Updated description
 *     responses:
 *       200:
 *         description: Category updated successfully
 *       404:
 *         description: Category not found
 *       400:
 *         description: Duplicate category name
 */
categoriesRouter.put('/update/:id', protect, updateCategory)

/**
 * @swagger
 * /categories/delete/{id}:
 *   delete:
 *     summary: Soft delete a category
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Category ID
 *     responses:
 *       200:
 *         description: Category soft deleted successfully
 *       404:
 *         description: Category not found
 */
categoriesRouter.delete('/delete/:id', protect, deleteCategory)

/**
 * @swagger
 * /categories/restore/{id}:
 *   patch:
 *     summary: Restore a soft deleted category
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Category ID
 *     responses:
 *       200:
 *         description: Category restored successfully
 *       404:
 *         description: Category not found
 */
categoriesRouter.patch('/restore/:id', protect, restoreCategory)


export default categoriesRouter