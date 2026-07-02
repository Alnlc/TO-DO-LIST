declare module '*.png' {
    const value: any;
    export default value;
}

interface AuthContextType {
    taskList: Array<PropCard>;
    onOpen: () => void;
    handleEdit: (item: PropCard) => void;
    handleDelete: (item: PropCard) => void;
    taskListBackup: Array<PropCard>;
    filter: (t: string) => void;
}

type PropCard = {
    description: string;
    flag: PropFlags;
    item: number;
    timeLimit: string;
    title: string;
};

type PropFlags = 'urgente' | 'opcional';
