import './ExtensionElement.scss';

interface ExtensionElementProps {
    id: string;
    logo: string;
    name: string;
    description: string;
    isActive: boolean;
    mayDisable?: boolean;
    removeExtensionHandler: (name: string) => void;
    clickActiveBtnHandler: (id: string) => void;
}

function ExtensionElement({
    id,
    logo,
    name,
    description,
    isActive,
    mayDisable,
    removeExtensionHandler,
    clickActiveBtnHandler
}: ExtensionElementProps) {

    const logoSrc = logo
        ? /^(https?:|chrome-extension:|data:)/.test(logo)
            ? logo
            : `${import.meta.env.BASE_URL}${logo.replace(/^\.?\//, '')}`
        : null;

    return (
        <section className="extensionElement">
            <div className="info">
                {logoSrc && (
                    <img src={logoSrc} alt={name} />
                )}

                <div className="text">
                    <h2>{name}</h2>
                    <p>{description}</p>
                </div>
            </div>

            <div className="buttons">
                <button
                    className="removeBtn"
                    onClick={() => removeExtensionHandler(name)}
                >
                    Remove
                </button>

                <label className="switch">
                    <input
                        type="checkbox"
                        checked={isActive}
                        disabled={mayDisable === false}
                        onChange={() => clickActiveBtnHandler(id)}
                    />
                    <span className="slider"></span>
                </label>
            </div>
        </section>
    );
}

export default ExtensionElement;