import { db } from "./prisma/db";

async function seed() {
    const user = await db.orm.public.User.create({
        name: "Vladyslav Korol"
    });

    const lessons = [
        {
            trainer: "Олександр Коваль",
            lesson: "Силове тренування",
            date: "2026-09-18T12:00:00.000Z",
            time: "18:00"
        },
        {
            trainer: "Олександр Коваль",
            lesson: "Функціональне тренування",
            date: "2026-09-19T12:00:00.000Z",
            time: "16:00"
        },
        {
            trainer: "Марія Бондар",
            lesson: "Йога",
            date: "2026-09-20T12:00:00.000Z",
            time: "10:00"
        },
        {
            trainer: "Андрій Мельник",
            lesson: "Кардіо тренування",
            date: "2026-09-22T12:00:00.000Z",
            time: "17:30"
        },
        {
            trainer: "Марія Бондар",
            lesson: "Розтяжка",
            date: "2026-09-24T12:00:00.000Z",
            time: "19:00"
        },
        {
            trainer: "Олександр Коваль",
            lesson: "Силове тренування",
            date: "2026-09-25T12:00:00.000Z",
            time: "18:00"
        }
    ];

    for (const lesson of lessons) {
        await db.orm.public.Lesson.create(lesson);
    }

    console.log(`Created user #${user.id}`);
    console.log(`Created ${lessons.length} lessons`);
}

seed().catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
});