import { useCallback, useState } from "react";

import {
    View,
    Text,
    Pressable,
    ScrollView,
    Touchable,
    TouchableOpacity,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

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

import TrackerIcon from "../images-backup/tracker.svg";

import { createCalendarCells } from "../utils/calendar";

import AuthButton from "../components/authbutton";


type CalendarNavigationProp = NativeStackNavigationProp<
    RootStackParamList,
    "Calendar"
>;

type Props = {
    navigation: CalendarNavigationProp;
};


const USER_ID = 1;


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

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);

    const [currentYear, setCurrentYear] =
        useState(today.getFullYear());

    const [currentMonth, setCurrentMonth] =
        useState(today.getMonth());

    const [selectedDay, setSelectedDay] =
        useState(today.getDate());


    const loadCalendarData = async () => {
        setLoading(true);
        setLoadError(null);

        try {
            const [classesData, bookingsData] =
                await Promise.all([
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

            setLoadError(message);
        } finally {
            setLoading(false);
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

    const calendarCells = createCalendarCells(
        currentYear,
        currentMonth
    );

    const userBookings = bookings.filter(
        (booking) => booking.userId === USER_ID
    );


    const bookedLessons = userBookings
        .map((booking) => {
            return lessons.find(
                (lesson) =>
                    lesson.id === booking.lessonId
            );
        })
        .filter(
            (lesson): lesson is Lesson =>
                lesson !== undefined
        );


    const selectedLessons = bookedLessons.filter(
        (lesson) => {
            const [year, month, day] = lesson.date
                .slice(0, 10)
                .split("-")
                .map(Number);

            return (
                year === currentYear &&
                month - 1 === currentMonth &&
                day === selectedDay
            );
        }
    );


    const hasBookingOnDay = (day: number) => {
        return bookedLessons.some((lesson) => {
            const [year, month, lessonDay] =
                lesson.date
                    .slice(0, 10)
                    .split("-")
                    .map(Number);

            return (
                year === currentYear &&
                month - 1 === currentMonth &&
                lessonDay === day
            );
        });
    };


    return (
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
            <ScrollView
                style={styles.screen}
                contentContainerStyle={
                    styles.scrollContent
                }
                showsVerticalScrollIndicator={false}
            >
                <SafeAreaView
                    style={styles.header}
                    edges={["left", "right"]}
                >
                    <Pressable
                        onPress={openMenu}
                    >
                        <Text style={styles.headerTitle}>
                            Gymbook
                        </Text>
                    </Pressable>

                    <View style={styles.headerActions}>
                        <Pressable
                            style={styles.headerIcon}
                            onPress={openTracker}
                        >
                            <TrackerIcon
                                width={28}
                                height={28}
                                fill="#FFFFFF"
                            />


                        </Pressable>

                        <AuthButton />
                    </View>
                </SafeAreaView>


                <SafeAreaView
                    style={styles.content}
                    edges={["left", "right"]}
                >
                    <Text
                        style={[
                            styles.title,
                            {
                                textAlign: "center",
                            },
                        ]}
                    >
                        Календар
                    </Text>


                    <View style={styles.calendarContainer}>
                        <View style={styles.calendarHeader}>
                            <TouchableOpacity
                                style={styles.calendarArrowButton}
                                onPress={previousMonth}
                                hitSlop={20}
                            >
                                <Text
                                    style={styles.calendarArrow}
                                >
                                    ←
                                </Text>
                            </TouchableOpacity>

                            <Text
                                style={styles.calendarTitle}
                            >
                                {MONTHS[currentMonth]}{" "}
                                {currentYear}
                            </Text>

                            <TouchableOpacity
                                style={styles.calendarArrowButton}
                                onPress={nextMonth}
                                hitSlop={20}
                            >
                                <Text
                                    style={styles.calendarArrow}

                                >
                                    →
                                </Text>
                            </TouchableOpacity>
                        </View>


                        <View style={styles.calendarWeek}>
                            {WEEK_DAYS.map((weekDay) => (
                                <Text
                                    key={weekDay}
                                    style={
                                        styles.calendarWeekDay
                                    }
                                >
                                    {weekDay}
                                </Text>
                            ))}
                        </View>


                        <View style={styles.calendarGrid}>
                            {calendarCells.map(
                                (day, index) => {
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
                                            onPress={() =>
                                                setSelectedDay(day)
                                            }
                                        >
                                            <Text
                                                style={[
                                                    styles.calendarDay,
                                                    selected &&
                                                        styles.calendarDayActive,
                                                    booked && {
                                                        fontWeight:
                                                            "700",
                                                        textDecorationLine:
                                                            "underline",
                                                    },
                                                ]}
                                            >
                                                {day}
                                            </Text>
                                        </Pressable>
                                    );
                                }
                            )}
                        </View>
                    </View>


                    <View style={styles.eventsContainer}>
                        <Text style={styles.eventsDate}>
                            {selectedDay}{" "}
                            {MONTHS[
                                currentMonth
                            ].toLowerCase()}{" "}
                            {currentYear}
                        </Text>


                        {loading ? (
                            <View style={styles.eventCard}>
                                <Text style={styles.eventText}>
                                    Завантаження занять...
                                </Text>
                            </View>
                        ) : loadError ? (
                            <View style={styles.eventCard}>
                                <Text style={styles.eventText}>
                                    {loadError}
                                </Text>

                                <Pressable
                                    style={styles.primaryButton}
                                    onPress={loadCalendarData}>

                                    <Text style={styles.primaryButtonText}>
                                        Повторити спробу
                                    </Text>
                                </Pressable>
                            </View>
                        ) : selectedLessons.length === 0 ?(
                            <View style={styles.eventCard}>
                                <Text style={styles.eventText}>
                                    На цей день заброньованих занять немає.
                                </Text>
                            </View>
                        ) : (
                            selectedLessons.map(
                                (lesson) => (
                                    <View
                                        key={lesson.id}
                                        style={
                                            styles.eventCard
                                        }
                                    >
                                        <Text
                                            style={
                                                styles.eventTime
                                            }
                                        >
                                            {lesson.time}
                                        </Text>

                                        <Text
                                            style={
                                                styles.eventText
                                            }
                                        >
                                            {lesson.lesson}
                                        </Text>

                                        <Text
                                            style={
                                                styles.eventText
                                            }
                                        >
                                            Тренер:{" "}
                                            {lesson.trainer}
                                        </Text>
                                    </View>
                                )
                            )
                        )}
                    </View>
                </SafeAreaView>


                <SafeAreaView
                    style={styles.footer}
                    edges={["left", "right", "bottom"]}
                >
                    <Text style={styles.secondaryText}>
                        Gymbook
                    </Text>
                </SafeAreaView>
            </ScrollView>
        </SafeAreaView>
    );
};


export default Calendar;