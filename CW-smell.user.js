// ==UserScript==
// @name         CW smell
// @namespace    http://tampermonkey.net/
// @version      1.1.11
// @description  Меняет запахи по исходному запаху + по имени/статусу/должности.
// @author       achterstem
// @match        http*://*.catwar.net/*
// @match        http*://*.catwar.su/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=catwar.su
// @license      MIT
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_deleteValue
// @grant        GM_listValues
// @grant        GM_xmlhttpRequest
// @grant        GM_openInTab
// @grant        GM_info
// @connect      raw.githubusercontent.com
// @connect      github.com
// @run-at       document-idle
// @homepageURL  https://greasyfork.org/ru/scripts/555607-cw-smell
// @downloadURL  https://github.com/Achterstem/CW-smell/raw/refs/heads/main/CW-smell.user.js
// @updateURL    https://github.com/Achterstem/CW-smell/raw/refs/heads/main/CW-smell.user.js
// ==/UserScript==

(function () {
    "use strict";
    const STORAGE_KEY = "CUSTOM_SMELLS_DATA";
    const gmGetValueSync = (key, defaultValue) => {
        if (typeof GM_getValue === "function") {
            try {
                return GM_getValue(key, defaultValue);
            } catch (e) {}
        }
        return defaultValue;
    };
    const gmSetValueSync = (key, value) => {
        if (typeof GM_setValue === "function") {
            try {
                GM_setValue(key, value);
            } catch (e) {}
        }
    };
    const gmDeleteValueSync = (key) => {
        if (typeof GM_deleteValue === "function") {
            try {
                GM_deleteValue(key);
            } catch (e) {}
        }
    };
    const DOWNLOAD_URL =
        "https://github.com/Achterstem/CW-smell/raw/refs/heads/main/CW-smell.user.js";
    const openUrlInNewTab = (url) => {
        if (typeof GM_openInTab === "function") {
            try {
                GM_openInTab(url, {
                    active: true,
                    insert: true,
                    setParent: true,
                });
                return;
            } catch (e) {}
        }
        window.open(url, "_blank");
    };
    const isVersionNewer = (remote, local) => {
        const toParts = (v) =>
            String(v)
                .trim()
                .split(".")
                .map((n) => parseInt(n, 10) || 0);
        const remoteParts = toParts(remote);
        const localParts = toParts(local);
        const len = Math.max(remoteParts.length, localParts.length);
        for (let i = 0; i < len; i++) {
            const r = remoteParts[i] || 0;
            const l = localParts[i] || 0;
            if (r > l) return true;
            if (r < l) return false;
        }
        return false;
    };
    const extractVersionFromSource = (source) => {
        const match = /@version\s+([\d.]+)/.exec(source || "");
        return match ? match[1] : null;
    };
    const fetchRemoteVersion = () =>
        new Promise((resolve, reject) => {
            if (typeof GM_xmlhttpRequest !== "function") {
                reject(new Error("GM_xmlhttpRequest недоступен"));
                return;
            }
            GM_xmlhttpRequest({
                method: "GET",
                url: `${DOWNLOAD_URL}${DOWNLOAD_URL.includes("?") ? "&" : "?"}_ts=${Date.now()}`,
                headers: {
                    "Cache-Control": "no-cache",
                },
                onload: (response) => {
                    if (response.status >= 200 && response.status < 300) {
                        const version = extractVersionFromSource(response.responseText);
                        if (version) {
                            resolve(version);
                        } else {
                            reject(new Error("Не удалось найти версию"));
                        }
                    } else {
                        reject(new Error(`HTTP ${response.status}`));
                    }
                },
                onerror: () => reject(new Error("Ошибка сети")),
                ontimeout: () => reject(new Error("Превышено время ожидания")),
                timeout: 15e3,
            });
        });
    const DEFAULT_CATEGORIES = [
        {
            name: "ЗАСТЫВШАЯ ЭПОХА",
            rules: [
                ["232", "Провидец Времени", "432"],
                ["232", "Провидица Времени", "432"],
                ["232", "Наследник", "432"],
                ["232", "Наследница", "432"],
                ["232", "Верховодец", "432"],
                ["232", "Сказитель", "432"],
                ["232", "Сказительница", "432"],
                ["232", "Егерь", "432"],
                ["232", "Старший Отец", "432"],
                ["232", "Старшая Матерь", "432"],
                ["232", "Знахарь", "432"],
                ["232", "Последователь Знахаря", "432"],
                ["232", "Последовательница Знахаря", "432"],
                ["232", "Вояка", "432"],
                ["232", "Добытчик", "432"],
                ["232", "Добытчица", "432"],
                ["232", "Заботливый Отец", "432"],
                ["232", "Заботливая Матерь", "432"],
                ["232", "Последователь", "432"],
                ["232", "Последовательница", "432"],
                ["232", "Постигающий", "432"],
                ["232", "Постигающая", "432"],
                ["232", "Новорожденное Дитя", "432"],
                ["232", "Дитя-Непоседа", "432"],
                ["232", "Старец", "432"],
                ["232", "Старица", "432"],
            ],
        },
        {
            name: "ПЛЕМЯ ТУМАННОГО ЗАЛИВА",
            rules: [
                ["232", "возрождённый", "177"],
                ["232", "возрождённая", "177"],
                ["232", "воспитанник", "177"],
                ["232", "воспитанница", "177"],
                ["232", "преданный Моря", "177"],
                ["232", "преданная Моря", "177"],
                ["232", "старший преданный Моря", "177"],
                ["232", "старшая преданная Моря", "177"],
                ["232", "поверенный", "177"],
                ["232", "поверенная", "177"],
                ["232", "приближённый", "177"],
                ["232", "приближённая", "177"],
                ["232", "советник", "177"],
                ["232", "советница", "177"],
                ["232", "служитель Моря", "177"],
                ["232", "служительница Моря", "177"],
                ["232", "душа Моря", "177"],
                ["232", "неприкасаемый", "177"],
                ["232", "неприкасаемая", "177"],
                ["232", "сухопутный", "177"],
                ["232", "сухопутная", "177"],
                ["232", "очистившийся", "177"],
                ["232", "очистившаяся", "177"],
                ["232", "Помнящий", "177"],
                ["232", "Помнящая", "177"],
                ["232", "преемник Помнящего", "177"],
                ["232", "преемница Помнящего", "177"],
                ["232", "житель пещер", "177"],
                ["232", "жительница пещер", "177"],
                ["232", "представитель жителей пещер", "177"],
                ["232", "представительница жителей пещер", "177"],
                ["232", "житель скал", "177"],
                ["232", "жительница скал", "177"],
                ["232", "вождь жителей скал", "177"],
            ],
        },
        {
            name: "СОШЕДШИЕ",
            rules: [
                ["232", "Путешественник", "400"],
                ["232", "Путешественница", "400"],
                ["232", "Искатель приключений", "400"],
                ["232", "Искательница приключений", "400"],
                ["232", "Старший искатель приключений", "400"],
                ["232", "Старшая искательница приключений", "400"],
                ["232", "Рыцарь", "400"],
                ["232", "Цисин", "400"],
                ["232", "Издатель", "400"],
                ["232", "Мудрец", "400"],
                ["232", "Эйдолон", "400"],
                ["232", "Гладиатор", "400"],
                ["232", "Предвестник", "400"],
                ["232", "Анемо Архонт", "400"],
                ["232", "Гео Архонт", "400"],
                ["232", "Электро Архонт", "400"],
                ["232", "Дендро Архонт", "400"],
                ["232", "Гидро Архонт", "400"],
                ["232", "Пиро Архонт", "400"],
                ["232", "Крио Архонт", "400"],
                ["232", "Избранник небес", "400"],
                ["232", "Хранитель небесного порядка", "400"],
                ["232", "Маленькая океанида", "400"],
                ["232", "Таинственный натурфилософ", "400"],
                ["232", "Дракон рассвета и заката", "400"],
                ["232", "Дракон рассвета и заката", "400"],
                ["232", "Рыцарь Вечности", "400"],
                ["232", "Нечто из иного мира", "400"],
                ["232", "Странствующий звездочёт", "400"],
            ],
        },
        {
            name: "АКАДЕМИЯ ХАУККА",
            rules: [
                ["232", "Ректор", "466"],
                ["232", "Проректор", "466"],
                ["232", "Декан", "466"],
                ["232", "Социальный педагог", "466"],
                ["232", "Медбрат", "466"],
                ["232", "Медсестра", "466"],
                ["232", "Профессор", "466"],
                ["232", "Преподаватель", "466"],
                ["232", "Куратор", "466"],
                ["232", "Выпускник", "466"],
                ["232", "Студент", "466"],
                ["232", "Староста", "466"],
                ["232", "Астроном", "466"],
                ["232", "Большая шишка", "466"],
                ["232", "Гражданин", "466"],
            ],
        },
        {
            name: "ОЗХ",
            rules: [
                ["150", "Вождь", "452"],
                ["150", "Преемник", "452"],
                ["150", "Преемница", "452"],
                ["150", "Голос Мару", "452"],
                ["150", "Шаман", "452"],
                ["150", "Голос Калао", "452"],
                ["150", "Шёпот Мару", "452"],
                ["150", "Шёпот Исины", "452"],
                ["150", "Шёпот Калао", "452"],
                ["150", "Благословлённый Мару", "452"],
                ["150", "Благословлённый Исиной", "452"],
                ["150", "Благословлённый Калао", "452"],
                ["150", "Благословлённая Мару", "452"],
                ["150", "Благословлённая Исиной", "452"],
                ["150", "Благословлённая Калао", "452"],
                ["150", "Последователь Мару", "452"],
                ["150", "Последователь Исины", "452"],
                ["150", "Последователь Калао", "452"],
                ["150", "Последовательница Мару", "452"],
                ["150", "Последовательница Исины", "452"],
                ["150", "Последовательница Калао", "452"],
                ["150", "Познающий Пути", "452"],
                ["150", "Познающая Пути", "452"],
                ["150", "Благословенный Шакти", "452"],
                ["150", "Благословенная Шакти", "452"],
                ["150", "Завершивший Путь", "452"],
                ["150", "Завершившая Путь", "452"],
                ["150", "Малютка", "452"],
                ["150", "Чужеземец", "452"],
                ["150", "Чужеземка", "452"],
                ["150", "Искатель стези", "452"],
                ["150", "Искательница стези", "452"],
            ],
        },
        {
            name: "КАССИОПЕЯ",
            rules: [
                ["403", "Созидатель звёзд", "456"],
                ["403", "Избранник Нави", "456"],
                ["403", "Избранник Шедар", "456"],
                ["403", "Избранник Каф", "456"],
                ["403", "Избранник Сегин", "456"],
                ["403", "Избранник Рукбах", "456"],
                ["403", "Приближенный Нави", "456"],
                ["403", "Приближенный Шедар", "456"],
                ["403", "Приближенный Сегин", "456"],
                ["403", "Приближенный Рукбах", "456"],
                ["403", "Матушка-Плеяда", "456"],
                ["403", "Гордость звездных предков", "456"],
                ["403", "Сияние Нави", "456"],
                ["403", "Сияние Шедар", "456"],
                ["403", "Сияние Каф", "456"],
                ["403", "Сияние Сегин", "456"],
                ["403", "Сияние Рукбах", "456"],
                ["403", "Мерцающий Нави", "456"],
                ["403", "Мерцающий Шедар", "456"],
                ["403", "Мерцающий Каф", "456"],
                ["403", "Мерцающий Сегин", "456"],
                ["403", "Мерцающий Рукбах", "456"],
                ["403", "Искорка", "456"],
                ["403", "Созидательница звёзд", "456"],
                ["403", "Избранница Нави", "456"],
                ["403", "Избранница Шедар", "456"],
                ["403", "Избранница Каф", "456"],
                ["403", "Избранница Сегин", "456"],
                ["403", "Избранница Рукбах", "456"],
                ["403", "Приближенная Нави", "456"],
                ["403", "Приближенная Шедар", "456"],
                ["403", "Приближенная Сегин", "456"],
                ["403", "Приближенная Рукбах", "456"],
                ["403", "Мерцающая Нави", "456"],
                ["403", "Мерцающая Шедар", "456"],
                ["403", "Мерцающая Каф", "456"],
                ["403", "Мерцающая Сегин", "456"],
                ["403", "Мерцающая Рукбах", "456"],
            ],
        },
        {
            name: "НЕБОЖИТЕЛИ",
            rules: [
                ["403", "Небожитель", "448"],
                ["403", "Даочжан", "448"],
                ["403", "Владыка", "448"],
                ["403", "Этот Достопочтенный", "448"],
                ["403", "Несущий Бедствия", "448"],
                ["403", "Наступающий На Бессмертных", "448"],
                ["403", "Бог Войны Юго-Востока", "448"],
                ["403", "Дух Созвездия Хуагай", "448"],
                ["403", "Забытая Госпожа", "448"],
                ["403", "Повелитель Воды", "448"],
                ["403", "Молодой Господин Проливший Вино", "448"],
                ["403", "Змей-Лун", "448"],
                ["403", "Танцующий Среди Ликорисов", "448"],
                ["403", "Скрывающийся в Сумерках Охотник", "448"],
                ["403", "Дух поветрия", "448"],
                ["403", "Междумирец", "448"],
                ["403", "Созерцающий пустоту", "448"],
                ["403", "Упрямый Юноша", "448"],
                ["403", "Дитя пустоты", "448"],
                ["403", "Посмешище трех миров", "448"],
            ],
        },
        {
            name: "ХРАМ ЯО-ХУ",
            rules: [
                ["403", "Созерцатель душ", "352"],
                ["403", "Созерцательница душ", "352"],
                ["403", "Изучающий Души", "352"],
                ["403", "Изучающая Души", "352"],
                ["403", "Послушник", "352"],
                ["403", "Послушница", "352"],
                ["403", "Адепт", "352"],
                ["403", "Глава ветви Фэн", "352"],
                ["403", "Глава ветви Пэй", "352"],
                ["403", "Глава ветви Вэй", "352"],
                ["403", "Глава ветви Цао", "352"],
                ["403", "Первый ученик Фэн", "352"],
                ["403", "Первая ученица Фэн", "352"],
                ["403", "Первый ученик Вэй", "352"],
                ["403", "Первая ученица Вэй", "352"],
                ["403", "Первый ученик Пэй", "352"],
                ["403", "Первая ученица Пэй", "352"],
                ["403", "Первый ученик Цао", "352"],
                ["403", "Первая ученица Цао", "352"],
            ],
        },
        {
            name: "КРАЙ ТУМАНОВ",
            rules: [
                ["205", "Шаман", "482"],
                ["205", "Подмастерье шамана", "482"],
                ["205", "Зелейник", "482"],
                ["205", "Зелейница", "482"],
                ["205", "Подмастерье зелейника", "482"],
                ["205", "Подмастерье зелейницы", "482"],
                ["205", "Ведун", "482"],
                ["205", "Ведунья", "482"],
                ["205", "Скальничий", "482"],
                ["205", "Скальничая", "482"],
                ["205", "Восходящий", "482"],
                ["205", "Восходящая", "482"],
                ["205", "Первоцвет", "482"],
                ["205", "Седоглавый", "482"],
                ["205", "Седоглавая", "482"],
                ["205", "Провожатая по туману", "482"],
                ["205", "Резвый птенчик", "482"],
            ],
        },
    ];
    const EXTRA_DEFAULT_RULES = [
        ["222", "Лоботомия", "https://achterstem.github.io/host/img/zpkh.png"],
        ["222", "Грозный", "https://achterstem.github.io/host/img/zpkh.png"],
    ];
    const DEFAULT_RULES = DEFAULT_CATEGORIES.reduce((acc, cat) => acc.concat(cat.rules), []).concat(
        EXTRA_DEFAULT_RULES,
    );
    const normalizeSmellValue = (value) => {
        if (!value) return value;
        const trimmed = value.trim();
        if (/^\d+$/.test(trimmed)) {
            return `odoroj/${trimmed}.png`;
        }
        return trimmed;
    };
    const shortenSmellValue = (value) => {
        if (!value) return value;
        const trimmed = value.trim();
        const match = /^odoroj\/(\d+)\.png$/.exec(trimmed);
        if (match) {
            return match[1];
        }
        return trimmed;
    };
    const canonicalizeSrc = (src) => {
        if (!src) return src;
        return src.split("/").slice(-2).join("/");
    };
    let ALL_ORIGINAL_SMELLS = [];
    let RULES_INDEX = new Map();
    const loadData = () => {
        let storedData = gmGetValueSync(STORAGE_KEY, null);
        let rules;
        try {
            rules = storedData ? JSON.parse(storedData) : DEFAULT_RULES;
        } catch (e) {
            rules = DEFAULT_RULES;
        }
        rules = rules.map(([oldSmell, phrase, newSmell, priority]) => [
            shortenSmellValue(oldSmell),
            phrase,
            shortenSmellValue(newSmell),
            !!priority,
        ]);
        const originalSmellsSet = new Set();
        RULES_INDEX.clear();
        rules.forEach(([oldSmellRaw, phrase, newSmellRaw, priority]) => {
            if (oldSmellRaw && newSmellRaw) {
                const oldSmell = normalizeSmellValue(oldSmellRaw);
                const newSmell = normalizeSmellValue(newSmellRaw);
                const canonicalBaseSmell = oldSmell.split("/").slice(-2).join("/");
                originalSmellsSet.add(canonicalBaseSmell);
                const fileKey = oldSmell.split("/").pop();
                if (!RULES_INDEX.has(fileKey)) {
                    RULES_INDEX.set(fileKey, []);
                }
                RULES_INDEX.get(fileKey).push({
                    oldSmell: oldSmell,
                    phraseLower: phrase.toLowerCase().trim(),
                    newImg: newSmell,
                    priority: !!priority,
                });
            }
        });
        ALL_ORIGINAL_SMELLS = Array.from(originalSmellsSet);
        return rules;
    };
    const saveData = (data) => {
        gmSetValueSync(STORAGE_KEY, JSON.stringify(data));
    };
    const resetData = () => {
        gmDeleteValueSync(STORAGE_KEY);
    };
    const normalizeText = (text) => text.toLowerCase().replace(/\s+/g, " ").trim();
    const isWordChar = (ch) => !!ch && /[a-zа-яёA-ZА-ЯЁ]/.test(ch);
    const hasExactPhrase = (text, phrase) => {
        if (!phrase) return false;
        let fromIndex = 0;
        while (true) {
            const idx = text.indexOf(phrase, fromIndex);
            if (idx === -1) return false;
            const beforeChar = idx > 0 ? text[idx - 1] : "";
            const afterChar = text[idx + phrase.length] || "";
            if (!isWordChar(beforeChar) && !isWordChar(afterChar)) {
                return true;
            }
            fromIndex = idx + 1;
        }
    };
    const getMatchingImage = (normalizedText, canonicalBaseSmell) => {
        const fileKey = canonicalBaseSmell.split("/").pop();
        const candidates = RULES_INDEX.get(fileKey);
        if (!candidates)
            return {
                newSmell: null,
                originalBase: null,
            };
        let best = null;
        for (let i = 0; i < candidates.length; i++) {
            const rule = candidates[i];
            if (hasExactPhrase(normalizedText, rule.phraseLower)) {
                if (!best) {
                    best = rule;
                    continue;
                }

                if (rule.priority && !best.priority) {
                    best = rule;
                } else if (
                    rule.priority === best.priority &&
                    rule.phraseLower.length > best.phraseLower.length
                ) {
                    best = rule;
                }
            }
        }
        if (best) {
            return {
                newSmell: best.newImg,
                originalBase: best.oldSmell,
            };
        }
        return {
            newSmell: null,
            originalBase: null,
        };
    };
    const HOVER_ORIGINAL_ATTRIBUTE = "data-smell-hover-original";
    const findSmellImg = (cage) =>
        cage.querySelector(`img[src*="odoroj/"], img[${HOVER_ORIGINAL_ATTRIBUTE}]`);
    const applySmellsToCage = (cage) => {
        const img = findSmellImg(cage);
        const catNameElement = cage.querySelector("a");
        if (!img || !catNameElement) return;
        const tooltip = cage.querySelector(".cat_tooltip");
        const textContent =
            (tooltip ? tooltip.textContent : "") + " " + catNameElement.textContent.trim();
        const normalizedText = normalizeText(textContent);
        const alreadySubstituted = img.hasAttribute(HOVER_ORIGINAL_ATTRIBUTE);
        const originalSrc = alreadySubstituted
            ? img.getAttribute(HOVER_ORIGINAL_ATTRIBUTE)
            : img.getAttribute("src");
        const matchingResult = getMatchingImage(normalizedText, canonicalizeSrc(originalSrc));
        if (matchingResult.newSmell) {
            if (!alreadySubstituted) {
                img.setAttribute(HOVER_ORIGINAL_ATTRIBUTE, originalSrc);
            }
            if (
                canonicalizeSrc(matchingResult.newSmell) !==
                canonicalizeSrc(img.getAttribute("src"))
            ) {
                img.src = matchingResult.newSmell;
            }
        } else if (alreadySubstituted) {
            img.removeAttribute(HOVER_ORIGINAL_ATTRIBUTE);
            img.src = originalSrc;
        }
    };
    const revertCageSmell = (cage) => {
        if (!cage) return;
        const img = cage.querySelector(`img[${HOVER_ORIGINAL_ATTRIBUTE}]`);
        if (!img) return;
        const original = img.getAttribute(HOVER_ORIGINAL_ATTRIBUTE);
        img.removeAttribute(HOVER_ORIGINAL_ATTRIBUTE);
        if (original) {
            img.src = original;
        }
    };
    const initSmellObservers = () => {
        loadData();
        const mapContainer = document.querySelector("#ist, #cages_div");
        if (!mapContainer) {
            return;
        }
        const pendingCages = new Set();
        let flushScheduled = false;
        const flushPending = () => {
            flushScheduled = false;
            pendingCages.forEach((cage) => {
                if (cage.isConnected) {
                    applySmellsToCage(cage);
                }
            });
            pendingCages.clear();
        };
        const scheduleFlush = () => {
            if (flushScheduled) return;
            flushScheduled = true;
            requestAnimationFrame(flushPending);
        };
        document.querySelectorAll(".cage").forEach((cage) => applySmellsToCage(cage));
        const mapChangeObserver = new MutationObserver((mutationsList) => {
            for (const mutation of mutationsList) {
                if (mutation.type === "childList") {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType !== 1) return;
                        if (node.classList && node.classList.contains("cage")) {
                            pendingCages.add(node);
                        } else if (node.querySelectorAll) {
                            node.querySelectorAll(".cage").forEach((cage) =>
                                pendingCages.add(cage),
                            );
                        }
                    });
                }
                const target = mutation.target;
                const cage =
                    target && target.nodeType === 1
                        ? target.closest(".cage")
                        : target && target.parentElement
                          ? target.parentElement.closest(".cage")
                          : null;
                if (cage) {
                    if (mutation.type === "childList" || mutation.type === "characterData") {
                        pendingCages.add(cage);
                    } else if (
                        mutation.type === "attributes" &&
                        mutation.attributeName === "href"
                    ) {
                        pendingCages.add(cage);
                    }
                }
            }
            if (pendingCages.size > 0) {
                scheduleFlush();
            }
        });
        mapChangeObserver.observe(mapContainer, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: ["href"],
        });
        let lastHoveredCage = null;
        const recheckOnEnter = (target) => {
            const cage = target.closest ? target.closest(".cage") : null;
            if (cage && cage !== lastHoveredCage) {
                if (lastHoveredCage) revertCageSmell(lastHoveredCage);
                lastHoveredCage = cage;
                applySmellsToCage(cage);
            }
        };
        mapContainer.addEventListener(
            "mouseover",
            (e) => {
                recheckOnEnter(e.target);
            },
            {
                passive: true,
            },
        );
        mapContainer.addEventListener(
            "mouseout",
            (e) => {
                if (lastHoveredCage && !lastHoveredCage.contains(e.relatedTarget)) {
                    revertCageSmell(lastHoveredCage);
                    lastHoveredCage = null;
                }
            },
            {
                passive: true,
            },
        );
        mapContainer.addEventListener(
            "touchstart",
            (e) => {
                recheckOnEnter(e.target);
            },
            {
                passive: true,
            },
        );
        document.addEventListener(
            "touchstart",
            (e) => {
                if (lastHoveredCage && !lastHoveredCage.contains(e.target)) {
                    revertCageSmell(lastHoveredCage);
                    lastHoveredCage = null;
                }
            },
            {
                passive: true,
                capture: true,
            },
        );
        window.smellObservers = [mapChangeObserver];
    };
    const createSettingsInterface = () => {
        const currentData = loadData();
        const siteTable = document.querySelector("#site_table");
        if (!siteTable) return;
        const settingsContainer =
            siteTable.getAttribute("data-mobile") === "0"
                ? document.querySelector("#branch")
                : siteTable;
        if (!settingsContainer) return;
        const style = document.createElement("style");
        style.innerHTML = `
            #smell-settings-panel {
                --sp-bg: rgba(26, 24, 23, 0.92);
                --sp-surface: rgba(255, 255, 255, 0.035);
                --sp-surface-hover: rgba(255, 255, 255, 0.06);
                --sp-border: rgba(255, 255, 255, 0.08);
                --sp-border-strong: rgba(255, 255, 255, 0.18);
                --sp-text: #e6e2da;
                --sp-text-muted: #938b80;
                --sp-accent: #8fa06c;
                --sp-accent-soft: rgba(143, 160, 108, 0.14);
                --sp-danger: #b3695a;
                --sp-danger-soft: rgba(179, 105, 90, 0.14);
                --sp-star: #d8b25a;
                --sp-star-soft: rgba(216, 178, 90, 0.16);
                --sp-radius-lg: 12px;
                --sp-radius-sm: 6px;
                --sp-cols: 115px 1.3fr 1fr 70px;

                max-width: 820px; margin: 24px auto; padding: 20px 22px;
                border: 1px solid var(--sp-border); border-radius: var(--sp-radius-lg);
                background: var(--sp-bg); color: var(--sp-text);
                font-size: 13px; line-height: 1.5;
            }
            #smell-settings-panel * { box-sizing: border-box; }

            #smell-settings-panel .sp-header {
                margin-bottom: 18px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
            }
            #smell-settings-panel h3 { margin: 0; font-size: 16px; font-weight: 600; color: var(--sp-text); }

            #smell-settings-panel .sp-update-btn {
                display: flex; align-items: center; gap: 6px;
                padding: 6px 12px; border-radius: var(--sp-radius-sm);
                border: 1px solid var(--sp-border-strong); background: rgba(255, 255, 255, 0.03);
                color: var(--sp-text-muted); font-size: 12.5px; font-weight: 500;
                transition: color .15s ease, border-color .15s ease, background .15s ease;
            }
            #smell-settings-panel .sp-update-btn:hover { color: var(--sp-text); background: var(--sp-surface-hover); border-color: var(--sp-border-strong); }
            #smell-settings-panel .sp-update-btn:disabled { opacity: 0.7; cursor: default; }

            #smell-settings-panel .column-headers {
                display: grid; grid-template-columns: var(--sp-cols); gap: 10px;
                padding: 0 10px 6px; font-size: 11px; font-weight: 600;
                color: var(--sp-text-muted); border-bottom: 1px solid var(--sp-border); margin-bottom: 8px;
            }

            #smell-settings-panel .rule-section {
                border: 1px solid var(--sp-border); border-radius: var(--sp-radius-lg);
                background: var(--sp-surface); margin-bottom: 8px; overflow: hidden;
            }
            #smell-settings-panel .rule-section > summary {
                display: flex; align-items: center; justify-content: space-between;
                cursor: pointer; list-style: none; padding: 10px 14px; font-size: 13px; font-weight: 600;
                transition: background .15s ease;
            }
            #smell-settings-panel .rule-section > summary:hover { background: var(--sp-surface-hover); }
            #smell-settings-panel .rule-section > summary::-webkit-details-marker { display: none; }
            #smell-settings-panel .sp-count { font-weight: 400; color: var(--sp-text-muted); font-size: 12px; }

            #smell-settings-panel .section-rules { padding: 2px 14px 10px; }
            #smell-settings-panel .rule-item {
                display: grid; grid-template-columns: var(--sp-cols); gap: 10px; align-items: center;
                padding: 6px 0; border-bottom: 1px solid var(--sp-border);
            }
            #smell-settings-panel .rule-item:last-child { border-bottom: none; }

            #smell-settings-panel .row-controls {
                display: flex; align-items: center; gap: 4px; justify-self: end;
            }

            #smell-settings-panel button.row-star {
                width: 26px; height: 26px; border-radius: var(--sp-radius-sm); border: 1px solid var(--sp-border-strong);
                background: rgba(255, 255, 255, 0.03); color: var(--sp-text-muted); font-size: 14px; line-height: 1;
                display: flex; align-items: center; justify-content: center;
                transition: background .15s ease, color .15s ease, border-color .15s ease;
            }
            #smell-settings-panel button.row-star:hover { color: var(--sp-star); }
            #smell-settings-panel button.row-star.active {
                color: var(--sp-star);
            }

            #smell-settings-panel input {
                width: 100%; padding: 6px 8px; border: 1px solid var(--sp-border-strong);
                border-radius: var(--sp-radius-sm); background: rgba(0, 0, 0, 0.25);
                color: var(--sp-text); font-size: 13px; font-family: inherit;
            }
            #smell-settings-panel input.old-smell, #smell-settings-panel input.image { font-variant-numeric: tabular-nums; }
            #smell-settings-panel input::placeholder { color: var(--sp-text-muted); }
            #smell-settings-panel input:focus-visible { outline: 2px solid var(--sp-accent); outline-offset: 1px; border-color: var(--sp-accent); }

            #smell-settings-panel button { cursor: pointer; font-family: inherit; }
            #smell-settings-panel button:focus-visible { outline: 2px solid var(--sp-accent); outline-offset: 2px; }

            #smell-settings-panel button.row-remove {
                width: 26px; height: 26px; border-radius: var(--sp-radius-sm); border: 1px solid transparent;
                background: var(--sp-danger); color: #fff; font-size: 15px; line-height: 1;
                display: flex; align-items: center; justify-content: center;
                transition: background .15s ease, transform .1s ease;
            }
            #smell-settings-panel button.row-remove:hover { background: #c77a6a; }
            #smell-settings-panel button.row-remove:active { transform: scale(0.94); }

            #smell-settings-panel button.add {
                padding: 8px 18px; border-radius: var(--sp-radius-sm);
                border: 1px solid #938b80; background: #938b80; color: #1a1918;
                font-size: 13px; font-weight: 600; transition: background .15s ease;
            }
            #smell-settings-panel button.add:hover { border: 1px solid #a29a8f; background: #a29a8f; }

            #smell-settings-panel .sp-footer {
                display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;
                margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--sp-border);
            }
            #smell-settings-panel .sp-footer-primary { display: flex; align-items: center; gap: 10px; }
            #smell-settings-panel .sp-footer-secondary { display: flex; gap: 10px; }

            #smell-settings-panel button#save-settings-btn {
                padding: 8px 18px; border-radius: var(--sp-radius-sm); border: 1px solid var(--sp-accent);
                background: var(--sp-accent); color: #1a1918; font-size: 13px; font-weight: 600;
            }
            #smell-settings-panel button#save-settings-btn:hover { filter: brightness(1.08); }

            #smell-settings-panel button.text-action {
                padding: 6px 12px; border-radius: var(--sp-radius-sm); border: 1px solid var(--sp-border-strong);
                background: rgba(255, 255, 255, 0.03); font-size: 12.5px; font-weight: 500;
                color: var(--sp-text-muted); transition: color .15s ease, border-color .15s ease, background .15s ease;
            }
            #smell-settings-panel button.text-action:hover { color: var(--sp-text); border-color: var(--sp-border-strong); background: var(--sp-surface-hover); }
            #smell-settings-panel button#delete-all-btn:hover { color: var(--sp-danger); border-color: var(--sp-danger); background: var(--sp-danger-soft); }

            #smell-settings-panel .sp-footnote { margin: 14px 0 0; font-size: 11.5px; color: var(--sp-text-muted); line-height: 1.6; }

            #smell-settings-panel { position: relative; }
            #smell-settings-panel .sp-toast {
                position: absolute; top: 20px; right: 22px; z-index: 10;
                display: flex; align-items: center; gap: 8px;
                padding: 9px 16px; border-radius: var(--sp-radius-sm);
                border: 1px solid var(--sp-accent); background: #232019; color: var(--sp-text);
                font-size: 12.5px; font-weight: 500; box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
                opacity: 0; transform: translateY(-6px);
                transition: opacity .2s ease, transform .2s ease;
                pointer-events: none;
            }
            #smell-settings-panel .sp-toast.show { opacity: 1; transform: translateY(0); }
            #smell-settings-panel .sp-toast .sp-toast-icon {
                width: 16px; height: 16px; border-radius: 50%; flex: none;
                background: var(--sp-accent); color: #1a1918;
                display: flex; align-items: center; justify-content: center;
                font-size: 11px; font-weight: 700; line-height: 1;
            }

            @media (max-width: 520px) {
                #smell-settings-panel .sp-toast { left: 16px; right: 16px; top: 12px; justify-content: center; }
                #smell-settings-panel .column-headers { display: none; }
                #smell-settings-panel .rule-item {
                    grid-template-columns: 1fr auto;
                    grid-template-areas: "old ctrl" "phrase phrase" "img img";
                    row-gap: 6px; padding: 10px 0;
                }
                #smell-settings-panel .rule-item .old-smell { grid-area: old; }
                #smell-settings-panel .rule-item .row-controls { grid-area: ctrl; }
                #smell-settings-panel .rule-item .phrase { grid-area: phrase; }
                #smell-settings-panel .rule-item .image { grid-area: img; }
            }
        `;
        document.head.appendChild(style);
        const panel = document.createElement("div");
        panel.id = "smell-settings-panel";
        panel.innerHTML = `
            <div class="sp-toast" id="sp-toast" role="status" aria-live="polite">
                <span class="sp-toast-icon">✓</span>
                <span class="sp-toast-text">Сохранено</span>
            </div>
            <div class="sp-header">
                <h3>Настройка запахов</h3>
                <button id="check-update-btn" class="sp-update-btn" type="button">
                    <span class="sp-update-label">Проверить обновление</span>
                </button>
            </div>
            <div id="smell-list-content">
                <div class="column-headers">
                    <div>Исходный запах</div>
                    <div>Должность</div>
                    <div>Новый запах</div>
                    <div></div>
                </div>
                <div id="rule-list"></div>
            </div>
            <div class="sp-footer">
                <div class="sp-footer-primary">
                    <button id="add-rule-btn" class="add" type="button">+ Добавить запах</button>
                    <button id="save-settings-btn" type="button">Сохранить</button>
                </div>
                <div class="sp-footer-secondary">
                    <button id="reset-settings-btn" class="text-action" type="button">Сбросить на дефолтные</button>
                    <button id="delete-all-btn" class="text-action" type="button">Удалить все</button>
                </div>
            </div>
            <p class="sp-footnote">
                > Можно указывать как должности, так и имена, статусы.<br>
                > В поле запаха можно вводить id запахов (например 403), либо обычную ссылку.<br>
                > ★ означает приоритет: пометка для того, чтобы, например, имя/статус игрока перекрывало его должность.
            </p>
        `;
        const targetElement = document.querySelector('a[href="del"]');
        if (targetElement) {
            targetElement.insertAdjacentElement("afterend", panel);
        } else {
            settingsContainer.appendChild(panel);
        }
        const ruleList = panel.querySelector("#rule-list");
        const saveBtn = panel.querySelector("#save-settings-btn");
        const resetBtn = panel.querySelector("#reset-settings-btn");
        const deleteAllBtn = panel.querySelector("#delete-all-btn");
        const addBtn = panel.querySelector("#add-rule-btn");
        const categoryKey = (oldSmell, phrase, image) =>
            `${normalizeSmellValue(oldSmell)}|||${phrase}|||${normalizeSmellValue(image)}`;
        const CATEGORY_LOOKUP = new Map();
        DEFAULT_CATEGORIES.forEach((cat) => {
            cat.rules.forEach(([oldSmell, phrase, image]) => {
                CATEGORY_LOOKUP.set(categoryKey(oldSmell, phrase, image), cat.name);
            });
        });
        const groupRulesByCategory = (data) => {
            const buckets = new Map();
            DEFAULT_CATEGORIES.forEach((cat) => buckets.set(cat.name, []));
            buckets.set("Другое", []);
            data.forEach((rule) => {
                const [oldSmell, phrase, image] = rule;
                const key = categoryKey(oldSmell, phrase, image);
                const catName = CATEGORY_LOOKUP.get(key) || "Другое";
                buckets.get(catName).push(rule);
            });
            const result = [];
            DEFAULT_CATEGORIES.forEach((cat) => {
                const items = buckets.get(cat.name);
                if (items.length > 0)
                    result.push({
                        name: cat.name,
                        items: items,
                    });
            });
            const other = buckets.get("Другое");
            if (other.length > 0)
                result.push({
                    name: "Другое",
                    items: other,
                });
            return result;
        };
        const renderRules = (data, openSectionNames = null) => {
            ruleList.innerHTML = "";
            const grouped = groupRulesByCategory(data);
            grouped.forEach((section) => {
                const details = document.createElement("details");
                details.className = "rule-section";
                details.dataset.sectionName = section.name;
                if (openSectionNames && openSectionNames.has(section.name)) {
                    details.open = true;
                }
                const summary = document.createElement("summary");
                summary.innerHTML = `
                    <span>${section.name}</span>
                    <span class="sp-count">${section.items.length}</span>
                `;
                details.appendChild(summary);
                const sectionRules = document.createElement("div");
                sectionRules.className = "section-rules";
                section.items.forEach(([oldSmell, phrase, image, priority]) => {
                    const isPriority = !!priority;
                    const item = document.createElement("div");
                    item.className = "rule-item";
                    item.dataset.priority = isPriority ? "1" : "0";
                    item.innerHTML = `
                        <input type="text" class="old-smell" value="${oldSmell}" placeholder="исходный" aria-label="исходный">
                        <input type="text" class="phrase" value="${phrase}" placeholder="должность или имя" aria-label="должность или имя">
                        <input type="text" class="image" value="${image}" placeholder="новый" aria-label="новый">
                        <div class="row-controls">
                            <button class="row-star${isPriority ? " active" : ""}" type="button" aria-label="Приоритет" title="Приоритет: перекрывает другие совпадения">${isPriority ? "★" : "☆"}</button>
                            <button class="row-remove" type="button" aria-label="Удалить">×</button>
                        </div>
                    `;
                    sectionRules.appendChild(item);
                });
                details.appendChild(sectionRules);
                ruleList.appendChild(details);
            });
        };
        const collectData = () => {
            const data = [];
            panel.querySelectorAll(".rule-item").forEach((item) => {
                const oldSmell = item.querySelector(".old-smell").value.trim();
                const phrase = item.querySelector(".phrase").value.trim();
                const image = item.querySelector(".image").value.trim();
                const priority = item.dataset.priority === "1";
                if (oldSmell && phrase && image) data.push([oldSmell, phrase, image, priority]);
            });
            return data;
        };
        const getOpenSectionNames = () => {
            const open = new Set();
            ruleList.querySelectorAll(".rule-section[open]").forEach((details) => {
                open.add(details.dataset.sectionName);
            });
            return open;
        };
        const toast = panel.querySelector("#sp-toast");
        const toastText = toast.querySelector(".sp-toast-text");
        let toastHideTimer = null;
        const showToast = (message) => {
            toastText.textContent = message;
            clearTimeout(toastHideTimer);
            toast.classList.add("show");
            toastHideTimer = setTimeout(() => {
                toast.classList.remove("show");
            }, 2200);
        };
        addBtn.onclick = () => {
            const newData = collectData();
            newData.push(["", "", "", false]);
            const openSections = getOpenSectionNames();
            openSections.add("Другое");
            renderRules(newData, openSections);
        };
        ruleList.onclick = (e) => {
            const starBtn = e.target.closest(".row-star");
            if (starBtn) {
                const item = starBtn.closest(".rule-item");
                const nowPriority = item.dataset.priority !== "1";
                item.dataset.priority = nowPriority ? "1" : "0";
                starBtn.classList.toggle("active", nowPriority);
                starBtn.textContent = nowPriority ? "★" : "☆";
                return;
            }
            const removeBtn = e.target.closest(".row-remove");
            if (removeBtn) {
                removeBtn.closest(".rule-item").remove();
                renderRules(collectData(), getOpenSectionNames());
            }
        };
        saveBtn.onclick = () => {
            const dataToSave = collectData();
            saveData(dataToSave);
            showToast("Сохранено");
        };
        resetBtn.onclick = () => {
            if (confirm("Сбросить запахи на дефолтные?")) {
                resetData();
                renderRules(DEFAULT_RULES);
                showToast("Сброшено на дефолтные");
            }
        };
        deleteAllBtn.onclick = () => {
            if (!confirm("Удалить все запахи?")) return;
            renderRules([]);
            gmSetValueSync(STORAGE_KEY, "[]");
            showToast("Все запахи удалены");
        };
        const updateBtn = panel.querySelector("#check-update-btn");
        const updateLabel = updateBtn.querySelector(".sp-update-label");
        const currentVersion =
            typeof GM_info === "object" && GM_info.script && GM_info.script.version
                ? GM_info.script.version
                : null;
        updateBtn.onclick = () => {
            if (updateBtn.disabled) return;
            updateBtn.disabled = true;
            updateLabel.textContent = "Проверка...";
            fetchRemoteVersion()
                .then((remoteVersion) => {
                    if (isVersionNewer(remoteVersion, currentVersion)) {
                        showToast(`Найдено обновление v${remoteVersion}`);
                        setTimeout(() => openUrlInNewTab(DOWNLOAD_URL), 600);
                    } else {
                        showToast("Установлена последняя версия");
                    }
                })
                .catch(() => {
                    showToast("Не удалось проверить обновление");
                })
                .finally(() => {
                    updateBtn.disabled = false;
                    updateLabel.textContent = "Проверить обновление";
                });
        };
        renderRules(currentData);
    };
    const waitForElement = (selector) =>
        new Promise((resolve) => {
            const element = document.querySelector(selector);
            if (element) return resolve(element);
            const observer = new MutationObserver((_, obs) => {
                const el = document.querySelector(selector);
                if (el) {
                    obs.disconnect();
                    resolve(el);
                }
            });
            observer.observe(document.body, {
                childList: true,
                subtree: true,
            });
        });
    if (window.location.pathname.endsWith("/settings")) {
        waitForElement("#site_table").then(createSettingsInterface);
    } else if (document.querySelector("#main_table")) {
        waitForElement("#ist, #cages_div").then(initSmellObservers);
    }
})();
