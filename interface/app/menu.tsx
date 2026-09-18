import { useEffect, useState } from "react";

import {
    View,
    Text,
    Image,
    Pressable,
    ScrollView,
    Modal,
    Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import type {
    RootStackParamList,
    Lesson,
    Booking,
} from "../types";

import {
    getClasses,
    getBookings,
    createBooking,
} from "../services/api";

import { styles } from "../styles/style";

import TrackerIcon from "../images-backup/tracker.svg";
import CloseIcon from "../images-backup/close.svg";


import {
    scheduleLessonReminder,
} from "../services/notifications";

type MenuNavigationProp = NativeStackNavigationProp<
    RootStackParamList,
    "Menu"
>;

type Props = {
    navigation: MenuNavigationProp;
};


const TRAINERS = [
    {
        name: "Олександр Коваль",
        role: "Фітнес-тренер",
        experience: "Досвід: 5 років",
        description:
            "Спеціалізується на силових та функціональних тренуваннях. Допомагає покращити фізичну форму та витривалість.",
        image: require(
            "../images-backup/trainer-Oleksandr_Kovalenko.png"
        ),
    },
    {
        name: "Марія Бондар",
        role: "Фітнес-тренер",
        experience: "Досвід: 4 роки",
        description:
            "Спеціалізується на йозі та розтяжці. Допомагає покращити гнучкість, мобільність та відновлення.",
        image: require(
            "../images-backup/trainer-Maria_Bondar.jpg"
        ),
    },
    {
        name: "Андрій Мельник",
        role: "Фітнес-тренер",
        experience: "Досвід: 6 років",
        description:
            "Спеціалізується на кардіотренуваннях. Допомагає розвивати витривалість та покращувати фізичну форму.",
        image: require(
            "../images-backup/trainer-Andri_Melnyk.png"
        ),
    },
];


const Menu = ({ navigation }: Props) => {
    const [modalVisible, setModalVisible] = useState(false);

    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [bookings, setBookings] = useState<Booking[]>([]);

    const [selectedLesson, setSelectedLesson] =
        useState<Lesson | null>(null);

    const [loading, setLoading] = useState(false);

    const [currentTrainerIndex, setCurrentTrainerIndex] =
        useState(0);

    const currentTrainer = TRAINERS[currentTrainerIndex];


    useEffect(() => {
        const loadData = async () => {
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
                        : "Не вдалося завантажити дані";

                Alert.alert("Помилка", message);
            }
        };

        loadData();
    }, []);


    const userBookings = bookings.filter(
        (booking) => booking.userId === 1
    );

    const availableLessons = lessons.filter((lesson) => {
        return !userBookings.some(
            (booking) => booking.lessonId === lesson.id
        );
    });

    const trainerLessons = availableLessons.filter(
        (lesson) => lesson.trainer === currentTrainer.name
    );


    const openCalendar = () => {
        navigation.navigate("Calendar");
    };


    const openTracker = () => {
        navigation.navigate("Tracker");
    };


    const openBooking = () => {
        if (trainerLessons.length === 0) {
            Alert.alert(
                "Немає занять",
                `Наразі немає доступних занять у тренера ${currentTrainer.name}.`
            );

            return;
        }

        setSelectedLesson(trainerLessons[0]);
        setModalVisible(true);
    };


    const closeBooking = () => {
        if (loading) {
            return;
        }

        setModalVisible(false);
        setSelectedLesson(null);
    };


    const selectPreviousLesson = () => {
        if (
            !selectedLesson ||
            trainerLessons.length <= 1
        ) {
            return;
        }

        const currentIndex = trainerLessons.findIndex(
            (lesson) => lesson.id === selectedLesson.id
        );

        const previousIndex =
            currentIndex <= 0
                ? trainerLessons.length - 1
                : currentIndex - 1;

        setSelectedLesson(
            trainerLessons[previousIndex]
        );
    };


    const selectNextLesson = () => {
        if (
            !selectedLesson ||
            trainerLessons.length <= 1
        ) {
            return;
        }

        const currentIndex = trainerLessons.findIndex(
            (lesson) => lesson.id === selectedLesson.id
        );

        const nextIndex =
            currentIndex >= trainerLessons.length - 1
                ? 0
                : currentIndex + 1;

        setSelectedLesson(
            trainerLessons[nextIndex]
        );
    };


    const handleBooking = async () => {
        if (!selectedLesson) {
            return;
        }

        try {
            setLoading(true);

            const lessonToBook = selectedLesson;

            const newBooking = await createBooking(
                selectedLesson.id,
                1
            );

            setBookings((currentBookings) => [
                ...currentBookings,
                newBooking,
            ]);

            const reminderScheduled =
                await scheduleLessonReminder(
                    lessonToBook
                );

            setModalVisible(false);
            setSelectedLesson(null);

            if (reminderScheduled) {
                Alert.alert(
                    "Успішно",
                    "Заняття заброньовано. Нагадування прийде за 1 годину до тренування."
                );
            } else {
                Alert.alert(
                    "Успішно",
                    "Заняття заброньовано, але нагадування не було заплановано. перевірте дозвіл на повідомлення або час заняття."
                );
            }
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Не вдалося забронювати заняття";

            Alert.alert("Помилка", message);
        } finally {
            setLoading(false);
        }
    };

    const formatLessonDate = (date: string) => {
        const datePart = date.slice(0, 10);
        const [year, month, day] = datePart.split("-");

        if (!year || !month || !day) {
            return "—"
        }

        return `${day}.${month}.${year}`;
    };

    return (
        <SafeAreaView style={styles.screen}>
            <ScrollView
                style={styles.screen}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>
                        Gymbook
                    </Text>

                    <Pressable
                        style={styles.headerIcon}
                        onPress={openTracker}
                    >
                        <TrackerIcon
                            width={28}
                            height={28}
                            fill= "#FFFFFF"
                        />
                    </Pressable>
                </View>


                <View style={styles.heroContainer}>
                    <Image
                        source={require(
                            "../images-backup/hero.webp"
                        )}
                        style={styles.heroImage}
                        blurRadius={4}
                    />

                    <Pressable
                        style={styles.primaryButton}
                        onPress={openCalendar}
                    >
                        <Text style={styles.primaryButtonText}>
                            Переглянути календар
                        </Text>
                    </Pressable>
                </View>


                <View style={styles.content}>
                    <View style={styles.trainerCard}>
                        <View
                            style={styles.trainerImageContainer}
                        >
                            <Image
                                source={currentTrainer.image}
                                style={styles.trainerImage}
                            />
                        </View>

                        <View>
                            <Text style={styles.trainerName}>
                                {currentTrainer.name}
                            </Text>

                            <Text style={styles.trainerInfo}>
                                {currentTrainer.role}
                            </Text>

                            <Text style={styles.trainerInfo}>
                                {currentTrainer.experience}
                            </Text>

                            <Text
                                style={styles.trainerDescription}
                            >
                                {currentTrainer.description}
                            </Text>

                            <View
                                style={styles.trainerButtonContainer}
                            >
                                <Pressable
                                    style={styles.primaryButton}
                                    onPress={openBooking}
                                >
                                    <Text
                                        style={styles.primaryButtonText}
                                    >
                                        Забронювати
                                    </Text>
                                </Pressable>
                            </View>
                        </View>
                    </View>


                    <View style={styles.pagination}>
                        {TRAINERS.map((trainer, index) => (
                            <Pressable
                                key={trainer.name}
                                style={styles.paginationPressable}
                                onPress={() =>
                                    setCurrentTrainerIndex(index)
                                }
                            >
                                <View
                                    style={
                                        currentTrainerIndex === index
                                            ? styles.paginationDotActive
                                            : styles.paginationDot
                                    }
                                />
                            </Pressable>
                        ))}
                    </View>
                </View>


                <View style={styles.footer}>
                    <Text style={styles.secondaryText}>
                        Gymbook
                    </Text>
                </View>


                <Modal
                    visible={modalVisible}
                    transparent={true}
                    animationType="fade"
                    onRequestClose={closeBooking}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.bookingModal}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>
                                    Бронювання
                                </Text>

                                <Pressable
                                    style={styles.modalCloseButton}
                                    onPress={closeBooking}
                                    disabled={loading}
                                >
                                    <CloseIcon
                                        width={22}
                                        height={22}
                                    />
                                </Pressable>
                            </View>


                            <Text style={styles.modalLabel}>
                                Тренер
                            </Text>

                            <Text style={styles.modalInput}>
                                {selectedLesson?.trainer ?? "—"}
                            </Text>


                            <Text style={styles.modalLabel}>
                                Заняття
                            </Text>

                            <Text style={styles.modalInput}>
                                {selectedLesson?.lesson ?? "—"}
                            </Text>


                            <Text style={styles.modalLabel}>
                                Дата
                            </Text>

                            <Text style={styles.modalInput}>
                                {selectedLesson
                                    ? formatLessonDate(selectedLesson.date)
                                    : "—"}
                            </Text>


                            <Text style={styles.modalLabel}>
                                Час
                            </Text>

                            <Text style={styles.modalInput}>
                                {selectedLesson?.time ?? "—"}
                            </Text>


                            {trainerLessons.length > 1 && (
                                <View style={styles.modalButtons}>
                                    <Pressable
                                        style={[
                                            styles.dangerButton,
                                            styles.modalButton,
                                        ]}
                                        onPress={selectPreviousLesson}
                                        disabled={loading}
                                    >
                                        <Text
                                            style={styles.dangerButtonText}
                                        >
                                            ← Попереднє
                                        </Text>
                                    </Pressable>

                                    <Pressable
                                        style={[
                                            styles.primaryButton,
                                            styles.modalButton,
                                        ]}
                                        onPress={selectNextLesson}
                                        disabled={loading}
                                    >
                                        <Text
                                            style={styles.primaryButtonText}
                                        >
                                            Наступне →
                                        </Text>
                                    </Pressable>
                                </View>
                            )}


                            <View style={styles.modalButtons}>
                                <Pressable
                                    style={[
                                        styles.dangerButton,
                                        styles.modalButton,
                                    ]}
                                    onPress={closeBooking}
                                    disabled={loading}
                                >
                                    <Text
                                        style={styles.dangerButtonText}
                                    >
                                        Скасувати
                                    </Text>
                                </Pressable>

                                <Pressable
                                    style={[
                                        styles.primaryButton,
                                        styles.modalButton,
                                    ]}
                                    onPress={handleBooking}
                                    disabled={loading}
                                >
                                    <Text
                                        style={styles.primaryButtonText}
                                    >
                                        {loading
                                            ? "Бронювання..."
                                            : "Забронювати"}
                                    </Text>
                                </Pressable>
                            </View>
                        </View>
                    </View>
                </Modal>
            </ScrollView>
        </SafeAreaView>
    );
};


export default Menu;