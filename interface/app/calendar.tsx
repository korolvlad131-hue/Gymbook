import { useCallback, useState } from "react";

import {
    View,
    Text,
    Pressable,
    ScrollView,
    Alert,
} from "react-native";

import {
    useFocusEffect,
} from "@react-navigation/native";

import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import type {
    RootStackParamList,
    Lesson,
    Booking,
} from "../types";

import {
    getClasses,
    getBookings,
} from "../services/api";

import { styles } from "../styles/style";


type CalendarNavigationProp = NativeStackNavigationProp<
    RootStackParamList,
    "Calendar"
>;

type Props = {
    navigation: CalendarNavigationProp;
};


const MONTHS = [
    "Січень",
    "Лютий",
    "Березень",
    "Квітень",
    "Травень",
    "Червень",
    "Липень",
    "Серпень",
    "Вересень",
    "Жовтень",
    "Листопад",
    "Грудень",
];

const WEEK_DAYS = [
    "Пн",
    "Вт",
    "Ср",
    "Чт",
    "Пт",
    "Сб",
    "Нд",
];


const Calendar = ({ navigation }: Props) => {
    const today = new Date();

    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [bookings, setBookings] = useState<Booking[]>([]);

    const [currentYear, setCurrentYear] =
        useState(today.getFullYear());

    const [currentMonth, setCurrentMonth] =
        useState(today.getMonth());

    const [selectedDay, setSelectedDay] =
        useState(today.getDate());


    const loadCalendarData = async () => {
        try {
            const [classesData, bookingsData] = await Promise.all([
                getClasses(),
                getBookings(),
            ]);

            setLessons(classesData);
            setBookings(bookingsData);
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Не вдалося завантажити календар";

            Alert.alert("Помилка", message);
        }
    };


    useFocusEffect(
        useCallback(() => {
            loadCalendarData();
        }, [])
    );


    const openMenu = () => {
        navigation.navigate("Menu");
    };


    const openTracker = () => {
        navigation.navigate("Tracker");
    };


    const previousMonth = () => {
        if (currentMonth === 0) {
            setCurrentMonth(11);
            setCurrentYear(currentYear - 1);
        } else {
            setCurrentMonth(currentMonth - 1);
        }

        setSelectedDay(1);
    };


    const nextMonth = () => {
        if (currentMonth === 11) {
            setCurrentMonth(0);
            setCurrentYear(currentYear + 1);
        } else {
            setCurrentMonth(currentMonth + 1);
        }

        setSelectedDay(1);
    };


    const daysInMonth = new Date(
        currentYear,
        currentMonth + 1,
        0
    ).getDate();


    const firstDayOfMonth = new Date(
        currentYear,
        currentMonth,
        1
    ).getDay();


    const mondayFirstOffset =
        firstDayOfMonth === 0
            ? 6
            : firstDayOfMonth - 1;


    const calendarCells: (number | null)[] = [];

    for (let i = 0; i < mondayFirstOffset; i++) {
        calendarCells.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        calendarCells.push(day);
    }


    const bookedLessons = bookings
        .map((booking) => {
            return lessons.find(
                (lesson) => lesson.id === booking.lessonId
            );
        })
        .filter((lesson): lesson is Lesson => lesson !== undefined);


    const selectedLessons = bookedLessons.filter((lesson) => {
        const lessonDate = new Date(lesson.date);

        return (
            lessonDate.getFullYear() === currentYear &&
            lessonDate.getMonth() === currentMonth &&
            lessonDate.getDate() === selectedDay
        );
    });


    const hasBookingOnDay = (day: number) => {
        return bookedLessons.some((lesson) => {
            const lessonDate = new Date(lesson.date);

            return (
                lessonDate.getFullYear() === currentYear &&
                lessonDate.getMonth() === currentMonth &&
                lessonDate.getDate() === day
            );
        });
    };


    return (
        <ScrollView
            style={styles.screen}
            contentContainerStyle={styles.scrollContent}
        >
            <View style={styles.header}>
                <Pressable onPress={openMenu}>
                    <Text style={styles.headerTitle}>
                        Gymbook
                    </Text>
                </Pressable>

                <Pressable onPress={openTracker}>
                    <Text style={styles.headerTitle}>
                        Трекер
                    </Text>
                </Pressable>
            </View>


            <View style={styles.content}>
                <Text style={styles.title}>
                    Календар
                </Text>


                <View style={styles.calendarContainer}>
                    <View style={styles.calendarHeader}>
                        <Pressable onPress={previousMonth}>
                            <Text style={styles.calendarTitle}>
                                ←
                            </Text>
                        </Pressable>

                        <Text style={styles.calendarTitle}>
                            {MONTHS[currentMonth]} {currentYear}
                        </Text>

                        <Pressable onPress={nextMonth}>
                            <Text style={styles.calendarTitle}>
                                →
                            </Text>
                        </Pressable>
                    </View>


                    <View style={styles.calendarWeek}>
                        {WEEK_DAYS.map((weekDay) => (
                            <Text
                                key={weekDay}
                                style={styles.calendarWeekDay}
                            >
                                {weekDay}
                            </Text>
                        ))}
                    </View>


                    <View style={styles.calendarGrid}>
                        {calendarCells.map((day, index) => {
                            if (day === null) {
                                return (
                                    <View
                                        key={`empty-${index}`}
                                        style={{
                                            width: "14.2857%",
                                            paddingVertical: 7,
                                        }}
                                    />
                                );
                            }

                            const selected =
                                day === selectedDay;

                            const booked =
                                hasBookingOnDay(day);

                            return (
                                <Pressable
                                    key={day}
                                    style={{
                                        width: "14.2857%",
                                    }}
                                    onPress={() => setSelectedDay(day)}
                                >
                                    <Text
                                        style={[
                                            styles.calendarDay,
                                            selected &&
                                                styles.calendarDayActive,
                                            booked && {
                                                fontWeight: "700",
                                                textDecorationLine:
                                                    "underline",
                                            },
                                        ]}
                                    >
                                        {day}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>


                <View style={styles.eventsContainer}>
                    <Text style={styles.eventsDate}>
                        {selectedDay}{" "}
                        {MONTHS[currentMonth].toLowerCase()}{" "}
                        {currentYear}
                    </Text>


                    {selectedLessons.length === 0 ? (
                        <View style={styles.eventCard}>
                            <Text style={styles.eventText}>
                                На цей день заброньованих занять немає.
                            </Text>
                        </View>
                    ) : (
                        selectedLessons.map((lesson) => (
                            <View
                                key={lesson.id}
                                style={styles.eventCard}
                            >
                                <Text style={styles.eventTime}>
                                    {lesson.time}
                                </Text>

                                <Text style={styles.eventText}>
                                    {lesson.lesson}
                                </Text>

                                <Text style={styles.eventText}>
                                    Тренер: {lesson.trainer}
                                </Text>
                            </View>
                        ))
                    )}
                </View>
            </View>


            <View style={styles.footer}>
                <Text style={styles.secondaryText}>
                    Gymbook
                </Text>
            </View>
        </ScrollView>
    );
};


export default Calendar;