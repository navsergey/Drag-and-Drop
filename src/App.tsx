import './App.css'
import {useState} from "react";

interface ICard {
    id: number;
    order: number;
    text: string;
}

function App() {

    const [cardList, setCardList] = useState<ICard[]>([
        {id: 1, order: 2, text: 'Карточка 1'},
        {id: 2, order: 3, text: 'Карточка 2'},
        {id: 3, order: 4, text: 'Карточка 3'},
        {id: 4, order: 1, text: 'Карточка 4'},
    ])

    const [currentCard, setCurrentCard] = useState<ICard>({id: 1, order: 2, text: 'Карточка 1'});

    const sortCardList = (cardList: ICard[]) => [...cardList].sort((a, b) => a.order - b.order);

    function handleDragStart(e: React.DragEvent<HTMLDivElement>, card: ICard) {
        e.currentTarget.style.backgroundColor = 'yellow';
        setCurrentCard(card);
    }

    function handleDragLeave(e: React.DragEvent<HTMLDivElement>) {
        e.currentTarget.style.backgroundColor = 'white';
    }

    function handleDragEnd(e: React.DragEvent<HTMLDivElement>) {
        e.currentTarget.style.backgroundColor = 'red';
    }

    function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
        e.preventDefault();
        e.currentTarget.style.backgroundColor = 'lightgray';
    }

    function handleDrop(e: React.DragEvent<HTMLDivElement>, card: ICard) {
        e.preventDefault();
        setCardList(cardList.map(c => {
            if (c.id === card.id) {
                return {...c, order: currentCard.order};
            }
            if (c.id === currentCard.id) {
                return {...c, order: card.order};
            }
            return c;
        }))
        e.currentTarget.style.backgroundColor = 'green';
    }

    return (
        <>
            <div className="app">
                {sortCardList(cardList).map(card =>
                    <div className="card"
                         key={card.id}
                         onDragStart={(e) => handleDragStart(e, card)} //срабатывает один раз в момент, когда пользователь начал перетаскивать элемент
                         onDragLeave={(e) => handleDragLeave(e)} //срабатывает, когда перетаскиваемый элемент покинул границы зоны сброса(СВОЮ)
                         onDragEnd={(e) => handleDragEnd(e)} // срабатывает в самом конце, когда пользователь отпустил кнопку мыши
                         onDragOver={(e) => handleDragOver(e)} //срабатывает постоянно, пока курсор с перетаскиваемым объектом находится над зоной сброса(это все элементы с onDragOver)
                         onDrop={(e) => handleDrop(e, card)} //срабатывает в момент сброса
                         draggable={true}
                    >
                        {card.text}
                    </div>)}
            </div>
        </>
    )
}

export default App
