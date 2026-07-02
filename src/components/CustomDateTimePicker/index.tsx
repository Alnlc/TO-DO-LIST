import React, { useCallback } from 'react';
import { View, Modal, Platform, TouchableOpacity, Text } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { style } from './styles';

type Props = {
    type: 'date' | 'time';
    onDateChange: (date: Date) => void;
    show: boolean;
    setShow: (show: boolean) => void;
};

const CustomDateTimePicker = ({ type, onDateChange, show, setShow }: Props) => {
    const [date, setDate] = React.useState(new Date());

    const onChange = useCallback((event: DateTimePickerEvent, selectedDate?: Date) => {
        // Handle dismissal (user pressed back/cancel)
        if (event.type === 'dismissed') {
            setShow(false);
            return;
        }

        const currentDate = selectedDate || date;
        setDate(currentDate);
        onDateChange(currentDate);

        // On Android the native dialog auto-closes
        if (Platform.OS === 'android') {
            setShow(false);
        }
    }, [date, onDateChange, setShow]);

    const handleConfirm = useCallback(() => {
        onDateChange(date);
        setShow(false);
    }, [date, onDateChange, setShow]);

    if (!show) return null;

    // Android: render DateTimePicker directly — it already shows as a native dialog
    if (Platform.OS === 'android') {
        return (
            <DateTimePicker
                testID="dateTimePicker"
                value={date}
                mode={type}
                is24Hour={true}
                display="default"
                onChange={onChange}
                themeVariant="light"
            />
        );
    }

    // iOS: wrap in a Modal for inline picker experience
    return (
        <Modal
            transparent={true}
            animationType="fade"
            visible={show}
            onRequestClose={() => setShow(false)}
        >
            <View style={style.modalOverlay}>
                <View style={style.container}>
                    <DateTimePicker
                        testID="dateTimePicker"
                        value={date}
                        mode={type}
                        display="inline"
                        onChange={onChange}
                        themeVariant="light"
                    />
                    <TouchableOpacity
                        onPress={handleConfirm}
                        style={style.confirmButton}
                        activeOpacity={0.7}
                    >
                        <Text style={style.confirmButtonText}>Confirmar</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

export default React.memo(CustomDateTimePicker);
