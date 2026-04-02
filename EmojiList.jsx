import '../App.css';

export default function EmojiList({ emojis }) {
    return (
        <div className="emoji-list">
            {emojis.map((emoji) => {
                return (
                    <div className="emoji-list-item" key={emoji.title}>
                        <span className="emoji-icon">{emoji.symbol}</span>
                        <span className="emoji-title">{emoji.title}</span>
                        <span className="emoji-keywords">{emoji.keywords}</span>
                    </div>
                );
            })}
        </div>
    )
}