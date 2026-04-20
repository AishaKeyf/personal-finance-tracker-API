import express from 'express'
import { logIn, register, uploadProfilePicture, updateProfilePicture, deleteProfilePicture, getProfilePic } from '../controller/auth.js'
import { getUserDashboard } from "../controller/userDashboard.js";
import { protect } from '../middlewares/auth.js'
//import { admin } from '../controller/admin.js'
//import { authorize } from '../middlewares/authorize.js'
import { validate } from '../middlewares/validateZod.js'
import { userShchema } from '../schemas/userSchema.js'
import upload from '../middlewares/upload.js'


const router = express.Router()
console.log('users route loaded')

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: User authentication (login, register, logout)
 */


/**
 * @swagger
 * /users/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: User registered
 */
router.post('/register',
    validate(userShchema),
    register
)


/**
 * @swagger
 * /users/login:
 *   post:
 *     summary: Log in a user
 *     tags: [Auth]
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
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful, returns JWT token
 */
router.post('/login', logIn)


/**
 * @swagger
 * tags:
 *   name: User Profile
 *   description: User profile management and profile picture
 */

/**
 * @swagger
 * /users/profile-picture:
 *   get:
 *     summary: Get logged-in user profile
 *     tags: [User Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved
 *       401:
 *         description: Unauthorized
*/
/*router.get(
    "/profile-picture",
    protect, (req, res) => {
        res.json(req.user);
    }
);*/
router.get("/profile-picture", protect, getProfilePic);

/**
 * @swagger
 * /users/profile-picture:
 *   get:
 *     summary: Get logged-in user profile
 *     tags: [User Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved
 *       401:
 *         description: Unauthorized
 */
router.post(
    "/profile-picture",
    protect,
    upload.single("image"),
    uploadProfilePicture
);


/**
 * @swagger
 * /users/profile-picture:
 *   put:
 *     summary: Update profile picture
 *     tags: [User Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Profile picture updated
 */
router.put(
    "/profile-picture",
    protect,
    upload.single("image"),
    updateProfilePicture
);


/**
 * @swagger
 * /users/profile-picture:
 *   delete:
 *     summary: Delete profile picture
 *     tags: [ User Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile picture deleted
 */
router.delete(
    "/profile-picture",
    protect,
    deleteProfilePicture
);

/**
 * @swagger
 * tags:
 *   name: User Dashboard
 *   description: User financial overview and analytics
*/

/**
 * @swagger
 * /users/dashboard:
 *   get:
 *     summary: Get user dashboard (balance, trends, stats)
 *     tags: [User Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data retrieved successfully
 *         content:
 *           application/json:
 *             example:
 *               income: 3750
 *               expense: 1422
 *               loan: 1000
 *               debt: 250
 *               balance: 3078
 *               monthlyTrend:
 *                 - label: "2026-4"
 *                   value: 3422
 *               recentTransactions:
 *                 - title: "Freelance Project"
 *                   amount: 600
 *                   type: "income"
 *               topCatAmount:
 *                 - name: "Food"
 *                   value: 500
 *               topCatCount:
 *                 - name: "Food"
 *                   value: 3
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
*/

router.get("/dashboard", protect, getUserDashboard);


export default router