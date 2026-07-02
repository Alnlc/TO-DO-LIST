import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { themas } from "../global/themes";
import { Flag } from "../components/Flag";
import { Input } from "../components/Input";
import { Modalize } from 'react-native-modalize';
import { MaterialIcons, AntDesign } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CustomDateTimePicker from "../components/CustomDateTimePicker";
import { TouchableOpacity, Text, View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { Loading } from "../components/Loading";

export const AuthContextList: any = createContext({});

const flags = [
    { caption: 'urgente', color: themas.Colors.red },
    { caption: 'opcional', color: themas.Colors.blueLigth }
];

export const AuthProviderList = (props: { children: React.ReactNode }) => {
    const modalizeRef = useRef<Modalize>(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [selectedFlag, setSelectedFlag] = useState<string>('urgente');
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [selectedTime, setSelectedTime] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);
    const [taskList, setTaskList] = useState<PropCard[]>([]);
    const [taskListBackup, setTaskListBackup] = useState<PropCard[]>([]);
    const [item, setItem] = useState(0);
    const [loading, setLoading] = useState(false);

    const resetForm = useCallback(() => {
        setTitle('');
        setDescription('');
        setSelectedFlag('urgente');
        setItem(0);
        setSelectedDate(new Date());
        setSelectedTime(new Date());
    }, []);

    const onOpen = useCallback(() => {
        modalizeRef.current?.open();
    }, []);

    const onClose = useCallback(() => {
        modalizeRef.current?.close();
    }, []);

    useEffect(() => {
        get_taskList();
    }, []);

    const handleDateChange = useCallback((date: Date) => {
        setSelectedDate(date);
    }, []);

    const handleTimeChange = useCallback((date: Date) => {
        setSelectedTime(date);
    }, []);

    const handleSave = useCallback(async () => {
        if (!title.trim()) {
            Alert.alert('Atenção', 'Informe o título da tarefa!');
            return;
        }

        const newItem: PropCard = {
            item: item !== 0 ? item : Date.now(),
            title: title.trim(),
            description: description.trim(),
            flag: selectedFlag as PropFlags,
            timeLimit: new Date(
                selectedDate.getFullYear(),
                selectedDate.getMonth(),
                selectedDate.getDate(),
                selectedTime.getHours(),
                selectedTime.getMinutes()
            ).toISOString()
        };

        try {
            setLoading(true);
            const storedData = await AsyncStorage.getItem('taskList');
            let currentTaskList: PropCard[] = storedData ? JSON.parse(storedData) : [];

            // Verifica se o item já existe no array
            const itemIndex = currentTaskList.findIndex((task) => task.item === newItem.item);

            if (itemIndex >= 0) {
                // Substitui o item existente pelo novo
                currentTaskList[itemIndex] = newItem;
            } else {
                // Adiciona o novo item ao array
                currentTaskList.push(newItem);
            }

            await AsyncStorage.setItem('taskList', JSON.stringify(currentTaskList));

            // Use spread para criar novos arrays (imutabilidade)
            const updatedList = [...currentTaskList];
            setTaskList(updatedList);
            setTaskListBackup(updatedList);

            // Só fecha e reseta após sucesso
            onClose();
            resetForm();
        } catch (error) {
            console.error("Erro ao salvar o item:", error);
            Alert.alert('Erro', 'Não foi possível salvar a tarefa.');
        } finally {
            setLoading(false);
        }
    }, [title, description, selectedFlag, selectedDate, selectedTime, item, onClose, resetForm]);

    const filter = useCallback((t: string) => {
        if (t) {
            const searchTerm = t.trim().toLowerCase();
            const campos = ['title', 'description'] as const;

            const filteredArr = taskListBackup.filter((currentItem) => {
                for (const campo of campos) {
                    const value = currentItem[campo];
                    if (typeof value === 'string' && value.trim().toLowerCase().includes(searchTerm)) {
                        return true;
                    }
                }
                return false;
            });

            setTaskList(filteredArr);
        } else {
            // Quando limpar a busca, restaurar a lista completa
            setTaskList([...taskListBackup]);
        }
    }, [taskListBackup]);

    const handleEdit = useCallback((itemToEdit: PropCard) => {
        setTitle(itemToEdit.title);
        setDescription(itemToEdit.description);
        setSelectedFlag(itemToEdit.flag);
        setItem(itemToEdit.item);

        const timeLimit = new Date(itemToEdit.timeLimit);
        setSelectedDate(timeLimit);
        setSelectedTime(timeLimit);

        onOpen();
    }, [onOpen]);

    const handleDelete = useCallback(async (itemToDelete: PropCard) => {
        try {
            setLoading(true);
            const storedData = await AsyncStorage.getItem('taskList');
            const currentTaskList: PropCard[] = storedData ? JSON.parse(storedData) : [];

            const updatedTaskList = currentTaskList.filter(currentItem => currentItem.item !== itemToDelete.item);

            await AsyncStorage.setItem('taskList', JSON.stringify(updatedTaskList));
            setTaskList([...updatedTaskList]);
            setTaskListBackup([...updatedTaskList]);
        } catch (error) {
            console.error("Erro ao excluir o item:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    async function get_taskList() {
        try {
            setLoading(true);
            const storedData = await AsyncStorage.getItem('taskList');
            const currentTaskList: PropCard[] = storedData ? JSON.parse(storedData) : [];
            setTaskList(currentTaskList);
            setTaskListBackup(currentTaskList);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    }

    const _renderFlags = () => {
        return flags.map((flagItem, index) => (
            <TouchableOpacity
                key={index}
                onPress={() => setSelectedFlag(flagItem.caption)}
                hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
            >
                <Flag
                    caption={flagItem.caption}
                    color={flagItem.color}
                    selected={flagItem.caption === selectedFlag}
                />
            </TouchableOpacity>
        ));
    };

    const handleModalClose = useCallback(() => {
        onClose();
        resetForm();
    }, [onClose, resetForm]);

    const _container = () => {
        return (
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                keyboardVerticalOffset={Platform.OS === "ios" ? 40 : 0}
            >
                <ScrollView
                    contentContainerStyle={{ flexGrow: 1, paddingBottom: 30 }}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.header}>
                        <TouchableOpacity
                            onPress={handleModalClose}
                            style={styles.headerButton}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <MaterialIcons name="close" size={28} />
                        </TouchableOpacity>
                        <Text style={styles.title}>{item !== 0 ? 'Editar tarefa' : 'Criar tarefa'}</Text>
                        <TouchableOpacity
                            onPress={handleSave}
                            style={styles.headerButton}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <AntDesign name="check" size={28} />
                        </TouchableOpacity>
                    </View>
                    <View style={styles.content}>
                        <Input
                            title="Título:"
                            labelStyle={styles.label}
                            value={title}
                            onChangeText={setTitle}
                        />
                        <Input
                            title="Descrição:"
                            numberOfLines={5}
                            height={100}
                            multiline
                            labelStyle={styles.label}
                            textAlignVertical="top"
                            value={description}
                            onChangeText={setDescription}
                        />
                        <View style={styles.dateTimeRow}>
                            <TouchableOpacity
                                onPress={() => setShowDatePicker(true)}
                                style={styles.datePickerButton}
                                activeOpacity={0.7}
                            >
                                <View pointerEvents="none">
                                    <Input
                                        title="Data limite:"
                                        labelStyle={styles.label}
                                        editable={false}
                                        value={selectedDate.toLocaleDateString('pt-BR')}
                                    />
                                </View>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => setShowTimePicker(true)}
                                style={styles.timePickerButton}
                                activeOpacity={0.7}
                            >
                                <View pointerEvents="none">
                                    <Input
                                        title="Hora limite:"
                                        labelStyle={styles.label}
                                        editable={false}
                                        value={selectedTime.toLocaleTimeString('pt-BR', {
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    />
                                </View>
                            </TouchableOpacity>
                        </View>

                        <CustomDateTimePicker
                            type='date'
                            onDateChange={handleDateChange}
                            show={showDatePicker}
                            setShow={setShowDatePicker}
                        />
                        <CustomDateTimePicker
                            type='time'
                            onDateChange={handleTimeChange}
                            show={showTimePicker}
                            setShow={setShowTimePicker}
                        />

                        <View style={styles.containerFlag}>
                            <Text style={styles.flag}>Flags:</Text>
                            <View style={styles.flagRow}>
                                {_renderFlags()}
                            </View>
                        </View>

                        <TouchableOpacity
                            onPress={handleSave}
                            style={styles.saveButton}
                            activeOpacity={0.7}
                        >
                            <AntDesign name="check" size={22} color="#FFF" />
                            <Text style={styles.saveButtonText}>Salvar</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        );
    };

    return (
        <AuthContextList.Provider value={{ onOpen, taskList, handleEdit, handleDelete, taskListBackup, filter }}>
            <Loading loading={loading} />
            {props.children}
            <Modalize
                ref={modalizeRef}
                adjustToContentHeight={true}
                onClosed={resetForm}
                closeOnOverlayTap={true}
                handlePosition="inside"
                handleStyle={{ backgroundColor: themas.Colors.lightGray }}
            >
                {_container()}
            </Modalize>
        </AuthContextList.Provider>
    );
};

export const styles = StyleSheet.create({
    container: {
        width: '100%',
    },
    header: {
        width: '100%',
        height: 56,
        paddingHorizontal: 20,
        flexDirection: 'row',
        marginTop: 16,
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerButton: {
        width: 48,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 24,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold'
    },
    content: {
        width: '100%',
        paddingHorizontal: 20
    },
    label: {
        fontWeight: 'bold',
        color: '#000'
    },
    dateTimeRow: {
        width: '100%',
        flexDirection: 'row',
        gap: 12,
    },
    datePickerButton: {
        flex: 1.6,
    },
    timePickerButton: {
        flex: 1,
    },
    containerFlag: {
        width: '100%',
        padding: 10,
        marginTop: 6,
    },
    flag: {
        fontSize: 14,
        fontWeight: 'bold'
    },
    flagRow: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 10,
    },
    saveButton: {
        width: '100%',
        height: 52,
        backgroundColor: themas.Colors.primary,
        borderRadius: 26,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginTop: 24,
    },
    saveButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export const useAuth = () => useContext(AuthContextList);
