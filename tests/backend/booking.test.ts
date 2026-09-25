import { db } from "../../server/src/prisma/db";
import gymService from "../../server/src/services/gym-service";

jest.mock("../../server/src/prisma/db", () => ({
    db: {
        orm: {
            public: {
                Lesson: {
                    where: jest.fn(),
                },

                User: {
                    where: jest.fn(),
                },

                Booking: {
                    where: jest.fn(),
                    create: jest.fn(),
                },
            },
        },
    }
}));

describe("Booking", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("create a booking successfully", async () => {
        const lesson = { id: 1 };
        const user = { id: 1 };
        const booking = { 
            id: 1, 
            lessonId: 1, 
            userId: 1,
        };

        (db.orm.public.Lesson.where as jest.Mock).mockReturnValue({
            first: jest.fn().mockResolvedValue(lesson),
        });

        (db.orm.public.User.where as jest.Mock).mockReturnValue({
            first: jest.fn().mockResolvedValue(user),
        });

        (db.orm.public.Booking.where as jest.Mock).mockReturnValue({
            first: jest.fn().mockResolvedValue(null),
        });

        (db.orm.public.Booking.create as jest.Mock).mockResolvedValue(booking);

        const result = await gymService.createBooking(1, 1);

        expect(result).toEqual(booking);
    });

    test("throws an error if lesson is not found", async () => {
        (db.orm.public.Lesson.where as jest.Mock).mockReturnValue({
            first: jest.fn().mockResolvedValue(null),
        });

        await expect(
            gymService.createBooking(1, 1)
        ).rejects.toThrow("Lesson not found");
    });

    test("throws an error if user is not found", async () => {
        const lesson = { id: 1 };

        (db.orm.public.Lesson.where as jest.Mock).mockReturnValue({
            first: jest.fn().mockResolvedValue(lesson),
        });

        (db.orm.public.User.where as jest.Mock).mockReturnValue({
            first: jest.fn().mockResolvedValue(null),
        });

        await expect(
            gymService.createBooking(1, 1)
        ).rejects.toThrow("User not found");
    });

    test("throws an error if lesson is already booked", async () => {
        const lesson = { id: 1 };
        const user = { id: 1 };
        const existingBooking = {
            id: 1,
            lessonId: 1,
            userId: 1,
        };

        (db.orm.public.Lesson.where as jest.Mock).mockReturnValue({
            first: jest.fn().mockResolvedValue(lesson),
        });

        (db.orm.public.User.where as jest.Mock).mockReturnValue({
            first: jest.fn().mockResolvedValue(user),
        });

        (db.orm.public.Booking.where as jest.Mock).mockReturnValue({
            first: jest.fn().mockResolvedValue(existingBooking),
        });

        await expect(
            gymService.createBooking(1, 1)
        ).rejects.toThrow("Lesson already booked");

    })
});