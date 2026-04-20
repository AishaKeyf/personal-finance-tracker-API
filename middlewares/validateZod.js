
export const validate = (schema) => (req, res, next) => {

    const result = schema.safeParse(req.body)

    if (!result.success) {
        const formatted = result.error.format()
        console.log(formatted)
        return res.status(401).json({
            success: false,
            message: 'validation failed',
            errors: Object.keys(formatted).map(field => ({
                field,
                message: formatted[field]?._errors?.[0] || 'Invalid Input'
            }))
        })
    }
    req.validatedData = result.data
    next()
    console.log(req.validatedData)
}