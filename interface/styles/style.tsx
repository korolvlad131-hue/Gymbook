import { StyleSheet } from "react-native";

import {
    COLORS,
    FONT_SIZE,
    RADIUS,
    SPACING,
} from "./global-style";


export const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: COLORS.background,
    },

    safeArea: {
        flex: 1,
        backgroundColor: COLORS.primary,
    },

    scrollContent: {
        flexGrow: 1,
    },

    content: {
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.md,
    },


    header: {
        minHeight: 64,

        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,

        backgroundColor: COLORS.primary,

        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    headerTitle: {
        color: COLORS.textLight,
        fontSize: FONT_SIZE.medium,
        fontWeight: "600",
    },

    headerActions: {
        flexDirection: "row",
        alignItems: "center",
        gap: 7,
    },

    headerIcon: {
        width: 44,
        height: 44,

        alignItems: "center",
        justifyContent: "center",
    },


    heroContainer: {
        width: "100%",

        paddingHorizontal: SPACING.md,
        paddingTop: SPACING.md,

        alignItems: "center",

        marginBottom: SPACING.md,
    },

    heroImage: {
        width: "100%",
        height: 210,

        borderRadius: RADIUS.md,

        resizeMode: "cover",

        marginBottom: SPACING.md,
    },


    primaryButton: {
        backgroundColor: COLORS.accent,

        paddingVertical: 11,
        paddingHorizontal: SPACING.md,

        borderRadius: RADIUS.sm,

        alignItems: "center",
        justifyContent: "center",
    },

    primaryButtonText: {
        color: COLORS.textLight,
        fontSize: FONT_SIZE.normal,
        fontWeight: "600",
    },


    dangerButton: {
        backgroundColor: COLORS.danger,

        paddingVertical: 10,
        paddingHorizontal: SPACING.md,

        borderRadius: RADIUS.sm,

        alignItems: "center",
        justifyContent: "center",
    },

    dangerButtonText: {
        color: COLORS.textLight,
        fontSize: FONT_SIZE.normal,
        fontWeight: "600",
    },


    trainerCard: {
        backgroundColor: COLORS.primary,

        borderRadius: RADIUS.md,
        padding: SPACING.sm,

        marginHorizontal: SPACING.lg,
        marginBottom: SPACING.md,
    },

    trainerImageContainer: {
        backgroundColor: COLORS.surface,

        width: "100%",
        height: 230,

        alignItems: "center",
        justifyContent: "flex-end",

        overflow: "hidden",
    },

    trainerImage: {
        width: "100%",
        height: "100%",

        resizeMode: "contain",
    },

    trainerName: {
        color: COLORS.textLight,

        fontSize: FONT_SIZE.medium,
        fontWeight: "600",

        marginTop: SPACING.sm,
    },

    trainerInfo: {
        color: COLORS.textLight,

        fontSize: FONT_SIZE.small,

        marginTop: 2,
    },

    trainerDescription: {
        color: COLORS.textLight,

        fontSize: FONT_SIZE.small,
        lineHeight: 16,

        marginTop: SPACING.sm,
        marginBottom: SPACING.md,
    },

    trainerButtonContainer: {
        alignItems: "flex-end",
    },

    panelPortrait: {
        width: "100%",
        maxWidth: 420,
        flexGrow: 0,
        maxHeight: "100%",
    },

    panelLandscape: {
        width: "90%",
        maxWidth: 400,
        flexGrow: 0,
        maxHeight: "90%",
    },

    pagination: {
        alignSelf: "center",

        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",

        backgroundColor: COLORS.primary,

        borderRadius: RADIUS.sm,

        paddingHorizontal: SPACING.sm,
        paddingVertical: SPACING.xs,

        marginBottom: SPACING.md,
    },

    paginationPressable: {
        width: 36,
        height: 36,

        alignItems: "center",
        justifyContent: "center",
    },

    paginationDot: {
        width: 8,
        height: 8,

        borderRadius: 4,

        backgroundColor: COLORS.textLight,
    },

    paginationDotActive: {
        width: 12,
        height: 12,

        borderRadius: 6,

        borderWidth: 2,
        borderColor: COLORS.textLight,

        backgroundColor: COLORS.primary,
    },


    footer: {
        minHeight: 42,

        backgroundColor: COLORS.footer,

        marginTop: "auto",
    },


    modalOverlay: {
        flex: 1,

        backgroundColor: COLORS.overlay,

        alignItems: "center",
        justifyContent: "center",

        padding: SPACING.lg,
    },

    bookingModal: {

        backgroundColor: COLORS.dark,

        borderRadius: RADIUS.md,

        padding: SPACING.lg,
    },

    modalHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",

        marginBottom: SPACING.lg,
    },

    modalTitle: {
        color: COLORS.textLight,

        fontSize: FONT_SIZE.large,
        fontWeight: "600",
    },

    modalCloseButton: {
        width: 36,
        height: 36,

        alignItems: "center",
        justifyContent: "center",
    },

    modalLabel: {
        color: COLORS.textLight,

        fontSize: FONT_SIZE.normal,

        marginBottom: SPACING.xs,
        marginTop: SPACING.sm,
    },

    modalInput: {
        width: "100%",

        backgroundColor: COLORS.surface,
        color: COLORS.text,

        borderRadius: RADIUS.sm,

        paddingHorizontal: 10,
        paddingVertical: 9,

        fontSize: FONT_SIZE.normal,
    },

    modalButtons: {
        flexDirection: "row",
        justifyContent: "space-between",

        gap: SPACING.md,

        marginTop: SPACING.lg,
    },

    modalButton: {
        flex: 1,
    },


    calendarContainer: {
        backgroundColor: COLORS.surface,

        borderWidth: 1,
        borderColor: COLORS.text,

        marginBottom: SPACING.lg,
    },

    calendarHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",

        padding: SPACING.md,
    },

    calendarTitle: {
        color: COLORS.text,

        fontSize: FONT_SIZE.medium,
        fontWeight: "600",
    },

    calendarArrow: {
        color: COLORS.text,

        fontSize: FONT_SIZE.large,
        fontWeight: "600",
        transform: [{ translateY: -4 }],
    },

    calendarArrowButton: {
        justifyContent: "center",
        alignItems: "center",
        width: 25,
        height: 25,
    },

    calendarWeek: {
        flexDirection: "row",

        backgroundColor: COLORS.primary,
    },

    calendarWeekDay: {
        flex: 1,

        color: COLORS.textLight,

        textAlign: "center",

        paddingVertical: 6,

        fontSize: FONT_SIZE.small,
    },

    calendarGrid: {
        flexDirection: "row",
        flexWrap: "wrap",

        paddingVertical: SPACING.sm,
    },

    calendarDay: {
        width: "100%",

        textAlign: "center",

        paddingVertical: 7,

        color: COLORS.text,
    },

    calendarDayActive: {
        color: COLORS.accent,

        fontWeight: "700",
    },


    eventsContainer: {
        backgroundColor: COLORS.primary,

        borderRadius: RADIUS.md,

        padding: SPACING.md,
    },

    eventsDate: {
        color: COLORS.textLight,

        fontSize: FONT_SIZE.medium,
        fontWeight: "600",

        marginBottom: SPACING.md,
    },

    eventCard: {
        backgroundColor: COLORS.surface,

        borderRadius: RADIUS.md,

        padding: SPACING.sm,

        marginBottom: SPACING.sm,
    },

    eventTime: {
        color: COLORS.text,

        fontSize: FONT_SIZE.normal,
        fontWeight: "700",
    },

    eventText: {
        color: COLORS.text,

        fontSize: FONT_SIZE.small,

        marginTop: 2,
    },


    trackerList: {
        padding: SPACING.md,
    },

    trackerCard: {
        backgroundColor: COLORS.surface,

        borderRadius: RADIUS.md,

        padding: SPACING.md,
        marginBottom: SPACING.md,

        borderWidth: 1,
        borderColor: COLORS.border,
    },

    trackerHeader: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
    },

    trackerExercise: {
        color: COLORS.text,

        fontSize: FONT_SIZE.medium,
        fontWeight: "700",
    },

    trackerValue: {
        color: COLORS.text,

        fontSize: FONT_SIZE.large,
        fontWeight: "700",

        marginVertical: SPACING.xs,
    },

    trackerDate: {
        color: COLORS.textSecondary,

        fontSize: FONT_SIZE.small,
    },

    trackerActions: {
        flexDirection: "row",

        gap: SPACING.sm,
    },

    addResultButton: {
        alignSelf: "flex-end",

        backgroundColor: COLORS.accent,

        paddingVertical: 10,
        paddingHorizontal: SPACING.md,

        borderRadius: RADIUS.sm,

        margin: SPACING.md,
    },


    title: {
        color: COLORS.text,

        fontSize: FONT_SIZE.title,
        fontWeight: "700",

        marginBottom: SPACING.md,
    },

    text: {
        color: COLORS.text,

        fontSize: FONT_SIZE.normal,
    },

    secondaryText: {
        color: COLORS.textSecondary,

        fontSize: FONT_SIZE.small,
    },

    row: {
        flexDirection: "row",
        alignItems: "center",
    },

    rowBetween: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    center: {
        alignItems: "center",
        justifyContent: "center",
    },

    errorText: {
        color: COLORS.danger,

        fontSize: FONT_SIZE.small,

        marginTop: SPACING.xs,
    },
});