import mongoose from 'mongoose'

export const transactionSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true
    },

    amount: {
        type: Number,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    type: {
        type: String,
        enum: ['income', 'expense', 'loan', 'debt'],
        required: true
    },

    categories: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Categories',
        required: true
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    date: {
        type: Date,
        default: Date.now
    },

    isDeleted: {
        type: Boolean,
        default: false
    },
    deletedAt: {
        type: Date,
        default: null
    }

}, {
    timestamps: true
})

const Transaction = mongoose.model('Transaction', transactionSchema)

export default Transaction