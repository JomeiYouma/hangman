// Top bar: title and page navigation. The active page's button gets the 'active' class.

const navItems = [
    { key: 'home', label: 'Terminal' },
    { key: 'settings', label: 'Config' },
    { key: 'gamemode', label: 'Protocols' },
    { key: 'contact', label: 'Operator' },
]

export const Header = ({ currentPage, onNavigate }) => {
    return (
        <header className="header">
            <h1>Cipher Breach: Hangman Protocol</h1>
            <nav>
                <ul className="nav-list">
                    {navItems.map((item) => (
                        <li key={item.key}>
                            <button
                                className={currentPage === item.key ? 'nav-btn active' : 'nav-btn'}
                                onClick={() => onNavigate(item.key)}
                            >
                                {item.label}
                            </button>
                        </li>
                    ))}
                </ul>
            </nav>
        </header>
    )
}