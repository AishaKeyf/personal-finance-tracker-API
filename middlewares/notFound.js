export const notFound = (req, res, next) => {
    const error = new Error(`Route ${req.originalUrl} not found`)
    console.log(error)
    error.statusCode = 404
    next(error)
}