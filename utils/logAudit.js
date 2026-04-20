import AuditLog from "../models/auditLog.js";

export const logAudit = async ({
    userId,
    action,
    targetId = null,
    targetType = null,
    details = "",
    metadata = {},
    req = null
}) => {
    try {
        await AuditLog.create({
            userId,
            action,
            targetId,
            targetType,
            details,
            metadata,
            ip: req?.ip || req?.headers["x-forwarded-for"] || null
        });
    } catch (err) {
        console.log("Audit log error:", err.message);
    }
};