import { Platform } from "react-native";
import * as Notifications from "expo-notifications";

import type { Lesson } from "../types";

const NOTIFICATION_CHANNEL_ID = "gymbook-reminders";

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

export const requestNotificationPermissions =
    async (): Promise<boolean> => {
        if (Platform.OS === "android") {
            await Notifications.setNotificationChannelAsync(
                NOTIFICATION_CHANNEL_ID,
                {
                    name: "Нагадування про тренування",
                    importance:
                        Notifications.AndroidImportance.HIGH,
                    vibrationPattern: [0, 250, 250, 250],
                }
            );
        }

        const currentPermissions =
            await Notifications.getPermissionsAsync();

        if (currentPermissions.status === "granted") {
            return true;
        }

        const requestedPermissions =
            await Notifications.requestPermissionsAsync();

        return requestedPermissions.status === "granted";
    };

export const scheduleLessonReminder = async (
    lesson: Lesson
): Promise<boolean> => {
    const hasPermission =
        await requestNotificationPermissions();

    if (!hasPermission) {
        return false;
    }

    const datePart = lesson.date.slice(0, 10);

    const [year, month, day] = datePart
        .split("-")
        .map(Number);

    const [hour, minute] = lesson.time
        .split(":")
        .map(Number);

    const lessonDate = new Date(
        year,
        month - 1,
        day,
        hour,
        minute,
        0
    );

    const reminderDate = new Date(
        lessonDate.getTime() + 60 * 1000
    );

    if (reminderDate.getTime() <= Date.now()) {
        return false;
    }

    await Notifications.scheduleNotificationAsync({
        content: {
            title: "Gymbook — нагадування",
            body:
                `Через 1 годину у вас ${lesson.lesson}. ` +
                `Тренер: ${lesson.trainer}.`,
            data: {
                lessonId: lesson.id,
            },
        },

        trigger: {
            type:
                Notifications
                    .SchedulableTriggerInputTypes.DATE,

            date: reminderDate,

            channelId: NOTIFICATION_CHANNEL_ID,
        },
    });

    return true;
};