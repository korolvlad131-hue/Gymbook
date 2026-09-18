import { useCallback, useState } from "react";

import {
    View,
    Text,
    Pressable,
    ScrollView,
    Modal,
    TextInput,
    Alert,
} from "react-native";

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


type TrackerNavigationProp = NativeStackNavigationProp<
    RootStackParamList,
    "Tracker"
>;

type Props = {
    navigation: TrackerNavigationProp;
};


const Tracker = ({ navigation }: Props) => {
    const [results, setResults] = useState<Result[]>([]);

    const [modalVisible, setModalVisible] = useState(false);
    const [editingResult, setEditingResult] =
        useState<Result | null>(null);

    const [exercise, setExercise] = useState("");
    const [value, setValue] = useState("");
    const [unit, setUnit] = useState("");
    const [date, setDate] = useState("");

    const [loading, setLoading] = useState(false);


    const loadResults = async () => {
        try {
            const resultsData = await getResults();

            const sortedResults = [...resultsData].sort(
                (a, b) =>
                    new Date(b.date).getTime() -
                    new Date(a.date).getTime()
            );

            setResults(sortedResults);
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Не вдалося завантажити результати";

            Alert.alert("Помилка", message);
        }
    };


    useFocusEffect(
        useCallback(() => {
            loadResults();
        }, [])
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


    const openAddModal = () => {
        resetForm();

        const today = new Date();

        const year = today.getFullYear();
        const month = String(
            today.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            today.getDate()
        ).padStart(2, "0");

        setDate(`${year}-${month}-${day}`);

        setModalVisible(true);
    };


    const openEditModal = (result: Result) => {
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
        if (!exercise.trim()) {
            Alert.alert(
                "Помилка",
                "Введіть назву вправи."
            );

            return false;
        }

        const numericValue = Number(value);

        if (
            !value.trim() ||
            !Number.isFinite(numericValue) ||
            numericValue < 0
        ) {
            Alert.alert(
                "Помилка",
                "Введіть коректний результат."
            );

            return false;
        }

        if (!unit.trim()) {
            Alert.alert(
                "Помилка",
                "Введіть одиницю вимірювання."
            );

            return false;
        }

        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            Number.isNaN(
                Date.parse(`${date}T12:00:00Z`)
            )
        ) {
            Alert.alert(
                "Помилка",
                "Введіть дату у форматі YYYY-MM-DD."
            );

            return false;
        }

        return true;
    };


    const saveResult = async () => {
        if (!validateForm()) {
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
                    unit.trim(),
                    isoDate
                );

                Alert.alert(
                    "Успішно",
                    "Результат оновлено."
                );
            } else {
                await createResult(
                    exercise.trim(),
                    numericValue,
                    unit.trim(),
                    isoDate,
                    1
                );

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

            Alert.alert("Помилка", message);
        } finally {
            setLoading(false);
        }
    };


    const handleDelete = (result: Result) => {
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
                        try {
                            await deleteResult(result.id);

                            setResults((currentResults) =>
                                currentResults.filter(
                                    (item) =>
                                        item.id !== result.id
                                )
                            );
                        } catch (error) {
                            const message =
                                error instanceof Error
                                    ? error.message
                                    : "Не вдалося видалити результат";

                            Alert.alert(
                                "Помилка",
                                message
                            );
                        }
                    },
                },
            ]
        );
    };


    return (
        <ScrollView
            style={styles.screen}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
        >
            <View style={styles.header}>
                <Pressable onPress={openMenu}>
                    <Text style={styles.headerTitle}>
                        Gymbook
                    </Text>
                </Pressable>

                <Pressable onPress={openCalendar}>
                    <Text style={styles.headerTitle}>
                        Календар
                    </Text>
                </Pressable>
            </View>


            <View style={styles.trackerList}>
                <Text style={styles.title}>
                    Особисті результати
                </Text>


                {results.length === 0 ? (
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
                            <View style={styles.trackerHeader}>
                                <View>
                                    <Text style={styles.trackerExercise}>
                                        {result.exercise}
                                    </Text>

                                    <Text style={styles.trackerValue}>
                                        {result.value} {result.unit}
                                    </Text>

                                    <Text style={styles.trackerDate}>
                                        {new Date(
                                            result.date
                                        ).toLocaleDateString(
                                            "uk-UA"
                                        )}
                                    </Text>
                                </View>


                                <View style={styles.trackerActions}>
                                    <Pressable
                                        style={styles.primaryButton}
                                        onPress={() =>
                                            openEditModal(result)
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
                                        style={styles.dangerButton}
                                        onPress={() =>
                                            handleDelete(result)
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
            </View>


            <Pressable
                style={styles.addResultButton}
                onPress={openAddModal}
            >
                <Text style={styles.primaryButtonText}>
                    + Додати результат
                </Text>
            </Pressable>


            <View style={styles.footer}>
                <Text style={styles.secondaryText}>
                    Gymbook
                </Text>
            </View>


            <Modal
                visible={modalVisible}
                transparent={true}
                animationType="fade"
                onRequestClose={closeModal}
            >
                <ScrollView
                    contentContainerStyle={styles.modalOverlay}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.bookingModal}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {editingResult
                                    ? "Редагування"
                                    : "Новий результат"}
                            </Text>

                            <Pressable
                                onPress={closeModal}
                                disabled={loading}
                            >
                                <Text style={styles.modalTitle}>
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
                            onChangeText={setExercise}
                            placeholder="Наприклад: Жим лежачи"
                        />


                        <Text style={styles.modalLabel}>
                            Результат
                        </Text>

                        <TextInput
                            style={styles.modalInput}
                            value={value}
                            onChangeText={setValue}
                            placeholder="Наприклад: 80"
                            keyboardType="numeric"
                        />


                        <Text style={styles.modalLabel}>
                            Одиниця вимірювання
                        </Text>

                        <TextInput
                            style={styles.modalInput}
                            value={unit}
                            onChangeText={setUnit}
                            placeholder="кг, км, хв..."
                        />


                        <Text style={styles.modalLabel}>
                            Дата
                        </Text>

                        <TextInput
                            style={styles.modalInput}
                            value={date}
                            onChangeText={setDate}
                            placeholder="YYYY-MM-DD"
                            autoCapitalize="none"
                        />


                        <View style={styles.modalButtons}>
                            <Pressable
                                style={[
                                    styles.dangerButton,
                                    styles.modalButton,
                                ]}
                                onPress={closeModal}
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
                                onPress={saveResult}
                                disabled={loading}
                            >
                                <Text style={styles.primaryButtonText}>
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
            </Modal>
        </ScrollView>
    );
};


export default Tracker;