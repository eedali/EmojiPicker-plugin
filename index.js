const { React, useAppStore, KoBarExtensions } = window;
const { useState, useEffect, useMemo } = React;
const e = React.createElement;

const PLUGIN_ID = 'kobar-emoji-picker';

const EmojiPanel = ({ onClose, anchorRect }) => {
    const [emojis, setEmojis] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);

    const edgePosition = useAppStore(state => state.edgePosition);
    const orientation = useAppStore(state => state.orientation);
    const screenBounds = useAppStore(state => state.screenBounds) || { height: 800, width: 1200 };
    const sidebarPosition = useAppStore(state => state.sidebarPosition);
    const language = useAppStore(state => state.language);

    const TRANSLATIONS = {
        en: {
            name: "Emoji Picker",
            searchPlaceholder: "Search emojis...",
            loading: "Loading emojis...",
            noResults: "No results found.",
            copied: "Emoji Copied"
        },
        tr: {
            name: "Emoji Seçici",
            searchPlaceholder: "Emoji ara...",
            loading: "Emojiler yükleniyor...",
            noResults: "Sonuç bulunamadı.",
            copied: "Emoji Kopyalandı"
        },
        de: {
            name: "Emoji Auswahl",
            searchPlaceholder: "Emojis suchen...",
            loading: "Emojis werden geladen...",
            noResults: "Keine Ergebnisse gefunden.",
            copied: "Emoji kopiert"
        },
        ar: {
            name: "منتقي الرموز التعبيرية",
            searchPlaceholder: "البحث عن رموز تعبيرية...",
            loading: "جاري تحميل الرموز التعبيرية...",
            noResults: "لم يتم العثور على نتائج.",
            copied: "تم نسخ الرمز التعبيري"
        },
        zh: {
            name: "表情符号选择器",
            searchPlaceholder: "搜索表情符号...",
            loading: "加载表情符号中...",
            noResults: "未找到结果。",
            copied: "已复制表情符号"
        },
        fr: {
            name: "Sélecteur d'Émojis",
            searchPlaceholder: "Rechercher des émojis...",
            loading: "Chargement des émojis...",
            noResults: "Aucun résultat trouvé.",
            copied: "Émoji copié"
        },
        hi: {
            name: "इमोजी पिकर",
            searchPlaceholder: "इमोजी खोजें...",
            loading: "इमोजी लोड हो रहे हैं...",
            noResults: "कोई परिणाम नहीं मिला।",
            copied: "इमोजी कॉपी किया गया"
        },
        es: {
            name: "Selector de Emojis",
            searchPlaceholder: "Buscar emojis...",
            loading: "Cargando emojis...",
            noResults: "No se encontraron resultados.",
            copied: "Emoji copiado"
        },
        ja: {
            name: "絵文字ピッカー",
            searchPlaceholder: "絵文字を検索...",
            loading: "絵文字を読み込み中...",
            noResults: "結果が見つかりません。",
            copied: "絵文字をコピーしました"
        },
        ru: {
            name: "Выбор Эмодзи",
            searchPlaceholder: "Поиск эмодзи...",
            loading: "Загрузка эмодзи...",
            noResults: "Ничего не найдено.",
            copied: "Эмодзи скопирован"
        }
    };

    const t = (key, fallback) => {
        const langDict = TRANSLATIONS[language] || TRANSLATIONS['en'];
        return langDict[key] || fallback;
    };

    useEffect(() => {
        // Fetch standard emojis
        fetch('https://unpkg.com/emoji.json@14.0.0/emoji.json')
            .then(res => res.json())
            .then(data => {
                setEmojis(data);
                setLoading(false);
            })
            .catch(err => {
                console.error('Failed to load emojis:', err);
                setLoading(false);
            });
    }, []);

    const filteredEmojis = useMemo(() => {
        let results = emojis;
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            results = emojis.filter(em => {
                return (em.name && em.name.toLowerCase().includes(q)) ||
                    (em.group && em.group.toLowerCase().includes(q));
            });
        }
        return results.slice(0, 200);
    }, [emojis, searchQuery]);

    const handleCopy = (char) => {
        if (window.api && window.api.writeToClipboard) {
            window.api.writeToClipboard({ type: 'text', content: char });
        } else {
            navigator.clipboard.writeText(char);
        }
        setToast(t('copied', 'Emoji Copied'));
        setTimeout(() => setToast(null), 2000);
    };

    // Panel styling and positioning
    const width = 340;
    const height = 480;

    const getPopupStyle = () => {
        const style = {
            position: 'absolute',
            zIndex: 99999,
            width: `${width}px`,
            height: `${height}px`,
            overflow: 'hidden',
            backgroundColor: 'var(--theme-surface)'
        };

        const offsetTop = sidebarPosition ? sidebarPosition.y : 0;

        if (orientation === 'horizontal') {
            style.left = '50%';
            style.transform = 'translateX(-50%)';
            if (edgePosition === 'top') {
                style.top = '100%';
                style.marginTop = '12px';
            } else {
                style.bottom = '100%';
                style.marginBottom = '12px';
            }
        } else {
            // vertical
            let topPos = anchorRect ? (anchorRect.top - offsetTop) - 20 : 0;

            if (topPos + height > screenBounds.height) {
                topPos = screenBounds.height - height - 20;
            }
            if (topPos < 20) topPos = 20;

            style.top = `${topPos}px`;

            if (edgePosition === 'left') {
                style.left = '100%';
                style.marginLeft = '12px';
            } else {
                style.right = '100%';
                style.marginRight = '12px';
            }
        }
        return style;
    };

    return e('div', {
        className: 'backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl flex flex-col pointer-events-auto animate-in fade-in zoom-in duration-200',
        style: getPopupStyle()
    },
        // Header
        e('div', { className: 'flex items-center justify-between px-4 py-3 border-b border-white/5 bg-white/5' },
            e('div', { className: 'flex items-center gap-2' },
                e('span', { className: 'material-symbols-outlined text-primary text-xl' }, 'emoji_emotions'),
                e('span', { className: 'text-sm font-semibold text-slate-200' }, t('name', 'Emoji Picker'))
            ),
            e('button', {
                onClick: onClose,
                className: 'w-6 h-6 flex items-center justify-center rounded-full hover:bg-white/10 text-slate-400 transition-colors'
            },
                e('span', { className: 'material-symbols-outlined text-[16px]' }, 'close')
            )
        ),

        // Search
        e('div', { className: 'px-4 py-3 flex flex-col gap-3 border-b border-white/5 relative' },
            e('div', { className: 'relative flex items-center' },
                e('span', { className: 'material-symbols-outlined absolute left-3 text-slate-500 text-[18px]' }, 'search'),
                e('input', {
                    type: 'text',
                    value: searchQuery,
                    onChange: (ev) => setSearchQuery(ev.target.value),
                    placeholder: t('searchPlaceholder', 'Search emojis...'),
                    className: 'w-full bg-black/30 border border-white/10 rounded-xl py-2 pl-9 pr-3 text-sm text-slate-200 focus:outline-none focus:border-primary transition-colors'
                })
            )
        ),

        // Emoji Grid
        e('div', { className: 'flex-1 overflow-y-auto p-3 overflow-x-hidden kobar-scrollbar relative' },
            loading ? (
                e('div', { className: 'flex h-full items-center justify-center text-slate-500 text-sm' }, t('loading', 'Loading emojis...'))
            ) : filteredEmojis.length === 0 ? (
                e('div', { className: 'flex h-full items-center justify-center text-slate-500 text-sm' }, t('noResults', 'No results found.'))
            ) : (
                e('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px' } },
                    filteredEmojis.map((emoji, idx) => {
                        // Fix for Windows legacy text emojis (e.g. smiling face, skull).
                        // If the character is length 1, it's a BMP character and usually renders as black text line-art.
                        // Appending Variation Selector-16 (\uFE0F) forces it to render as a color emoji.
                        const displayChar = (emoji.char.length === 1 && !emoji.char.includes('\uFE0F'))
                            ? emoji.char + '\uFE0F'
                            : emoji.char;

                        return e('button', {
                            key: idx,
                            onClick: () => handleCopy(displayChar),
                            className: 'aspect-square text-[28px] hover:bg-white/10 rounded-xl transition-all flex items-center justify-center',
                            style: { fontFamily: '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif' },
                            title: emoji.name
                        }, displayChar);
                    })
                )
            )
        ),

        // Toast Notification (Moved outside the scrollable area)
        toast && e('div', {
            className: 'absolute bottom-4 left-1/2 -translate-x-1/2 bg-primary text-black px-4 py-2 rounded-full text-xs font-semibold shadow-xl transition-all z-50'
        }, toast)
    );
};

// Register the Sidebar Button
KoBarExtensions.registerSidebarButton({
    id: PLUGIN_ID,
    icon: 'emoji_emotions',
    label: 'Emoji Picker',
    onClick: (e, anchorRect) => {
        const state = useAppStore.getState();
        if (state.activeExtensionPanelId === PLUGIN_ID) {
            useAppStore.setState({ activeExtensionPanelId: null });
        } else {
            useAppStore.setState({
                activeExtensionAnchorRect: anchorRect,
                activeExtensionPanelId: PLUGIN_ID
            });
        }
    }
});

// Register the Panel
KoBarExtensions.registerPanel(PLUGIN_ID, {
    id: PLUGIN_ID,
    render: (props) => e(EmojiPanel, props)
});
