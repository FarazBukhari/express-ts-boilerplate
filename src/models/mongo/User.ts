import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';
import { Role } from '../../utils/roles.js';

export interface IUser extends Document {
    _id: any;
    email: string;
    password: string;
    name: string;
    role: Role;
    googleId?: string;
    isActive: boolean;
    lastLoginAt?: Date;
    createdAt: Date;
    updatedAt: Date;
    comparePassword: (candidate: string) => Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
    {
        email: { type: String, unique: true, required: true, lowercase: true, trim: true },
        password: { type: String, required: true, select: false },
        name: { type: String, required: true },
        role: { type: String, enum: Object.values(Role), default: Role.USER },
        googleId: { type: String },
        isActive: { type: Boolean, default: true },
        lastLoginAt: { type: Date },
    },
    { timestamps: true }
);

UserSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

UserSchema.methods.comparePassword = async function (candidate: string) {
    return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model<IUser>('User', UserSchema);
