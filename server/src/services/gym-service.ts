import { db } from "../prisma/db";

class Booking{
    lesson: string;
    date: string;
    time: number

    constructor(lesson: string, date: string, time: number){
        this.lesson = lesson;
        this.date = date;
        this.time = time;
    }

}

class Result{
    lesson: string;
    result: number;
    measure: string;
    date: string;

    constructor(lesson: string, result: number, measure: string, date: string){
        this.lesson = lesson;
        this.result = result;
        this.measure = measure;
        this.date = date;
    }
}

async function createBookings(lesson: string, date: string,time: number) {
    const booking = await db.orm.public.Booking.create({
            lesson,
            date,
            time 
    });

    return booking;
}

async function getBookings() {
    const bookings = await db.orm.public.Booking.all();
    return bookings;
}

async function createResults(lesson: string, result: number, measure: string, date: string){
    const createTracker = await db.orm.public.Result.create({
        lesson,
        result,
        measure,
        date
    });

    return createTracker;
}

async function getResults(){
    const getTracker = await db.orm.public.Result.all();
    return getTracker;
}

async function updateResults(id: number, lesson: string, result: number, measure: string, date: string){
    const updateTracker = await db.orm.public.Result
    .where({id})
    .update({
        lesson, 
        result, 
        measure, 
        date
    })

    return updateTracker;

}

async function deleteResults(id: number){
    const deleteTracker = await db.orm.public.Result
    .where({id})
    .delete();

    return deleteTracker;
}

export default {
    createBookings,
    getBookings,
    createResults,
    getResults,
    updateResults,
    deleteResults
};