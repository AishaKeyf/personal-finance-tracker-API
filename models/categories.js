import mongoose from 'mongoose'

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        unique: true
    },

    description: {
        type: String,
        required: false
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    isDeleted: {
        type: Boolean,
        default: false
    },

    deletedAt: {
        type: Date,
        default: null
    }


},
    {
        timestamps: true
    }
)
const Categories = mongoose.model("Categories", categorySchema)
export default Categories