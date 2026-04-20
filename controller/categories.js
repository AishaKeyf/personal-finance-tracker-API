import mongoose from "mongoose";
import Categories from "../models/categories.js"
import { logAudit } from '../utils/logAudit.js'

export const getCategory = async (req, res, next) => {
    try {
        const categories = await Categories.find({
            userId: req.user._id,
            isDeleted: false
        });

        res.json({
            total: categories.length,
            categories
        });
    } catch (error) {
        next(error);
    }
}


export const createCategory = async (req, res, next) => {
    // Implementation for creating a category
    let { name, description } = req.body
    try {

        const existingCategory = await Categories.findOne({ name, userId: new mongoose.Types.ObjectId(req.user._id) })
        if (existingCategory) {
            return res.status(400).json({ message: 'Category with this name already exists' })
        }

        const category = await Categories.create({ name, description, userId: req.user._id })
        res.status(201).json(category)
        console.log(category)

        await logAudit({
            userId: req.user._id,
            action: "CREATE_CATEGORY",
            targetId: category._id,
            targetType: "Category",
            details: `Created category: ${category.name}`,
            req
        });

    } catch (error) {
        next(error)
        console.log(error)
    }
}

export const updateCategory = async (req, res, next) => {
    let { name, description } = req.body

    try {
        const category = await Categories.findOne({
            _id: req.params.id,
            userId: new mongoose.Types.ObjectId(req.user._id)
        })

        if (!category) {
            return res.status(404).json({ message: 'Category not found' })
        }

        // check duplicate name
        if (name) {
            const existingCategory = await Categories.findOne({
                name,
                userId: new mongoose.Types.ObjectId(req.user._id),
                _id: { $ne: req.params.id }
            })

            if (existingCategory) {
                return res.status(400).json({ message: 'Category with this name already exists' })
            }
        }

        const oldName = category.name

        category.name = name || category.name
        category.description = description || category.description

        const updatedCategory = await category.save()

        res.json(updatedCategory)

        await logAudit({
            userId: req.user._id,
            action: "UPDATE_CATEGORY",
            targetId: updatedCategory._id,
            targetType: "Category",
            details: `Updated category from "${oldName}" to "${updatedCategory.name}"`,
            req
        });

    } catch (error) {
        next(error)
        console.log(error)
    }
}

export const deleteCategory = async (req, res, next) => {
    try {
        const category = await Categories.findOneAndUpdate({
            _id: req.params.id,
            userId: new mongoose.Types.ObjectId(req.user._id),
            isDeleted: false
        })

        if (!category) {
            return res.status(404).json({ message: 'Category not found' })
        }

        //soft delete
        category.isDeleted = true;
        category.deletedAt = new Date()

        await category.save()

        res.json({ message: 'Category soft deleted successfully' })

        await logAudit({
            userId: req.user._id,
            action: "DELETE_CATEGORY",
            targetId: category._id,
            targetType: "Category",
            details: `Soft deleted category: ${category.name}`,
            req
        });

    } catch (error) {
        next(error)
        console.log(error)
    }
}


export const restoreCategory = async (req, res, next) => {
    try {
        const category = await Categories.findOne({
            _id: req.params.id,
            userId: req.user._id,
            isDeleted: true
        });

        if (!category) {
            return res.status(404).json({ message: "Category not found" });
        }

        category.isDeleted = false;
        category.deletedAt = null;

        await category.save();

        res.json({ message: "Category restored successfully" });

        await logAudit({
            userId: req.user._id,
            action: "RESTORE_CATEGORY",
            targetId: category._id,
            targetType: "Category",
            details: `Restored category: ${category.name}`,
            req
        });

    } catch (error) {
        next(error);
        console.log(error);
    }
};