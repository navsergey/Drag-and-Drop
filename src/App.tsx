import './App.css'
import {useState, type DragEvent} from 'react'

interface IItem {
    id: number
    title: string
}

interface IBoard {
    id: number
    title: string
    items: IItem[]
}

interface IDraggedItem {
    boardId: number
    itemId: number
}

const initialBoards: IBoard[] = [
    {
        id: 1,
        title: 'To Do',
        items: [
            {id: 1, title: 'Изучить React'},
            {id: 2, title: 'Написать код'},
            {id: 3, title: 'Протестировать'},
        ],
    },
    {
        id: 2,
        title: 'In Progress',
        items: [
            {id: 4, title: 'Рефакторинг'},
            {id: 5, title: 'Оптимизация'},
        ],
    },
    {
        id: 3,
        title: 'Done',
        items: [
            {id: 6, title: 'Деплой'},
            {id: 7, title: 'Документация'},
        ],
    },
]

function App() {
    const [boards, setBoards] = useState<IBoard[]>(initialBoards)
    const [draggedItem, setDraggedItem] = useState<IDraggedItem | null>(null)

    function findBoardIndex(boardId: number): number {
        return boards.findIndex(b => b.id === boardId)
    }

    function findItemIndex(board: IBoard, itemId: number): number {
        return board.items.findIndex(i => i.id === itemId)
    }

    function getDropContext(
        boards: IBoard[],
        draggedItem: IDraggedItem,
        targetBoardId: number,
        targetItemId?: number,
    ) {
        const draggedBoardIndex = findBoardIndex(draggedItem.boardId);
        const draggedBoard = boards[draggedBoardIndex];
        const draggedItemIndex = findItemIndex(draggedBoard, draggedItem.itemId);
        const draggedCard = draggedBoard.items[draggedItemIndex];

        const targetBoardIndex = findBoardIndex(targetBoardId);
        const targetBoard = boards[targetBoardIndex];
        const targetItemIndex = targetItemId !== undefined ? findItemIndex(targetBoard, targetItemId) : undefined;

        return {
            draggedBoardIndex,
            draggedBoard,
            draggedItemIndex,
            draggedCard,
            targetBoardIndex,
            targetBoard,
            targetItemIndex,
        };
    }

    function handleDragStart(boardId: number, itemId: number) {
        setDraggedItem({boardId, itemId})
    }

    function handleDragOver(e: DragEvent<HTMLDivElement>) {
        e.preventDefault();
        e.currentTarget.style.boxShadow = '0px 4px 13px gray';
    }

    function handleDragLeave(e: DragEvent<HTMLDivElement>) {
        e.currentTarget.style.boxShadow = 'none';
    }

    function handleDropOnItem(
        e: DragEvent<HTMLDivElement>,
        targetBoardId: number,
        targetItemId: number
    ) {
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.style.boxShadow = 'none';

        if (!draggedItem) return;

        const  {
            draggedBoardIndex,
            draggedItemIndex,
            targetBoardIndex,
            targetItemIndex
        } = getDropContext(boards, draggedItem, targetBoardId , targetItemId);

        if (!targetItemIndex) return

        const newBoards = boards.map((b, index) => {
            if (index === draggedBoardIndex && index === targetBoardIndex) {
                const newItems = [...b.items];
                [newItems[draggedItemIndex], newItems[targetItemIndex]] = [newItems[targetItemIndex], newItems[draggedItemIndex]];
                return {...b, items: newItems};
            }
            if (index === draggedBoardIndex) {
                const newItems = b.items.toSpliced(draggedItemIndex, 1);
                return {...b, items: newItems};
            }
            if (index === targetBoardIndex) {
                const draggedBoard = boards[draggedBoardIndex];
                const draggedCard = draggedBoard.items[draggedItemIndex];
                const newItems = b.items.toSpliced(targetItemIndex + 1, 0, draggedCard)
                return {...b, items: newItems};
            }
            return b
        })
        setBoards(newBoards);
        setDraggedItem(null);

    }

    function handleDropOnBoard(e: DragEvent<HTMLDivElement>, targetBoardId: number) {
        e.preventDefault();

        if (!draggedItem) return

        const  {
            draggedBoardIndex,
            draggedItemIndex,
            draggedCard,
            targetBoardIndex,
        } = getDropContext(boards, draggedItem, targetBoardId);

        if (draggedBoardIndex === targetBoardIndex) {
            setDraggedItem(null)
            return
        }

        const newBoards = boards.map((b, index) => {

            if (index === draggedBoardIndex) {
                const newItems = b.items.toSpliced(draggedItemIndex, 1);
                return {...b, items: newItems};
            }
            if (index === targetBoardIndex) {
                const newItems = [...b.items];
                newItems.push(draggedCard);
                return {...b, items: newItems};
            }
            return b
        })
        setBoards(newBoards);
        setDraggedItem(null);

    }

    return (
        <div className="app">
            {boards.map(board => (
                <div
                    className="board"
                    key={board.id}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={e => handleDropOnBoard(e, board.id)}
                >
                    <div className="board__title">{board.title}</div>
                    {board.items.map(item => (
                        <div
                            className="item"
                            key={item.id}
                            draggable
                            onDragStart={() => handleDragStart(board.id, item.id)}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={e => handleDropOnItem(e, board.id, item.id)}
                        >
                            {item.title}
                        </div>
                    ))}
                </div>
            ))}
        </div>
    )
}

export default App