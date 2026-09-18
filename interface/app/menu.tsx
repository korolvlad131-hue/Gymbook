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


type MenuNavigationProp = NativeStackNavigationProp<
    RootStackParamList,
    "Menu"
>;

type Props = {
    navigation: MenuNavigationProp;
};


const Menu = ({ navigation }: Props) => {
    const [modalVisible, setModalVisible] = useState(false);

    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [bookings, setBookings] = useState<Booking[]>([]);

    const [selectedLesson, setSelectedLesson] =
        useState<Lesson | null>(null);

    const [loading, setLoading] = useState(false);


    useEffect(() => {
        const loadData = async () => {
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
                        : "Не вдалося завантажити дані";

                Alert.alert("Помилка", message);
            }
        };

        loadData();
    }, []);


    const availableLessons = lessons.filter((lesson) => {
        return !bookings.some(
            (booking) => booking.lessonId === lesson.id
        );
    });


    const openCalendar = () => {
        navigation.navigate("Calendar");
    };


    const openTracker = () => {
        navigation.navigate("Tracker");
    };


    const openBooking = () => {
        if (availableLessons.length === 0) {
            Alert.alert(
                "Немає занять",
                "Наразі немає доступних занять для бронювання."
            );

            return;
        }

        setSelectedLesson(availableLessons[0]);
        setModalVisible(true);
    };


    const closeBooking = () => {
        setModalVisible(false);
        setSelectedLesson(null);
    };


    const selectPreviousLesson = () => {
        if (!selectedLesson || availableLessons.length <= 1) {
            return;
        }

        const currentIndex = availableLessons.findIndex(
            (lesson) => lesson.id === selectedLesson.id
        );

        const previousIndex =
            currentIndex <= 0
                ? availableLessons.length - 1
                : currentIndex - 1;

        setSelectedLesson(availableLessons[previousIndex]);
    };


    const selectNextLesson = () => {
        if (!selectedLesson || availableLessons.length <= 1) {
            return;
        }

        const currentIndex = availableLessons.findIndex(
            (lesson) => lesson.id === selectedLesson.id
        );

        const nextIndex =
            currentIndex >= availableLessons.length - 1
                ? 0
                : currentIndex + 1;

        setSelectedLesson(availableLessons[nextIndex]);
    };


    const handleBooking = async () => {
        if (!selectedLesson) {
            return;
        }

        try {
            setLoading(true);

            const newBooking = await createBooking(
                selectedLesson.id,
                1
            );

            setBookings((currentBookings) => [
                ...currentBookings,
                newBooking,
            ]);

            setModalVisible(false);
            setSelectedLesson(null);

            Alert.alert(
                "Успішно",
                "Заняття успішно заброньовано."
            );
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


    return (
        <ScrollView
            style={styles.screen}
            contentContainerStyle={styles.scrollContent}
        >
            <View style={styles.header}>
                <Text style={styles.headerTitle}>
                    Gymbook
                </Text>

                <Pressable onPress={openTracker}>
                    <Image
                        source={require("../images-backup/tracker.svg")}
                        style={styles.headerIcon}
                    />
                </Pressable>
            </View>


            <View style={styles.heroContainer}>
                <Image
                    source={require("../images-backup/hero.webp")}
                    style={styles.heroImage}
                    blurRadius={2}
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
                    <View style={styles.trainerImageContainer}>
                        <Image
                            source={require(
                                "../images-backup/trainer-Oleksandr_Kovalenko.png"
                            )}
                            style={styles.trainerImage}
                        />
                    </View>

                    <View>
                        <Text style={styles.trainerName}>
                            Олександр Коваль
                        </Text>

                        <Text style={styles.trainerInfo}>
                            Фітнес-тренер
                        </Text>

                        <Text style={styles.trainerInfo}>
                            Досвід: 5 років
                        </Text>

                        <Text style={styles.trainerDescription}>
                            Спеціалізується на силових та функціональних
                            тренуваннях. Допомагає покращити фізичну форму
                            та витривалість.
                        </Text>

                        <View style={styles.trainerButtonContainer}>
                            <Pressable
                                style={styles.primaryButton}
                                onPress={openBooking}
                            >
                                <Text style={styles.primaryButtonText}>
                                    Забронювати
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                </View>


                <View style={styles.pagination}>
                    <View style={styles.paginationDotActive} />
                    <View style={styles.paginationDot} />
                    <View style={styles.paginationDot} />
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

                            <Pressable onPress={closeBooking}>
                                <Text style={styles.modalTitle}>
                                    ×
                                </Text>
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
                                ? new Date(
                                    selectedLesson.date
                                ).toLocaleDateString("uk-UA")
                                : "—"}
                        </Text>


                        <Text style={styles.modalLabel}>
                            Час
                        </Text>

                        <Text style={styles.modalInput}>
                            {selectedLesson?.time ?? "—"}
                        </Text>


                        {availableLessons.length > 1 && (
                            <View style={styles.modalButtons}>
                                <Pressable
                                    style={[
                                        styles.dangerButton,
                                        styles.modalButton,
                                    ]}
                                    onPress={selectPreviousLesson}
                                >
                                    <Text style={styles.dangerButtonText}>
                                        ← Попереднє
                                    </Text>
                                </Pressable>

                                <Pressable
                                    style={[
                                        styles.primaryButton,
                                        styles.modalButton,
                                    ]}
                                    onPress={selectNextLesson}
                                >
                                    <Text style={styles.primaryButtonText}>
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
                                <Text style={styles.dangerButtonText}>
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
                                <Text style={styles.primaryButtonText}>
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
    );
};


export default Menu;