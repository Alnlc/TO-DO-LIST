import { StyleSheet, Dimensions } from "react-native";
import { themas } from "../../global/themes";

export const style = StyleSheet.create({
    container: {
        width: Dimensions.get('window').width,
        height: Dimensions.get('window').height,
        backgroundColor: themas.Colors.blackTransparent,
        position: 'absolute',
        zIndex: 999,
        justifyContent: 'center',
        alignItems: 'center',
    }
});
