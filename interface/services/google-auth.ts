import {
    GoogleOneTapSignIn,
    isNoSavedCredentialFoundResponse,
    isSuccessResponse,
    isErrorWithCode,
    statusCodes,
    isCancelledResponse
} from "react-native-nitro-google-signin";

GoogleOneTapSignIn.configure({
    webClientId: "251735131757-shlrcc5rng3bgffiotnnsloo52o5l5bf.apps.googleusercontent.com",
    offlineAccess: false,
})

export async function UserSignIn(): Promise<string | null> {
    try {
        await GoogleOneTapSignIn.checkPlayServices();
        let response = await GoogleOneTapSignIn.signIn();

        if (isNoSavedCredentialFoundResponse(response)) {
            response = await GoogleOneTapSignIn.presentExplicitSignIn();
        }

        if (isSuccessResponse(response)) {
            const { idToken } = response.data

            console.log("ID Token received:", Boolean(idToken));

            if (typeof idToken !== "string" || !idToken.trim()) {
                throw new Error("Invalid Google ID Token")
            }

            return idToken
        }

        return null;

    } catch (error) {
        if (isErrorWithCode(error)) {
            switch (error.code) {
                case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
                    console.error("Google Play Services unavailable");
                    break;

                case statusCodes.ONE_TAP_START_FAILED:
                    console.error("Failed to start Google One Tap Sign-In");
                    break;

                case statusCodes.IN_PROGRESS:
                    console.error("Google authentication is already in progress");
                    break;

                case statusCodes.SIGN_IN_REQUIRED:
                    console.error("Google Sign-In is required");
                    break;

                default:
                    console.error("Unhandled Google error:", error.code);
                    break;
            }
        }

        throw error;

    }
}

export async function UserSignOut(): Promise<void> {
    await GoogleOneTapSignIn.signOut();
}