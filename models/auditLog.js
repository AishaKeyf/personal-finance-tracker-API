import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        action: {
            type: String,
            required: true
            // e.g. CREATE_TRANSACTION, DELETE_CATEGORY
        },

        targetId: {
            type: mongoose.Schema.Types.ObjectId,
            required: false
        },

        targetType: {
            type: String,
            required: false
            // Transaction, Category, User
        },

        details: {
            type: String
        },

        metadata: {
            type: Object
            // optional extra info (amount, oldValue, newValue etc.)
        },

        ip: {
            type: String
        }
    },
    { timestamps: true }
);

export default mongoose.model("AuditLog", auditLogSchema);