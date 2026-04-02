import { useEffect, useState } from 'react';
import './App.css';
import EmojiList from "./components/EmojiList";

export default function App() {
    const [emojis, setEmojis] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchInput, setSearchInput] = useState("");

    // Функция для поиска эмодзи
    async function fetchEmojis(query = "") {
        setIsLoading(true);

        try {
            // Формируем URL с параметром поиска
            let url = "http://localhost:3001/api/emojis";
            if (query.trim()) {
                url += `?q=${encodeURIComponent(query)}`;
            }

            const response = await fetch(url);
            const data = await response.json();

            if (data.success) {
                setEmojis(data.data);
            } else {
                console.error("API вернул ошибку");
                setEmojis([]);
            }
        } catch (error) {
            console.error("Ошибка при загрузке эмодзи:", error);
            setEmojis([]);
        } finally {
            setIsLoading(false);
        }
    }

    // Загружаем эмодзи при первом рендере и при изменении поискового запроса
    useEffect(() => {
        fetchEmojis(searchQuery);
    }, [searchQuery]);

    // Обработчик поиска
    const handleSearch = () => {
        setSearchQuery(searchInput);
    };

    // Обработчик сброса поиска
    const handleReset = () => {
        setSearchInput("");
        setSearchQuery("");
    };

    // Обработчик нажатия Enter
    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    return (
        <>
            <header>
                <h1>Emoji Finder</h1>
                <p>Find emoji by keywords</p>

                <div className="search-container">
                    <input
                        type="text"
                        placeholder="Поиск... Например: happy, love, smiley, party..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                    />

                    <button onClick={handleSearch} className="search-btn">
                        Найти
                    </button>
                    {searchQuery && (
                        <button onClick={handleReset} className="reset-btn">
                            Сбросить
                        </button>
                    )}
                </div>
            </header>

            {isLoading && (
                <div className="loading">
                    <span>Загрузка...</span>
                </div>
            )}

            {!isLoading && emojis.length === 0 && searchQuery && (
                <div className="no-results">
                    <p>😕 Эмодзи по запросу "{searchQuery}" не найдены</p>
                    <p>Попробуйте другие ключевые слова: happy, love, smiley, cry, laugh, heart и т.д.</p>
                </div>
            )}

            {!isLoading && <EmojiList emojis={emojis} />}
        </>
    );
}