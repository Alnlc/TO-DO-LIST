import { StyleSheet } from "react-native";
import { themas } from "../../global/themes";

export const style = StyleSheet.create({
    boxInput: {
        width: '100%',
        height: 40,
        borderWidth: 1,
        borderRadius: 40,
        borderColor: themas.Colors.lightGray,
        backgroundColor: themas.Colors.bgScreen,
        marginTop: 10,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 30
    },
    input: {
        height: '100%',
        width: '100%',
        borderRadius: 40,
    },
    Button: {
        width: 56,
        height: 56,
        alignItems: 'center',
        justifyContent: 'center',
    },
    Icon: {},
    titleInput: {
        marginLeft: 5,
        color: themas.Colors.gray,
        marginTop: 20
    }
});
