import { db } from "../prisma/db";
import { AppError } from "../middleware/error-middleware";

class GymService {

    async getClasses(){
        const classes = await db.orm.public.Lesson.all();
        return classes;
    }

    async createBooking(lessonId: number, userId: number) {
        if (!Number.isInteger(lessonId) || lessonId <= 0) {
            throw new AppError("Invalid lesson ID", 400);
        }

        const lesson = await db.orm.public.Lesson
            .where({ id: lessonId })
            .first();

        if (!lesson) {
            throw new AppError("Lesson not found", 404);
        }

        const user = await db.orm.public.User
            .where({ id: userId })
            .first();

        if (!user) {
            throw new AppError("User not found", 404);
        }

        const existingBooking = await db.orm.public.Booking
            .where({
                lessonId,
                userId
            })
            .first();

        if (existingBooking) {
            throw new AppError("Lesson already booked", 409);
        }

        const booking = await db.orm.public.Booking.create({
            lessonId,
            userId
        });

        return booking;
    }

    async getBookings(userId: number) {
        const bookings = await db.orm.public.Booking
        .where({ userId })
        .all();

        return bookings;
    }

    async createResult(
        exercise: string,
        value: number,
        unit: string,
        date: string,
        userId: number
    ) {
        if (typeof exercise !== "string" || !exercise.trim()) {
            throw new AppError("Exercise is required", 400);
        }

        if (!Number.isFinite(value) || value < 0) {
            throw new AppError("Invalid result value", 400);
        }

        if (typeof unit !== "string" || !unit.trim()) {
            throw new AppError("Unit is required", 400);
        }

        if (
            typeof date !== "string" ||
            Number.isNaN(Date.parse(date))
        ) {
            throw new AppError("Invalid date", 400);
        }

        const user = await db.orm.public.User
            .where({ id: userId })
            .first();

        if (!user) {
            throw new AppError("User not found", 404);
        }

        const tracker = await db.orm.public.Result.create({
            exercise,
            value,
            unit,
            date,
            userId
        });

        return tracker;
    }

    async getResults(userId: number) {
        const results = await db.orm.public.Result
        .where({ userId })
        .all();

        return results;
    }

    async updateResult(
        id: number,
        exercise: string,
        value: number,
        unit: string,
        date: string,
        userId: number
    ) {
        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError("Invalid result ID", 400);
        }

        if (typeof exercise !== "string" || !exercise.trim()) {
            throw new AppError("Exercise is required", 400);
        }

        if (!Number.isFinite(value) || value < 0) {
            throw new AppError("Invalid result value", 400);
        }

        if (typeof unit !== "string" || !unit.trim()) {
            throw new AppError("Unit is required", 400);
        }

        if (
            typeof date !== "string" ||
            Number.isNaN(Date.parse(date))
        ) {
            throw new AppError("Invalid date", 400);
        }

        const result = await db.orm.public.Result
            .where({ id, userId })
            .first();

        if (!result) {
            throw new AppError("Result not found", 404);
        }

        const tracker = await db.orm.public.Result
            .where({ id, userId })
            .update({
                exercise,
                value,
                unit,
                date
            });

        return tracker;
    }

    async deleteResult(id: number, userId: number) {
        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError("Invalid result ID", 400);
        }

        const result = await db.orm.public.Result
            .where({ id, userId })
            .first();

        if (!result) {
            throw new AppError("Result not found", 404);
        }

        const tracker = await db.orm.public.Result
            .where({ id, userId })
            .delete();

        return tracker;
    }
}

export default new GymService();