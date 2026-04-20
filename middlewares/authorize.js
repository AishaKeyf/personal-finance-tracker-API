//If you are NOT one of the allowed roles, you cannot continue
export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(401).json(`Access denied: requires [${roles.join(',')}]`)
        }
        next()
    }


}