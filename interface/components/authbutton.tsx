import UserIcon from "../images-backup/account.svg";
import { styles } from "../styles/style";
import { Pressable, Alert } from "react-native";
import { useAuth } from "../context/auth-context";

export default function AuthButton() {

    const {
        user,
        isAuthenticated,
        isLoading,
        signIn,
        signOut,
        sessionError,
        restoreSession
    } = useAuth();

    const handleSignIn = async () => {
        try {
            const success = await signIn();

            if (success) {
                Alert.alert(
                    "Успіх",
                    "Вхід до Gymbook виконано"
                );
            }

        } catch (error) {
            Alert.alert(
                "Помилка",
                error instanceof Error
                    ? error.message
                    : "Не вдалося увійти"
            );
        }
    };

    const handleSignOut = async () => {
        try {
            await signOut();

            Alert.alert(
                "Успіх",
                "Вихід з акаунта виконано"
            );

        } catch (error) {
            Alert.alert(
                "Помилка",
                "Не вдалося повністю завершити вихід"
            );
        }
    };

    const handlePress = () => {

        if (isAuthenticated) {
            Alert.alert(
                user?.name ?? "Обліковий запис",
                user?.email ?? "",
                [
                    {
                        text: "Скасувати",
                        style: "cancel"
                    },
                    {
                        text: "Вийти",
                        style: "destructive",
                        onPress: handleSignOut
                    }
                ]
            );

        } else if (sessionError) {
            Alert.alert(
                "Помилка сесії",
                sessionError,
                [
                    {
                        text: "Скасувати",
                        style: "cancel"
                    },
                    {
                        text: "Повторити",
                        onPress: () => {
                            restoreSession().catch(() => {
                                Alert.alert(
                                    "Помилка",
                                    "Не вдалося відновити сесію"
                                );
                            });
                        }
                    }
                ]
            );

        } else {
            void handleSignIn();
        }
    };

    return (
        <Pressable
            style={styles.headerIcon}
            onPress={handlePress}
            disabled={isLoading}
            accessibilityRole="button"
            accessibilityLabel="Обліковий запис"
        >
            <UserIcon
                width={28}
                height={28}
                color={isAuthenticated ? "#FFFFFF" : "#C2C2C2"}
            />
        </Pressable>
    );
}