
import type { ExtensionFilter } from '../types/extension';
import './Header.scss';

interface HeaderProps {
    activeBtnName: ExtensionFilter;
    onBtnLinkHandler: (name: ExtensionFilter) => void;
}

const btnsNames: ExtensionFilter[] = ['All', 'Active', 'Inactive'];

function Header({ activeBtnName, onBtnLinkHandler }: HeaderProps) {
    return (
        <header className="header">
            <h1 className="title">Extensions List</h1>

            <nav className="nav">
                {btnsNames.map((name) => (
                    <button
                        key={name}
                        className={`link ${activeBtnName === name ? 'activeBtn' : ''}`}
                        onClick={() => onBtnLinkHandler(name)}
                    >
                        {name}
                    </button>
                ))}
            </nav>
        </header>
    );
}

export default Header;
