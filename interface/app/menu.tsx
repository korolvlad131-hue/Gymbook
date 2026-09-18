import {
    View,
    Text,
    Image,
    Pressable,
    ScrollView,
    Modal,
} from "react-native";

import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { styles } from "../styles/style";
import { useState } from "react";

type MenuNavigationProp = NativeStackNavigationProp<
    RootStackParamList,
    "Menu"
>;

type Props = {
    navigation: MenuNavigationProp;
};

const Menu = ({ navigation }: Props) => {
    const [modalVisible, setModalVisible] = useState(false);

    const openCalendar = () => {
        navigation.navigate("Calendar");
    };

    const openTracker = () => {
        navigation.navigate("Tracker");
    }

    const openBooking = () => {
        setModalVisible(true);
    }

    const closeBooking = () => {
        setModalVisible(false);
    }

    return (
        <ScrollView 
            style={styles.screen} 
            contentContainerStyle={styles.scrollContent}
        >

            <View style={styles.header}>
                <Text style={styles.headerTitle}>Gymbook</Text>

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
                    style={styles.heroImage} blurRadius={2}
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
                    <Image 
                        source={require("../images-backup/trainer-Oleksandr_Kovalenko.png")} 
                        style={styles.trainerImage}
                    />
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
                        Спеціалізується на силових та функціональних тренуваннях.
                        Допомагає покращити фізичну форму та витривалість.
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
                <View style={styles.paginationDot}/>
                <View style={styles.paginationDot} />
            </View>
        </View>

        <View style={styles.footer}>
            <Text>Gymbook</Text>
        </View>

        <Modal
            visible={modalVisible}
            transparent={true}
            animationType="fade"
            onRequestClose={closeBooking}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.bookingModal}>
                    <Text style={styles.modalTitle}>
                        Бронювання
                    </Text>

                    <Text style={styles.modalLabel}>
                        Тренер
                    </Text>

                    <Text style={styles.modalInput}>
                        Олександр Коваль
                    </Text>

                    <Text style={styles.modalLabel}>
                        Заняття
                    </Text>

                    <Text style={styles.modalInput}>
                        Силове тренування
                    </Text>

                    <Text style={styles.modalLabel}>
                        Дата
                    </Text>

                    <Text style={styles.modalInput}>
                        18 вересня 2026
                    </Text>

                    <Text style={styles.modalLabel}>
                        Час
                    </Text>

                    <Text style={styles.modalInput}>
                        18:00
                    </Text>

                    <View style={styles.modalButtons}>
                        <Pressable
                            style={styles.dangerButton}
                            onPress={closeBooking}
                        >
                            <Text style={styles.dangerButtonText}>
                                Скасувати
                            </Text>
                        </Pressable>

                        <Pressable
                            style={styles.primaryButton}
                        >
                            <Text style={styles.primaryButtonText}>
                                Забронювати
                            </Text>
                        </Pressable>
                    </View>

                </View>
            </View>
        </Modal>
    </ScrollView>
    )
};

export default Menu;