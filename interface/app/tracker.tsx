import { useCallback, useEffect, useRef, useState } from "react";

import {
    View,
    Text,
    Pressable,
    ScrollView,
    Modal,
    TextInput,
    Alert,
    useWindowDimensions,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { useFocusEffect } from "@react-navigation/native";

import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import type {
    RootStackParamList,
    Result,
} from "../types";

import {
    getResults,
    createResult,
    updateResult,
    deleteResult,
} from "../services/api";

import { styles } from "../styles/style";

import CalendarIcon from "../images-backup/calendar.svg";

import {
    isValidDate,
    isValidExercise,
    isValidResultValue,
} from "../utils/validation";

import AuthButton from "../components/authbutton";

import { useAuth } from "../context/auth-context";


type TrackerNavigationProp = NativeStackNavigationProp<
    RootStackParamList,
    "Tracker"
>;

type Props = {
    navigation: TrackerNavigationProp;
};

const UNITS = [
    "кг",
    "км",
    "м",
    "хв",
    "сек",
    "разів",
];


const Tracker = (props: Props) => {
    const { user, isAuthenticated, isLoading } = useAuth();

    const sessionKey = isLoading
        ? "loading"
        : isAuthenticated && user
            ? `user-${user.id}`
            : "guest";

    return <TrackerScreen key={sessionKey} {...props} />;
};

const TrackerScreen = ({ navigation }: Props) => {
    const { token, isAuthenticated, isLoading } = useAuth();

    const sessionToken = !isLoading && isAuthenticated
        ? token
        : null;

    const active = useRef(true);

    useEffect(() => {
        active.current = true;

        return () => {
            active.current = false;
        };
    }, []);


    const [results, setResults] = useState<Result[]>([]);

    const [modalVisible, setModalVisible] = useState(false);

    const [editingResult, setEditingResult] =
        useState<Result | null>(null);

    const [exercise, setExercise] = useState("");
    const [value, setValue] = useState("");
    const [unit, setUnit] = useState("");
    const [date, setDate] = useState("");

    const [loading, setLoading] = useState(false);

    const [dataLoading, setDataLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);

    const { width, height } = useWindowDimensions();
    const isLandscape = width > height;

    const loadResults = useCallback(async () => {
        if (!active.current) return;

        if (!sessionToken) {
            setResults([]);
            setDataLoading(false);
            setLoadError(null);
            return;
        }

        setDataLoading(true);
        setLoadError(null);

        try {
            const resultsData = await getResults(sessionToken);

            if (!active.current) return;

            const sortedResults = [...resultsData].sort(
                (a, b) => b.date.localeCompare(a.date)
            );

            setResults(sortedResults);

        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Не вдалося завантажити результати";

            if (active.current) {
                setResults([]);
                setLoadError(message);
            }
        } finally {
            if (active.current) {
                setDataLoading(false);
            }
        }
    }, [sessionToken]);


    useFocusEffect(
        useCallback(() => {
            loadResults();
        }, [loadResults])
    );

    const openMenu = () => {
        navigation.navigate("Menu");
    };


    const openCalendar = () => {
        navigation.navigate("Calendar");
    };


    const resetForm = () => {
        setExercise("");
        setValue("");
        setUnit("");
        setDate("");
        setEditingResult(null);
    };


    const getTodayDate = () => {
        const today = new Date();

        const year = today.getFullYear();

        const month = String(
            today.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            today.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };


    const openAddModal = () => {
        if (isLoading || !active.current) return;

        if (!sessionToken) {
            Alert.alert(
                "Необхідна авторизація",
                "Увійдіть у свій акаунт, щоб додати результат."
            );

            return;
        }

        resetForm();
        setDate(getTodayDate());
        setModalVisible(true);
    };

    const openEditModal = (result: Result) => {
        if (!sessionToken || !active.current) return;
        setEditingResult(result);

        setExercise(result.exercise);
        setValue(String(result.value));
        setUnit(result.unit);
        setDate(result.date.slice(0, 10));

        setModalVisible(true);
    };


    const closeModal = () => {
        if (loading) {
            return;
        }

        setModalVisible(false);
        resetForm();
    };

    const validateForm = () => {
        if (!isValidExercise(exercise)) {
            Alert.alert(
                "Помилка",
                "Введіть коректну назву вправи."
            );

            return false;
        }

        if (!isValidResultValue(value)) {
            Alert.alert(
                "Помилка",
                "Результат повинен бути цілим числом більше 0."
            );

            return false;
        }

        if (!UNITS.includes(unit)) {
            Alert.alert(
                "Помилка",
                "Оберіть одиницю вимірювання."
            );

            return false;
        }

        if (!isValidDate(date)) {
            Alert.alert(
                "Помилка",
                "Введіть правильну дату у форматі YYYY-MM-DD."
            );

            return false;
        }

        return true;
    };

    const formatDate = (dateValue: string) => {
        const cleanDate = dateValue.slice(0, 10);

        if (!isValidDate(cleanDate)) {
            return "Некоректна дата";
        }

        const [year, month, day] =
            cleanDate.split("-");

        return `${day}.${month}.${year}`;
    };

        const saveResult = async () => {
        if (!sessionToken || !active.current || loading || !validateForm()) {
            return;
        }

        const numericValue = Number(value);

        const isoDate = `${date}T12:00:00.000Z`;

        try {
            setLoading(true);

            if (editingResult) {
                await updateResult(
                    editingResult.id,
                    exercise.trim(),
                    numericValue,
                    unit,
                    isoDate,
                    sessionToken
                );

                if (!active.current) return;

                Alert.alert(
                    "Успішно",
                    "Результат оновлено."
                );

            } else {
                await createResult(
                    exercise.trim(),
                    numericValue,
                    unit,
                    isoDate,
                    sessionToken
                );

                if (!active.current) return;

                Alert.alert(
                    "Успішно",
                    "Результат додано."
                );
            }

            setModalVisible(false);
            resetForm();

            await loadResults();

        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Не вдалося зберегти результат";

            if (active.current) {
                Alert.alert("Помилка", message);
            }
        } finally {
            if (active.current) {
                setLoading(false);
            }
        }
    };

    const handleDelete = (result: Result) => {
    if (!sessionToken || !active.current) return;

    Alert.alert(
        "Видалити результат?",
        `${result.exercise}: ${result.value} ${result.unit}`,
        [
            {
                text: "Скасувати",
                style: "cancel",
            },
            {
                text: "Видалити",
                style: "destructive",

                onPress: async () => {
                    if (!active.current) return;

                    try {
                        await deleteResult(result.id, sessionToken);

                        if (!active.current) return;

                        setResults(
                            (currentResults) =>
                                currentResults.filter(
                                    (item) => item.id !== result.id
                                )
                        );

                    } catch (error) {
                        if (!active.current) return;

                        const message =
                            error instanceof Error
                                ? error.message
                                : "Не вдалося видалити результат";

                        Alert.alert("Помилка", message);
                    }
                },
            },
        ]
    );
};

    return (
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
            <ScrollView
                style={styles.screen}
                contentContainerStyle={
                    styles.scrollContent
                }
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >

                <SafeAreaView
                    style={styles.header}
                    edges={["left", "right"]}
                >
                    <Pressable onPress={openMenu}>
                        <Text style={styles.headerTitle}>
                            Gymbook
                        </Text>
                    </Pressable>

                    <View style={styles.headerActions}>
                        <Pressable
                            style={styles.headerIcon}
                            onPress={openCalendar}
                        >
                            <CalendarIcon
                                width={28}
                                height={28}
                                fill="#FFFFFF"
                            />
                        </Pressable>

                        <AuthButton />
                    </View>
                </SafeAreaView >


                <SafeAreaView
                    style={styles.trackerList}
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
                        Особисті результати
                    </Text>


                        {isLoading ? (
                            <View style={styles.trackerCard}>
                                <Text style={styles.text}>
                                    Перевірка сесії...
                                </Text>
                            </View>
                        ) : !sessionToken ? (
                            <View style={styles.trackerCard}>
                                <Text style={styles.text}>
                                    Увійдіть у свій акаунт, щоб переглянути особисті результати.
                                </Text>
                            </View>
                        ) : dataLoading ? (
                            <View style={styles.trackerCard}>
                                <Text style={styles.text}>
                                    Завантаження результатів...
                                </Text>
                            </View>
                        ) : loadError ? (
                            <View style={styles.trackerCard}>
                                <Text style={styles.text}>
                                    {loadError}
                                </Text>

                                <Pressable
                                    style={styles.primaryButton}
                                    onPress={loadResults}
                                >
                                    <Text style={styles.primaryButtonText}>
                                        Повторити спробу
                                    </Text>
                                </Pressable>
                            </View>
                        ) : results.length === 0 ? (
                        <View style={styles.trackerCard}>
                            <Text style={styles.text}>
                                Результатів поки немає.
                            </Text>

                            <Text style={styles.secondaryText}>
                                Додайте перший результат тренування.
                            </Text>
                        </View>
                    ) : (
                        results.map((result) => (
                            <View
                                key={result.id}
                                style={styles.trackerCard}
                            >
                                <View
                                    style={
                                        styles.trackerHeader
                                    }
                                >
                                    <View>
                                        <Text
                                            style={
                                                styles.trackerExercise
                                            }
                                        >
                                            {result.exercise}
                                        </Text>

                                        <Text
                                            style={
                                                styles.trackerValue
                                            }
                                        >
                                            {result.value}{" "}
                                            {result.unit}
                                        </Text>

                                        <Text
                                            style={
                                                styles.trackerDate
                                            }
                                        >
                                            {formatDate(
                                                result.date
                                            )}
                                        </Text>
                                    </View>


                                    <View
                                        style={
                                            styles.trackerActions
                                        }
                                    >
                                        <Pressable
                                            style={
                                                styles.primaryButton
                                            }
                                            onPress={() =>
                                                openEditModal(
                                                    result
                                                )
                                            }
                                        >
                                            <Text
                                                style={
                                                    styles.primaryButtonText
                                                }
                                            >
                                                Ред.
                                            </Text>
                                        </Pressable>

                                        <Pressable
                                            style={
                                                styles.dangerButton
                                            }
                                            onPress={() =>
                                                handleDelete(
                                                    result
                                                )
                                            }
                                        >
                                            <Text
                                                style={
                                                    styles.dangerButtonText
                                                }
                                            >
                                                ×
                                            </Text>
                                        </Pressable>
                                    </View>
                                </View>
                            </View>
                        ))
                    )}
                </SafeAreaView>

                <SafeAreaView edges={["left", "right"]}>

                    <Pressable
                        style={[
                            styles.addResultButton,
                            {
                                opacity: isLoading || (
                                    sessionToken !== null &&
                                    (dataLoading || loadError !== null)
                                ) ? 0.5 : 1,
                            },
                        ]}
                        onPress={openAddModal}
                        disabled={
                            isLoading || (
                                sessionToken !== null &&
                                (dataLoading || loadError !== null)
                            )
                        }
                    >
                        <Text style={styles.primaryButtonText}>
                            {isLoading || (sessionToken !== null && dataLoading)
                                ? "Завантаження..."
                                : "+ Додати результат"}
                        </Text>
                    </Pressable>
                </SafeAreaView>


                <SafeAreaView
                    style={styles.footer}
                    edges={["left", "right", "bottom"]}
                >
                    <Text style={styles.secondaryText}>
                        Gymbook
                    </Text>
                </SafeAreaView>


                <Modal
                    
                    visible={sessionToken !== null && modalVisible}
                    transparent={true}
                    animationType="fade"
                    onRequestClose={closeModal}
                >
                    <SafeAreaView
                        style={styles.modalOverlay}
                        edges={["top", "bottom", "left", "right"]}
                    >

                        <ScrollView
                            style={
                                isLandscape
                                    ? styles.panelLandscape
                                    : styles.panelPortrait
                                }
                                keyboardShouldPersistTaps="handled"
                            >

                            <View style={styles.bookingModal}>
                                <View
                                    style={styles.modalHeader}
                                >
                                    <Text
                                        style={styles.modalTitle}
                                    >
                                        {editingResult
                                            ? "Редагування"
                                            : "Новий результат"}
                                    </Text>

                                    <Pressable
                                        onPress={closeModal}
                                        disabled={loading}
                                    >
                                        <Text
                                            style={
                                                styles.modalTitle
                                            }
                                        >
                                            ×
                                        </Text>
                                    </Pressable>
                                </View>

                            <Text style={styles.modalLabel}>
                                Вправа
                            </Text>

                            <TextInput
                                style={styles.modalInput}
                                value={exercise}
                                onChangeText={(text) =>
                                    setExercise(
                                        text.replace(
                                            /[^A-Za-zА-Яа-яІіЇїЄєҐґ' -]/g,
                                            ""
                                        )
                                    )
                                }
                                placeholder="Наприклад: Жим лежачи"
                                maxLength={50}
                            />


                            <Text style={styles.modalLabel}>
                                Результат
                            </Text>

                            <TextInput
                                style={styles.modalInput}
                                value={value}
                                onChangeText={(text) =>
                                    setValue(
                                        text.replace(
                                            /[^0-9]/g,
                                            ""
                                        )
                                    )
                                }
                                placeholder="Наприклад: 80"
                                keyboardType="number-pad"
                                maxLength={6}
                            />


                            <Text style={styles.modalLabel}>
                                Одиниця вимірювання
                            </Text>

                            <View
                                style={{
                                    flexDirection: "row",
                                    flexWrap: "wrap",
                                    gap: 8,
                                    marginBottom: 16,
                                }}
                            >
                                {UNITS.map(
                                    (unitOption) => (
                                        <Pressable
                                            key={unitOption}
                                            onPress={() =>
                                                setUnit(
                                                    unitOption
                                                )
                                            }
                                            style={[
                                                styles.primaryButton,
                                                {
                                                    paddingVertical: 8,
                                                    paddingHorizontal: 14,
                                                    opacity:
                                                        unit ===
                                                        unitOption
                                                            ? 1
                                                            : 0.55,
                                                },
                                            ]}
                                        >
                                            <Text
                                                style={
                                                    styles.primaryButtonText
                                                }
                                            >
                                                {unitOption}
                                            </Text>
                                        </Pressable>
                                    )
                                )}
                            </View>


                            <Text style={styles.modalLabel}>
                                Дата
                            </Text>

                            <TextInput
                                style={styles.modalInput}
                                value={date}
                                onChangeText={(text) =>
                                    setDate(
                                        text
                                            .replace(
                                                /[^0-9-]/g,
                                                ""
                                            )
                                            .slice(0, 10)
                                    )
                                }
                                placeholder="YYYY-MM-DD"
                                keyboardType="number-pad"
                                maxLength={10}
                            />


                                <View
                                    style={styles.modalButtons}
                                >
                                    <Pressable
                                        style={[
                                            styles.dangerButton,
                                            styles.modalButton,
                                        ]}
                                        onPress={closeModal}
                                        disabled={loading}
                                    >
                                        <Text
                                            style={
                                                styles.dangerButtonText
                                            }
                                        >
                                            Скасувати
                                        </Text>
                                    </Pressable>

                                    <Pressable
                                        style={[
                                            styles.primaryButton,
                                            styles.modalButton,
                                        ]}
                                        onPress={saveResult}
                                        disabled={loading}
                                    >
                                        <Text
                                            style={
                                                styles.primaryButtonText
                                            }
                                        >
                                            {loading
                                                ? "Збереження..."
                                                : editingResult
                                                    ? "Зберегти"
                                                    : "Додати"}
                                        </Text>
                                    </Pressable>
                                </View>
                            </View>
                        </ScrollView>
                    </SafeAreaView>
                </Modal>
            </ScrollView>
        </SafeAreaView>
    );
};


export default Tracker;