import { StyleSheet } from "react-native";
import { themas } from "../../global/themes";

export const style = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFF',
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        color: themas.Colors.primary,
        marginBottom: 30,
    },
    logoutButton: {
        padding: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: themas.Colors.lightGray,
    }
});
