
import { useState, useEffect } from 'react';
import Header from '../header/Header'
import ExtensionElement from '../extensionElement/ExtensionElement';
import {
    isChromeExtensionAvailable,
    getInstalledExtensions,
    setExtensionEnabled
} from '../services/chromeExtensions';
import type {
    BrowserExtension,
    ExtensionFilter,
    ExtensionMode
} from '../types/extension';
import './ExtensionsList.scss';

function ExtensionsList() {
    const [activeBtnName, setActiveBtnName] =
        useState<ExtensionFilter>('All');

    const [extensions, setExtensions] =
        useState<BrowserExtension[]>([]);

    const [mode, setMode] = useState<ExtensionMode>('demo');

    useEffect(() => {
        let cancelled = false;

        const loadExtensions = async () => {
            if (isChromeExtensionAvailable()) {
                try {
                    const data = await getInstalledExtensions();

                    if (cancelled) return;

                    setExtensions(data);
                    setMode('live');
                    return;
                } catch (error) {
                    console.error('Chrome connection failed:', error);
                }
            }

            try {
                const response = await fetch(
                    `${import.meta.env.BASE_URL}data.json`
                );

                if (!response.ok) {
                    throw new Error('Failed to load demo data');
                }

                const data: Omit<BrowserExtension, 'id' | 'version' | 'mayDisable'>[] =
                    await response.json();

                if (cancelled) return;

                setExtensions(
                    data.map((extension, index) => ({
                        ...extension,
                        id: `demo-${index}`,
                        version: '1.0.0',
                        mayDisable: true
                    }))
                );

                setMode('demo');
            } catch (error) {
                console.error('Failed to load extensions:', error);
            }
        };

        loadExtensions();

        return () => {
            cancelled = true;
        };
    }, []);

    const onBtnLinkHandler = (name: ExtensionFilter) => {
        setActiveBtnName(name);
    };

    const filteredData = extensions.filter((extension) => {
        if (activeBtnName === 'Active') return extension.isActive;
        if (activeBtnName === 'Inactive') return !extension.isActive;

        return true;
    });

    const removeExtensionHandler = (name: string) => {
        if (mode === 'live') {
            alert('Extension removal is not implemented yet.');
            return;
        }

        const confirmed = window.confirm(
            'Are you sure you want to remove this extension?'
        );

        if (!confirmed) return;

        setExtensions((prev) =>
            prev.filter((extension) => extension.name !== name)
        );
    };

    const clickActiveBtnHandler = async (id: string) => {
        const extension = extensions.find((item) => item.id === id);

        if (!extension || !extension.mayDisable) return;

        const newEnabledState = !extension.isActive;

        if (mode === 'demo') {
            setExtensions((prev) =>
                prev.map((item) =>
                    item.id === id
                        ? { ...item, isActive: newEnabledState }
                        : item
                )
            );
            return;
        }

        try {
            await setExtensionEnabled(id, newEnabledState);

            const updatedExtensions = await getInstalledExtensions();

            setExtensions(updatedExtensions);
        } catch (error) {
            console.error('Failed to change extension status:', error);
            alert(
                error instanceof Error
                    ? error.message
                    : 'Failed to update extension'
            );
        }
    };

    return (
        <section>
            <Header
                activeBtnName={activeBtnName}
                onBtnLinkHandler={onBtnLinkHandler}
            />

            {mode === 'live' && (
                <p className="connectionStatus">
                    Connected to Chrome · Live extensions
                </p>
            )}

            <section className="extensionsList">
                {filteredData.map((extension) => (
                    <ExtensionElement
                        key={extension.id}
                        id={extension.id}
                        logo={extension.logo}
                        name={extension.name}
                        description={extension.description}
                        isActive={extension.isActive}
                        mayDisable={extension.mayDisable}
                        removeExtensionHandler={removeExtensionHandler}
                        clickActiveBtnHandler={clickActiveBtnHandler}
                    />
                ))}
            </section>
        </section>
    );
}

export default ExtensionsList;
