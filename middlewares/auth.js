import jwt from 'jsonwebtoken'
import user from '../models/users.js'
import User from '../models/users.js'

export const protect = async (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1]
    console.log("token is: ", token)
    if (!token) return res.status(401).json({ message: 'no token provided ' })
    try {
        const decode = jwt.verify(token, process.env.JWT_SECRET)
        console.log("the decoded token is: ", decode)
        req.user = await User.findById(decode.id).select('-password')
        if (!user) {
            return res.status(401).json({ message: 'User not found' })
        }
        console.log("the protected is: ", req.user)
        next()
    } catch (error) {
        res.status(401).json({ message: 'invaled or expired token' })
    }
}