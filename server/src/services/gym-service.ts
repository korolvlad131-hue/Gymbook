import { db } from "../prisma/db";

class GymService {

    async getClasses(){
        const classes = await db.orm.public.Lesson.all();
        return classes
    }

    async createBooking(lessonId: number, userId: number) {
        const booking = await db.orm.public.Booking.create({
            lessonId,
            userId
        });

        return booking;
    }

    async getBookings() {
        const bookings = await db.orm.public.Booking.all();

        return bookings;
    }

    async createResult(
        exercise: string,
        value: number,
        unit: string,
        date: string,
        userId: number
    ) {
        const tracker = await db.orm.public.Result.create({
            exercise,
            value,
            unit,
            date,
            userId
        });

        return tracker;
    }

    async getResults() {
        const results = await db.orm.public.Result.all();

        return results;
    }

    async updateResult(
        id: number,
        exercise: string,
        value: number,
        unit: string,
        date: string
    ) {
        const tracker = await db.orm.public.Result
            .where({ id })
            .update({
                exercise,
                value,
                unit,
                date
            });

        return tracker;
    }

    async deleteResult(id: number) {
        const tracker = await db.orm.public.Result
            .where({ id })
            .delete();

        return tracker;
    }
}

export default new GymService();