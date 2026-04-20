import User from '../models/users.js'
import { generateToken } from '../utils/generateToken.js'
import { logAudit } from '../utils/logAudit.js'
import fs from "fs/promises";
import path from "path";


//CREATE NEW USER

export const register = async (req, res, next) => {
    let { name, email, password, role } = req.body;

    try {
        email = email.toLowerCase();

        const exists = await User.findOne({ email });
        if (exists) return res.status(400).json({ message: 'email is already used' });

        const user = await User.create({ name, email, password, role });

        const token = generateToken(user._id);

        await logAudit({
            userId: user._id,
            action: "REGISTER",
            targetId: user._id,
            targetType: "User",
            details: `User registered with email: ${email}`,
            req
        });

        res.status(201).json({ token });

    } catch (error) {
        next(error);
    }
};

export const logIn = async (req, res, next) => {
    let { email, password } = req.body;

    try {
        email = email.toLowerCase();

        const user = await User.findOne({ email });

        if (!user || !(await user.comparePassword(password))) {

            await logAudit({
                userId: null,
                action: "LOGIN_FAILED",
                targetType: "User",
                details: `Failed login attempt for email: ${email}`,
                req
            });

            return res.status(401).json({ message: 'invalid email or password' });
        }

        const token = generateToken(user._id);

        await logAudit({
            userId: user._id,
            action: "LOGIN",
            targetId: user._id,
            targetType: "User",
            details: `User logged in`,
            req
        });

        res.json({ token });

    } catch (error) {
        next(error);
    }
};

// user profile picture

const formatUser = (req, user) => {
    const userObj = user.toObject();

    if (userObj.profileImage) {
        userObj.profileImage =
            `${req.protocol}://${req.get("host")}/${userObj.profileImage}`;
    }

    return userObj;
};

export const getProfilePic = (req, res) => {
    if (!req.user.profileImage) {
        return res.status(404).json({ message: "No profile picture" });
    }

    const url = `${req.protocol}://${req.get("host")}/${req.user.profileImage}`;

    res.json({ profileImage: url });
};

export const uploadProfilePicture = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const imageUrl = `uploads/${req.file.filename}`;

        const user = await User.findByIdAndUpdate(
            userId,
            { profileImage: imageUrl },
            { new: true }
        );

        await logAudit({
            userId,
            action: "UPLOAD_PROFILE_PICTURE",
            targetId: userId,
            targetType: "User",
            details: `Uploaded profile picture`,
            req
        });

        res.json({
            message: "Profile picture uploaded",
            data: formatUser(req, user),
        });

    } catch (error) {
        next(error);
        console.log(error)
    }
};

export const updateProfilePicture = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const user = await User.findById(userId);

        // delete old image if exists
        if (user.profileImage) {
            const oldPath = path.resolve(user.profileImage);

            try {
                await fs.unlink(oldPath);
            } catch (err) {
                if (err.code !== "ENOENT") console.error(err);
            }
        }

        // save new image
        const newImageUrl = `uploads/${req.file.filename}`;
        user.profileImage = newImageUrl;

        await user.save();

        await logAudit({
            userId,
            action: "UPDATE_PROFILE_PICTURE",
            targetId: userId,
            targetType: "User",
            details: "Updated profile picture",
            req
        });

        res.json({
            message: "Profile picture updated",
            data: formatUser(req, user),
        });

    } catch (error) {
        next(error);
    }
};

export const deleteProfilePicture = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const user = await User.findById(userId);

        if (!user.profileImage) {
            return res.status(400).json({ message: "No image to delete" });
        }

        // remove leading "/"
        const cleanPath = user.profileImage.replace(/^\/+/, "");

        const filePath = path.resolve(cleanPath);

        try {
            await fs.unlink(filePath);
        } catch (err) {
            if (err.code !== "ENOENT") {
                console.error("File delete error:", err);
            }
        }

        user.profileImage = null;
        await user.save();

        await logAudit({
            userId,
            action: "DELETE_PROFILE_PICTURE",
            targetId: userId,
            targetType: "User",
            details: "Deleted profile picture",
            req
        });

        res.json({
            message: "Profile picture deleted",
        });

    } catch (error) {
        next(error);
    }
};

