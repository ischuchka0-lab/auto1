/* ==========================================================================
   АВТОШКОЛА — Интерактивные модули и доступность ГОСТ Р 52872-2019 (ES6+)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const refreshIcons = () => {
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            window.lucide.createIcons();
        }
    };
    refreshIcons();

    /* ----------------------------------------------------------------------
       0. ВЕРСИЯ ДЛЯ СЛАБОВИДЯЩИХ ПО ГОСТ Р 52872-2019 (LOCALSTORAGE + A11Y)
    ---------------------------------------------------------------------- */
    const A11Y_STORAGE_KEY = 'autoschool_a11y_prefs_v1';
    const defaultA11y = {
        toolbarOpen: false,
        font: 'normal',     // 'normal' | 'md' | 'lg'
        scheme: 'default',  // 'default' | 'bw' | 'wb' | 'blue'
        spacing: 'normal',  // 'normal' | 'md' | 'lg'
        imagesOff: false
    };

    let a11yState = { ...defaultA11y };
    try {
        const saved = localStorage.getItem(A11Y_STORAGE_KEY);
        if (saved) {
            a11yState = { ...defaultA11y, ...JSON.parse(saved) };
        }
    } catch (e) {
        console.warn('localStorage недоступен:', e);
    }

    const a11yToggleBtn = document.getElementById('a11yToggleBtn');
    const a11yToolbar = document.getElementById('a11yToolbar');
    const a11yFontBtns = document.querySelectorAll('[data-a11y-font]');
    const a11ySchemeBtns = document.querySelectorAll('[data-a11y-scheme]');
    const a11ySpacingBtns = document.querySelectorAll('[data-a11y-spacing]');
    const a11yImagesBtn = document.getElementById('a11yImagesBtn');
    const a11yResetBtn = document.getElementById('a11yResetBtn');

    // Создаём рамки с alt-описаниями для всех значимых изображений
    const syncImageAltBoxes = () => {
        document.querySelectorAll('img').forEach((img) => {
            const altText = (img.getAttribute('alt') || '').trim();
            if (!altText || img.closest('[aria-hidden="true"]') || img.closest('.modal--lightbox')) {
                return;
            }
            let altBox = img.nextElementSibling;
            if (!altBox || !altBox.classList.contains('a11y-alt-box')) {
                altBox = document.createElement('span');
                altBox.className = 'a11y-alt-box';
                img.insertAdjacentElement('afterend', altBox);
            }
            altBox.textContent = `Изображение: ${altText}`;
        });
    };
    syncImageAltBoxes();

    const saveA11yState = () => {
        try {
            localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(a11yState));
        } catch (e) {
            // Игнорируем ограничения приватного режима браузера
        }
    };

    const applyA11yState = () => {
        const body = document.body;
        const html = document.documentElement;

        // 1. Размер шрифта
        body.classList.remove('a11y-font-normal', 'a11y-font-md', 'a11y-font-lg');
        html.classList.remove('a11y-html-md', 'a11y-html-lg');
        body.classList.add(`a11y-font-${a11yState.font}`);
        if (a11yState.font === 'md') html.classList.add('a11y-html-md');
        if (a11yState.font === 'lg') html.classList.add('a11y-html-lg');

        a11yFontBtns.forEach((btn) => {
            const active = btn.dataset.a11yFont === a11yState.font;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
        });

        // 2. Цветовая схема
        body.classList.remove('a11y-scheme-bw', 'a11y-scheme-wb', 'a11y-scheme-blue');
        if (a11yState.scheme !== 'default') {
            body.classList.add(`a11y-scheme-${a11yState.scheme}`);
        }
        a11ySchemeBtns.forEach((btn) => {
            const active = btn.dataset.a11yScheme === a11yState.scheme;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
        });

        // 3. Межбуквенный интервал
        body.classList.remove('a11y-spacing-normal', 'a11y-spacing-md', 'a11y-spacing-lg');
        body.classList.add(`a11y-spacing-${a11yState.spacing}`);
        a11ySpacingBtns.forEach((btn) => {
            const active = btn.dataset.a11ySpacing === a11yState.spacing;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
        });

        // 4. Изображения
        body.classList.toggle('a11y-images-off', Boolean(a11yState.imagesOff));
        if (a11yImagesBtn) {
            a11yImagesBtn.classList.toggle('is-active', Boolean(a11yState.imagesOff));
            a11yImagesBtn.setAttribute('aria-pressed', String(Boolean(a11yState.imagesOff)));
            a11yImagesBtn.textContent = a11yState.imagesOff ? 'Показать фото' : 'Скрыть фото';
        }

        // 5. Видимость панели и состояние кнопки в шапке
        const hasCustomPrefs =
            a11yState.font !== 'normal' ||
            a11yState.scheme !== 'default' ||
            a11yState.spacing !== 'normal' ||
            a11yState.imagesOff;

        if (a11yToolbar) {
            a11yToolbar.hidden = !a11yState.toolbarOpen;
        }
        if (a11yToggleBtn) {
            a11yToggleBtn.setAttribute('aria-expanded', String(Boolean(a11yState.toolbarOpen)));
            a11yToggleBtn.classList.toggle('is-active', Boolean(a11yState.toolbarOpen || hasCustomPrefs));
        }
    };

    if (a11yToggleBtn) {
        a11yToggleBtn.addEventListener('click', () => {
            a11yState.toolbarOpen = !a11yState.toolbarOpen;
            // При первом включении версии для слабовидящих можно сразу открыть панель
            saveA11yState();
            applyA11yState();
            if (a11yState.toolbarOpen) {
                a11yToolbar?.querySelector('button')?.focus();
            }
        });
    }

    a11yFontBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            a11yState.font = btn.dataset.a11yFont;
            saveA11yState();
            applyA11yState();
        });
    });

    a11ySchemeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            a11yState.scheme = btn.dataset.a11yScheme;
            saveA11yState();
            applyA11yState();
        });
    });

    a11ySpacingBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            a11yState.spacing = btn.dataset.a11ySpacing;
            saveA11yState();
            applyA11yState();
        });
    });

    if (a11yImagesBtn) {
        a11yImagesBtn.addEventListener('click', () => {
            a11yState.imagesOff = !a11yState.imagesOff;
            syncImageAltBoxes();
            saveA11yState();
            applyA11yState();
        });
    }

    if (a11yResetBtn) {
        a11yResetBtn.addEventListener('click', () => {
            a11yState = { ...defaultA11y, toolbarOpen: false };
            try {
                localStorage.removeItem(A11Y_STORAGE_KEY);
            } catch (e) {
                // ignore
            }
            applyA11yState();
            a11yToggleBtn?.focus();
        });
    }

    applyA11yState();

    /* ----------------------------------------------------------------------
       1. ЛИПКАЯ ШАПКА И МОБИЛЬНОЕ БУРГЕР-МЕНЮ
    ---------------------------------------------------------------------- */
    const header = document.getElementById('siteHeader');
    const burgerBtn = document.getElementById('burgerBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');

    const updateHeaderScroll = () => {
        if (!header) return;
        header.classList.toggle('is-scrolled', window.scrollY > 16);
    };
    window.addEventListener('scroll', updateHeaderScroll, { passive: true });
    updateHeaderScroll();

    const closeMobileMenu = () => {
        if (!burgerBtn || !mobileDrawer) return;
        burgerBtn.classList.remove('is-active');
        burgerBtn.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
    };

    if (burgerBtn && mobileDrawer) {
        burgerBtn.addEventListener('click', () => {
            const isOpen = !mobileDrawer.hidden;
            if (isOpen) {
                closeMobileMenu();
            } else {
                burgerBtn.classList.add('is-active');
                burgerBtn.setAttribute('aria-expanded', 'true');
                mobileDrawer.hidden = false;
            }
        });

        mobileDrawer.querySelectorAll('a, [data-open-modal]').forEach((el) => {
            el.addEventListener('click', closeMobileMenu);
        });
    }

    /* ----------------------------------------------------------------------
       2. ПЛАВНОЕ ПОЯВЛЕНИЕ ПРИ СКРОЛЛЕ (INTERSECTION OBSERVER)
    ---------------------------------------------------------------------- */
    const revealEls = document.querySelectorAll('[data-reveal]');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const delay = Number(entry.target.dataset.revealDelay || 0);
                    if (delay > 0) {
                        entry.target.style.transitionDelay = `${delay}ms`;
                    }
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        revealEls.forEach((el) => observer.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    }

    /* ----------------------------------------------------------------------
       3. ИНТЕРАКТИВНЫЙ КОНФИГУРАТОР ОЧНЫХ КУРСОВ (ФИКСИРОВАННЫЕ УСЛОВИЯ)
    ---------------------------------------------------------------------- */
    const calcState = {
        plan: 'full',     // 'full' | 'exam' | 'restore'
        hours: 10,        // желаемый объём практики для 'exam' и 'restore'
        flexibleSchedule: true,
        juniorAge: false
    };

    const planBtns = document.querySelectorAll('[data-calc-plan]');
    const transGroup = document.getElementById('calcTransmissionGroup');
    const hoursGroup = document.getElementById('calcHoursGroup');
    const hoursRange = document.getElementById('restoreHoursRange');
    const hoursLabel = document.getElementById('restoreHoursLabel');
    const eveningToggle = document.getElementById('calcEveningToggle');
    const juniorToggle = document.getElementById('calcJuniorToggle');
    const ageWrap = document.getElementById('calcAgeWrap');

    const resultTag = document.getElementById('calcResultTag');
    const finalPriceEl = document.getElementById('calcFinalPrice');
    const contractPriceEl = document.getElementById('calcContractPrice');
    const examCarRow = document.getElementById('calcExamCarRow');
    const juniorRow = document.getElementById('calcJuniorRow');
    const calcSubmitBtn = document.getElementById('calcSubmitBtn');
    const calcSubmitLabel = document.getElementById('calcSubmitLabel');
    const calcLegalNote = document.getElementById('calcLegalNote');

    let currentCalcSummaryText = '';

    const getHoursWord = (h) => {
        const mod10 = h % 10;
        const mod100 = h % 100;
        if (mod10 === 1 && mod100 !== 11) return 'час';
        if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'часа';
        return 'часов';
    };

    const renderCalculator = () => {
        if (calcState.plan === 'full') {
            const tagText = 'Полный очный курс категории «B» • 195 часов (58 ч МКПП)';

            if (transGroup) transGroup.hidden = false;
            if (hoursGroup) hoursGroup.hidden = true;
            if (ageWrap) ageWrap.hidden = false;
            if (examCarRow) examCarRow.hidden = false;
            if (juniorRow) juniorRow.hidden = !calcState.juniorAge;

            if (resultTag) resultTag.textContent = tagText;
            if (finalPriceEl) finalPriceEl.textContent = '60 000 ₽';
            if (contractPriceEl) {
                contractPriceEl.textContent = 'Единый фиксированный платёж по официальному договору';
            }
            if (calcSubmitLabel) calcSubmitLabel.textContent = 'Записаться на полный курс';
            if (calcLegalNote) {
                calcLegalNote.textContent = 'Стоимость 60 000 ₽ фиксируется в договоре и включает все ГСМ и автодром.';
            }

            currentCalcSummaryText = `${tagText} — 60 000 ₽ (единый платёж)${calcState.juniorAge ? ', поступление с 17 лет' : ''}${calcState.flexibleSchedule ? ', индивидуальный график вождения' : ''}`;
        } else if (calcState.plan === 'exam') {
            const hText = `${calcState.hours} ${getHoursWord(calcState.hours)}`;
            const tagText = `Интенсив к экзамену ГИБДД • ${hText} с инструктором`;

            if (transGroup) transGroup.hidden = true;
            if (hoursGroup) hoursGroup.hidden = false;
            if (ageWrap) ageWrap.hidden = false;
            if (examCarRow) examCarRow.hidden = true;
            if (juniorRow) juniorRow.hidden = !calcState.juniorAge;

            if (resultTag) resultTag.textContent = tagText;
            if (finalPriceEl) finalPriceEl.textContent = 'Индивидуальный расчёт';
            if (contractPriceEl) {
                contractPriceEl.textContent = `Зависит от необходимого количества часов (выбрано: ${hText})`;
            }
            if (calcSubmitLabel) calcSubmitLabel.textContent = 'Узнать стоимость интенсива';
            if (calcLegalNote) {
                calcLegalNote.textContent = 'Руководитель рассчитает точную стоимость под ваш объём практики на консультации.';
            }

            currentCalcSummaryText = `Узнать стоимость: ${tagText}${calcState.flexibleSchedule ? ', гибкий график' : ''}`;
        } else {
            const hText = `${calcState.hours} ${getHoursWord(calcState.hours)}`;
            const tagText = `Восстановление навыков вождения • ${hText} практики`;

            if (transGroup) transGroup.hidden = true;
            if (hoursGroup) hoursGroup.hidden = false;
            if (ageWrap) ageWrap.hidden = true;
            if (examCarRow) examCarRow.hidden = true;
            if (juniorRow) juniorRow.hidden = true;

            if (resultTag) resultTag.textContent = tagText;
            if (finalPriceEl) finalPriceEl.textContent = 'Стоимость по запросу';
            if (contractPriceEl) {
                contractPriceEl.textContent = `Индивидуальный расчёт в зависимости от количества часов (${hText})`;
            }
            if (calcSubmitLabel) calcSubmitLabel.textContent = 'Узнать стоимость занятий';
            if (calcLegalNote) {
                calcLegalNote.textContent = 'Занятия проводятся очно на учебном автомобиле, ГСМ и автодром включены.';
            }

            currentCalcSummaryText = `Узнать стоимость: ${tagText}${calcState.flexibleSchedule ? ', индивидуальное расписание' : ''}`;
        }
    };

    planBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            calcState.plan = btn.dataset.calcPlan;
            planBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
            renderCalculator();
        });
    });

    if (hoursRange && hoursLabel) {
        hoursRange.addEventListener('input', () => {
            calcState.hours = Number(hoursRange.value);
            hoursLabel.textContent = `${calcState.hours} ${getHoursWord(calcState.hours)}`;
            renderCalculator();
        });
    }

    if (eveningToggle) {
        eveningToggle.addEventListener('change', () => {
            calcState.flexibleSchedule = eveningToggle.checked;
            renderCalculator();
        });
    }

    if (juniorToggle) {
        juniorToggle.addEventListener('change', () => {
            calcState.juniorAge = juniorToggle.checked;
            renderCalculator();
        });
    }

    renderCalculator();

    /* ----------------------------------------------------------------------
       4. ИНТЕРАКТИВНЫЙ ОЧНЫЙ ТАЙМЛАЙН ОБУЧЕНИЯ (5 ЭТАПОВ)
    ---------------------------------------------------------------------- */
    const timelineSteps = [
        {
            badge: 'Шаг 01 из 05 • День 1',
            duration: 'Оформление за 20 минут',
            title: 'Быстрое зачисление с 17 лет и фиксированный договор',
            desc: 'Для записи потребуются паспорт РФ и СНИЛС (медицинское заключение по форме № 003-В/у можно оформить до начала вождения на дорогах). Мы заключаем официальный договор на очное обучение с фиксированной ценой 60 000 ₽ и издаём приказ о зачислении в мини-группу до 10 человек.',
            checks: [
                'Приём на очное обучение с 17 лет',
                'Фиксированная цена 60 000 ₽ в договоре',
                'Помощь с подготовкой пакета документов',
                'Очная мини-группа до 10 курсантов'
            ],
            kpi1Val: 'до 10 чел.',
            kpi1Lbl: 'Камерная учебная группа',
            kpi2Val: 'с 17 лет',
            kpi2Lbl: 'Старт подготовки',
            img: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80',
            alt: 'Заключение официального договора на очное обучение в учебном классе',
            caption: 'Официальный договор и зачисление в учебном классе на ул. Ленина, д. 28'
        },
        {
            badge: 'Шаг 02 из 05 • Недели 1–5',
            duration: '97 ч теории + очный мед. практикум',
            title: 'Очные лекции в оборудованном классе и практикум СЛР на манекенах',
            desc: 'Изучаем ПДД, устройство автомобиля, основы безопасности и перевозки очно с преподавателями в светлой аудитории (49,7 м²). Под руководством медицинского работника М. В. Лумповой курсанты на практике отрабатывают первую помощь и сердечно-лёгочную реанимацию.',
            checks: [
                'Очные занятия в классе с проектором и стендами',
                '2 тренажёра-манекена взрослого пострадавшего',
                '16 комплектов ПДД и очный разбор ситуаций',
                'Бесплатные аудиторные зачёты по циклам'
            ],
            kpi1Val: '133 ч',
            kpi1Lbl: 'Теория и аудиторные практикумы',
            kpi2Val: '10 мест',
            kpi2Lbl: 'Оснащённый учебный класс',
            img: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80',
            alt: 'Очные теоретические занятия с преподавателем в учебном кабинете на 10 мест',
            caption: 'Учебный кабинет (ул. Ленина, д. 28, 2 этаж) с проектором и тренажёрами СЛР'
        },
        {
            badge: 'Шаг 03 из 05 • Параллельно с теорией',
            duration: '16 астрономических часов',
            title: 'Первоначальные навыки на закрытом освещённом автодроме 3 011 м²',
            desc: 'На собственной огороженной асфальтированной площадке (ул. Советская, д. 245 Б) вы без спешки осваиваете работу со сцеплением и МКПП, старт в горку на эстакаде (8–16%), заезд в бокс, параллельную парковку, змейку и маневрирование с прицепом.',
            checks: [
                'Сертифицированная эстакада 8–16%',
                '2 уличных LED-фонаря для вечерней практики',
                'Точные ориентиры по зеркалам без стресса',
                'Учебный автомобиль LADA KALINA + прицеп'
            ],
            kpi1Val: '3 011 м²',
            kpi1Lbl: 'Собственная закрытая площадка',
            kpi2Val: '16 часов',
            kpi2Lbl: 'Базовое маневрирование',
            img: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80',
            alt: 'Практические занятия по маневрированию на закрытом автодроме площадью 3 011 квадратных метров',
            caption: 'Закрытый освещённый автодром на ул. Советская, д. 245 Б'
        },
        {
            badge: 'Шаг 04 из 05 • Индивидуальный график',
            duration: '42 астрономических часа (по 60 мин)',
            title: 'Уверенное вождение в реальных дорожных условиях',
            desc: 'Выезжаем на утверждённые учебные маршруты на оборудованном автомобиле с дублирующими педалями тормоза и сцепления. Отрабатываем проезд нерегулируемых и сложных перекрёстков, развороты, обгон, движение за городом и в тёмное время суток.',
            checks: [
                'Индивидуальное расписание вне сетки лекций',
                'Весь бензин (ГСМ) и ОСАГО включены',
                'Полные астрономических часы по 60 минут',
                'Спокойный разбор каждой дорожной ситуации'
            ],
            kpi1Val: '58 часов',
            kpi1Lbl: 'Суммарный накат за рулём',
            kpi2Val: '0 ₽',
            kpi2Lbl: 'Доплат за топливо и ГСМ',
            img: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=900&q=80',
            alt: 'Индивидуальное практическое вождение с мастером производственного обучения в дорожном потоке',
            caption: 'Практическое вождение по утверждённым учебным маршрутам'
        },
        {
            badge: 'Шаг 05 из 05 • Финал 8-й недели',
            duration: '4 часа итоговой аттестации',
            title: 'Свидетельство о профессии водителя и сдача экзамена в ГИБДД',
            desc: 'Проводим очный внутренний квалификационный экзамен (теория 2 ч + вождение 2 ч), оформляем официальное Свидетельство о профессии водителя и организованно подаём знакомый вам учебный автомобиль LADA KALINA на экзамен в Госавтоинспекцию.',
            checks: [
                'Официальное Свидетельство о профессии водителя',
                'Подача того же учебного авто на экзамен ГИБДД',
                'Сдача экзамена с 17 лет (при согласии родителей)',
                'Пятибалльная система оценки по регламенту МВД'
            ],
            kpi1Val: 'ГИБДД',
            kpi1Lbl: 'Организованное сопровождение',
            kpi2Val: 'А665РТ 172',
            kpi2Lbl: 'Подача знакомого учебного авто',
            img: 'lada_kalina.jpeg',
            alt: 'Подготовленный учебный автомобиль LADA KALINA для сдачи экзамена в ГИБДД',
            caption: 'Итоговая аттестация и выход на экзамен в Госавтоинспекцию'
        }
    ];

    const tlTabs = document.querySelectorAll('[data-step]');
    const tlBadge = document.getElementById('tlBadge');
    const tlDuration = document.getElementById('tlDuration');
    const tlTitle = document.getElementById('tlTitle');
    const tlDesc = document.getElementById('tlDesc');
    const tlChecks = document.getElementById('tlChecks');
    const tlKpi1Val = document.getElementById('tlKpi1Val');
    const tlKpi1Lbl = document.getElementById('tlKpi1Lbl');
    const tlKpi2Val = document.getElementById('tlKpi2Val');
    const tlKpi2Lbl = document.getElementById('tlKpi2Lbl');
    const tlImage = document.getElementById('tlImage');
    const tlCaption = document.getElementById('tlCaption');

    const renderTimelineStep = (idx) => {
        const step = timelineSteps[idx];
        if (!step) return;

        tlTabs.forEach((t, i) => {
            const active = i === idx;
            t.classList.toggle('is-active', active);
            t.setAttribute('aria-selected', String(active));
        });

        if (tlBadge) tlBadge.textContent = step.badge;
        if (tlDuration) tlDuration.textContent = step.duration;
        if (tlTitle) tlTitle.textContent = step.title;
        if (tlDesc) tlDesc.textContent = step.desc;
        if (tlKpi1Val) tlKpi1Val.textContent = step.kpi1Val;
        if (tlKpi1Lbl) tlKpi1Lbl.textContent = step.kpi1Lbl;
        if (tlKpi2Val) tlKpi2Val.textContent = step.kpi2Val;
        if (tlKpi2Lbl) tlKpi2Lbl.textContent = step.kpi2Lbl;
        if (tlImage) {
            tlImage.src = step.img;
            tlImage.alt = step.alt;
            syncImageAltBoxes();
        }
        if (tlCaption) tlCaption.textContent = step.caption;

        if (tlChecks) {
            tlChecks.innerHTML = step.checks.map((item) => `
                <li><i data-lucide="check-circle-2" aria-hidden="true"></i><span>${item}</span></li>
            `).join('');
            refreshIcons();
        }
    };

    tlTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            renderTimelineStep(Number(tab.dataset.step));
        });
    });
    renderTimelineStep(0);

    /* ----------------------------------------------------------------------
       5. ДЕМОНСТРАЦИОННЫЙ СТЕНД: СХЕМА АВТОДРОМА, ПДД, РЕАКЦИЯ
    ---------------------------------------------------------------------- */
    const labBtns = document.querySelectorAll('[data-lab-tab]');
    const labPanes = {
        autodrom: document.getElementById('lab-autodrom'),
        pdd: document.getElementById('lab-pdd'),
        reaction: document.getElementById('lab-reaction')
    };

    labBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const key = btn.dataset.labTab;
            labBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
            Object.entries(labPanes).forEach(([name, pane]) => {
                if (!pane) return;
                pane.hidden = name !== key;
            });
        });
    });

    // 5.1 Схема автодрома (5 манёвров)
    const maneuvers = [
        {
            label: 'Схема: Наклонная эстакада (продольный уклон 8–16%)',
            badge: 'Упражнение № 1 • Эстакада (Горка)',
            title: 'Остановка и начало движения на подъёме (8–16%)',
            desc: 'Заезд на наклонный участок эстакады, полная остановка перед стоп-линией, фиксация стояночным тормозом и плавное начало движения вперёд без отката назад более чем на 30 сантиметров.',
            steps: [
                'Плавно остановитесь перед линией «СТОП» на подъёме и зафиксируйте авто ручником;',
                'Подведите сцепление до мягкой вибрации при ~1800–2000 об/мин;',
                'Плавно опустите ручник и начните движение без отката более 0,3 м;',
                'Съедьте с эстакады и остановитесь в контрольной зоне финиша.'
            ],
            tip: '«На нашей учебной LADA KALINA момент схватывания сцепления чувствуется идеально — уже на втором очном занятии курсанты трогаются на подъёме без малейшего отката.»',
            path: 'M 75 190 L 605 190',
            markup: `
                <rect x="130" y="135" width="420" height="110" rx="12" fill="rgba(37,99,235,0.14)" stroke="#3B82F6" stroke-width="2"/>
                <line x1="255" y1="135" x2="255" y2="245" stroke="#FFFFFF" stroke-width="3" stroke-dasharray="6 4"/>
                <line x1="435" y1="135" x2="435" y2="245" stroke="#C8FF2E" stroke-width="2" stroke-dasharray="5 4"/>
                <text x="255" y="122" fill="#93C5FD" font-size="11" font-weight="800" text-anchor="middle">СТОП-ЛИНИЯ НА ПОДЪЁМЕ (8–16%)</text>
                <text x="515" y="122" fill="#C8FF2E" font-size="11" font-weight="800" text-anchor="middle">ФИНИШ</text>
            `
        },
        {
            label: 'Схема: Параллельная парковка задним ходом',
            badge: 'Упражнение № 2 • Сложное маневрирование',
            title: 'Постановка автомобиля параллельно краю проезжей части',
            desc: 'Выезд на исходную позицию параллельно карману, включение задней передачи и точная постановка автомобиля в парковочный карман по боковым зеркалам без наезда на линии разметки.',
            steps: [
                'Остановитесь параллельно линии кармана с боковым интервалом 50–70 см;',
                'Двигайтесь задним ходом с поворотом руля вправо до появления угловой стойки в левом зеркале;',
                'Пройдите среднюю фазу на прямых колёсах и выровняйте кузов поворотом руля влево.'
            ],
            tip: '«На автодроме мы разбираем 3 понятных визуальных ориентира по дополнительным зеркалам — с ними параллельная парковка получается уверенно с первой попытки.»',
            path: 'M 110 135 L 470 135 Q 370 140 340 240 L 245 240',
            markup: `
                <rect x="210" y="195" width="210" height="90" fill="rgba(16,185,129,0.13)" stroke="#10B981" stroke-width="2" stroke-dasharray="8 4"/>
                <circle cx="210" cy="195" r="6" fill="#C8FF2E"/><circle cx="420" cy="195" r="6" fill="#C8FF2E"/>
                <circle cx="210" cy="285" r="6" fill="#C8FF2E"/><circle cx="420" cy="285" r="6" fill="#C8FF2E"/>
                <text x="315" y="308" fill="#6EE7B7" font-size="11" font-weight="800" text-anchor="middle">ПАРКОВОЧНЫЙ КАРМАН</text>
            `
        },
        {
            label: 'Схема: Въезд в габаритный бокс (Гараж) под углом 90°',
            badge: 'Упражнение № 3 • Ограниченный проезд',
            title: 'Въезд в «бокс» задним ходом из положения с поворотом',
            desc: 'Постановка автомобиля задним ходом в габаритный бокс под углом 90 градусов с контролем симметричных боковых интервалов по обоим зеркалам заднего вида.',
            steps: [
                'Подъедьте к створу бокса и выполните предварительный поворот под 45°;',
                'Включите передачу заднего хода и заведите автомобиль в створ ворот по зеркалам;',
                'Выровняйте колёса и полностью остановитесь внутри бокса за контрольной линией.'
            ],
            tip: '«Главный секрет бокса — медленный ход на полувыжатом сцеплении: у вас всегда есть запас времени, чтобы мягко скорректировать руль.»',
            path: 'M 110 235 L 320 235 L 420 150 L 340 215 L 340 298',
            markup: `
                <rect x="295" y="230" width="90" height="92" fill="rgba(59,130,246,0.14)" stroke="#60A5FA" stroke-width="2" stroke-dasharray="8 4"/>
                <circle cx="295" cy="230" r="6" fill="#C8FF2E"/><circle cx="385" cy="230" r="6" fill="#C8FF2E"/>
                <circle cx="295" cy="322" r="6" fill="#C8FF2E"/><circle cx="385" cy="322" r="6" fill="#C8FF2E"/>
                <text x="340" y="338" fill="#93C5FD" font-size="11" font-weight="800" text-anchor="middle">ГАБАРИТНЫЙ БОКС</text>
            `
        },
        {
            label: 'Схема: Движение по траектории «Змейка»',
            badge: 'Упражнение № 4 • Техника руления',
            title: 'Плавный проезд коридора «Змейка» между стойками',
            desc: 'Отработка скоростного и силового руления в ограниченном коридоре с точным расчётом смещения задней оси автомобиля относительно разметочных конусов.',
            steps: [
                'Войдите в створ ворот на первой передаче с ровной минимальной скоростью;',
                'Плавно огибайте конусы слева и справа, контролируя траекторию задних колёс;',
                'Выровняйте автомобиль перед выездом через финишные стойки.'
            ],
            tip: '«Смотрите не под передний бампер, а заранее на следующий конус — тогда руки сами ведут руль по плавной дуге.»',
            path: 'M 90 185 Q 200 82 310 185 T 530 185 L 605 185',
            markup: `
                <line x1="70" y1="96" x2="610" y2="96" stroke="rgba(255,255,255,0.28)" stroke-width="2" stroke-dasharray="10 6"/>
                <line x1="70" y1="274" x2="610" y2="274" stroke="rgba(255,255,255,0.28)" stroke-width="2" stroke-dasharray="10 6"/>
                <circle cx="200" cy="185" r="8" fill="#2563EB" stroke="#C8FF2E" stroke-width="2.5"/>
                <circle cx="340" cy="185" r="8" fill="#2563EB" stroke="#C8FF2E" stroke-width="2.5"/>
                <circle cx="480" cy="185" r="8" fill="#2563EB" stroke="#C8FF2E" stroke-width="2.5"/>
                <text x="340" y="84" fill="#C8FF2E" font-size="11" font-weight="800" text-anchor="middle">КОРИДОР «ЗМЕЙКИ»</text>
            `
        },
        {
            label: 'Схема: Разворот в ограниченном пространстве (в 3 приёма)',
            badge: 'Упражнение № 5 • Узкий проезд',
            title: 'Разворот с однократным применением заднего хода',
            desc: 'Разворот для движения в обратном направлении в коридоре ограниченной ширины — один из самых востребованных навыков на реальных узких улицах и экзаменационных маршрутах.',
            steps: [
                'Прижмитесь правее и поверните руль до упора влево к противоположной границе;',
                'Остановитесь до линии разметки, переложите руль вправо и отъедьте задним ходом;',
                'Включите первую передачу и завершите разворот в обратном направлении.'
            ],
            tip: '«За полметра до полной остановки у края проезда начинайте активно вращать руль в обратную сторону — это экономит до метра пространства.»',
            path: 'M 120 240 L 330 240 Q 370 135 340 115 L 420 240 L 140 140',
            markup: `
                <rect x="110" y="92" width="460" height="186" fill="rgba(255,255,255,0.03)" stroke="#C8FF2E" stroke-width="2" stroke-dasharray="8 5"/>
                <text x="340" y="80" fill="#D9F99D" font-size="11" font-weight="800" text-anchor="middle">ОГРАНИЧЕННЫЙ ПРОЕЗД ДЛЯ РАЗВОРОТА</text>
            `
        }
    ];

    let animFrameId = null;
    const manBtns = document.querySelectorAll('[data-maneuver]');
    const svgZoneLabel = document.getElementById('svgZoneLabel');
    const manBadge = document.getElementById('manBadge');
    const manTitle = document.getElementById('manTitle');
    const manDesc = document.getElementById('manDesc');
    const manSteps = document.getElementById('manSteps');
    const manTip = document.getElementById('manTip');
    const maneuverPath = document.getElementById('maneuverPath');
    const autodromMarkup = document.getElementById('autodromStaticMarkup');
    const maneuverCar = document.getElementById('maneuverCar');
    const runManeuverBtn = document.getElementById('runManeuverBtn');

    const animateCar = () => {
        if (!maneuverPath || !maneuverCar) return;
        if (animFrameId) cancelAnimationFrame(animFrameId);

        const totalLength = maneuverPath.getTotalLength();
        const duration = 2500;
        let startTs = null;

        const tick = (ts) => {
            if (!startTs) startTs = ts;
            const progress = Math.min((ts - startTs) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const dist = eased * totalLength;
            const pt = maneuverPath.getPointAtLength(dist);
            const nextPt = maneuverPath.getPointAtLength(Math.min(dist + 2, totalLength));
            const angle = Math.atan2(nextPt.y - pt.y, nextPt.x - pt.x) * (180 / Math.PI);

            maneuverCar.setAttribute('transform', `translate(${pt.x}, ${pt.y}) rotate(${angle})`);
            if (progress < 1) {
                animFrameId = requestAnimationFrame(tick);
            }
        };
        animFrameId = requestAnimationFrame(tick);
    };

    const selectManeuver = (idx) => {
        const m = maneuvers[idx];
        if (!m) return;

        manBtns.forEach((b, i) => b.classList.toggle('is-active', i === idx));
        if (svgZoneLabel) svgZoneLabel.textContent = m.label;
        if (manBadge) manBadge.textContent = m.badge;
        if (manTitle) manTitle.textContent = m.title;
        if (manDesc) manDesc.textContent = m.desc;
        if (manTip) manTip.textContent = m.tip;
        if (manSteps) manSteps.innerHTML = m.steps.map((s) => `<li>${s}</li>`).join('');
        if (maneuverPath) maneuverPath.setAttribute('d', m.path);
        if (autodromMarkup) autodromMarkup.innerHTML = m.markup;

        animateCar();
    };

    manBtns.forEach((btn) => {
        btn.addEventListener('click', () => selectManeuver(Number(btn.dataset.maneuver)));
    });
    if (runManeuverBtn) {
        runManeuverBtn.addEventListener('click', animateCar);
    }
    selectManeuver(0);

    // 5.2 Разбор задач ПДД
    const pddQuestions = [
        {
            q: 'Разрешён ли вам обгон легкового автомобиля на нерегулируемом перекрёстке при движении по главной дороге?',
            options: [
                'Запрещён во всех случаях',
                'Разрешён при движении по главной дороге',
                'Разрешён только вне населённых пунктов'
            ],
            correct: 1,
            explanation: 'Верно! Согласно п. 11.4 ПДД РФ, на нерегулируемых перекрёстках обгон разрешён водителям, движущимся по главной дороге (знак 2.1 «Главная дорога»).',
            svg: `<svg viewBox="0 0 280 170"><rect width="280" height="170" rx="12" fill="#0B1120"/><rect x="105" y="0" width="70" height="170" fill="#1E293B"/><rect x="0" y="52" width="280" height="66" fill="#1E293B"/><line x1="140" y1="0" x2="140" y2="170" stroke="#F8FAFC" stroke-width="2" stroke-dasharray="8 8"/><g transform="translate(195, 134) rotate(45)"><rect x="-11" y="-11" width="22" height="22" fill="#FFF" stroke="#000" stroke-width="1.5"/><rect x="-7" y="-7" width="14" height="14" fill="#FACC15"/></g><rect x="148" y="114" width="20" height="34" rx="4" fill="#2563EB"/><path d="M 158 112 Q 122 85 154 30" fill="none" stroke="#C8FF2E" stroke-width="3" stroke-dasharray="5 4"/></svg>`
        },
        {
            q: 'Какой максимальный откат автомобиля назад допускается при старте на подъёме (эстакаде) на квалификационном экзамене?',
            options: [
                'Откат не должен превышать 30 сантиметров (0,3 м)',
                'Допускается откат до 1 метра',
                'Любой откат на миллиметр считается несдачей'
            ],
            correct: 0,
            explanation: 'Точно! При начале движения на наклонном участке (8–16%) откат назад не должен превышать 0,3 м (30 см) до контрольной стойки/линии.',
            svg: `<svg viewBox="0 0 280 170"><rect width="280" height="170" rx="12" fill="#0B1120"/><polygon points="20,145 250,62 250,145" fill="#1E293B" stroke="#3B82F6" stroke-width="2"/><g transform="translate(135, 92) rotate(-20)"><rect x="-24" y="-12" width="48" height="20" rx="5" fill="#C8FF2E"/><circle cx="-14" cy="10" r="5" fill="#090D16" stroke="#FFF" stroke-width="2"/><circle cx="14" cy="10" r="5" fill="#090D16" stroke="#FFF" stroke-width="2"/></g><text x="140" y="34" fill="#93C5FD" font-size="11" font-weight="800" text-anchor="middle">ЭСТАКАДА 8–16% (ДОПУСК ≤ 0,3 М)</text></svg>`
        },
        {
            q: 'Какое соотношение компрессий грудной клетки и вдохов ИВЛ применяется при проведении СЛР взрослому пострадавшему?',
            options: [
                '15 нажатий на грудину и 2 вдоха',
                '30 нажатий на грудину и 2 вдоха',
                '20 нажатий на грудину и 1 вдох'
            ],
            correct: 1,
            explanation: 'Правильно! Стандарт базовой сердечно-лёгочной реанимации взрослого пострадавшего: 30 нажатий на глубину 5–6 см и 2 вдоха искусственного дыхания.',
            svg: `<svg viewBox="0 0 280 170"><rect width="280" height="170" rx="12" fill="#0B1120"/><circle cx="140" cy="82" r="42" fill="rgba(16,185,129,0.14)" stroke="#10B981" stroke-width="2"/><path d="M 92 84 L 118 84 L 128 58 L 142 108 L 154 70 L 164 84 L 188 84" fill="none" stroke="#C8FF2E" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><text x="140" y="150" fill="#6EE7B7" font-size="11" font-weight="800" text-anchor="middle">СЛР: 30 КОМПРЕССИЙ : 2 ВДОХА</text></svg>`
        },
        {
            q: 'С каким прицепом разрешено управлять легковым автомобилем при открытой категории «B» без открытия «BE»?',
            options: [
                'С прицепом разрешённой максимальной массой не более 750 кг',
                'Управление с любым прицепом запрещено',
                'С любым прицепом массой до 3 500 кг независимо от массы авто'
            ],
            correct: 0,
            explanation: 'Верно! Категория «B» даёт право управлять легковым автомобилем, сцепленным с прицепом, разрешённая максимальная масса которого не превышает 750 кг (в нашей очной базе есть учебный прицеп!).',
            svg: `<svg viewBox="0 0 280 170"><rect width="280" height="170" rx="12" fill="#0B1120"/><line x1="20" y1="122" x2="260" y2="122" stroke="#475569" stroke-width="3"/><rect x="135" y="86" width="75" height="28" rx="6" fill="#2563EB"/><circle cx="152" cy="116" r="7" fill="#090D16" stroke="#FFF" stroke-width="2"/><circle cx="192" cy="116" r="7" fill="#090D16" stroke="#FFF" stroke-width="2"/><line x1="115" y1="106" x2="135" y2="106" stroke="#C8FF2E" stroke-width="3"/><rect x="65" y="90" width="50" height="24" rx="4" fill="#10B981"/><circle cx="90" cy="116" r="7" fill="#090D16" stroke="#FFF" stroke-width="2"/><text x="140" y="48" fill="#C8FF2E" font-size="11" font-weight="800" text-anchor="middle">КАТЕГОРИЯ «B» + ПРИЦЕП ≤ 750 КГ</text></svg>`
        }
    ];

    let pddIdx = 0;
    let pddScore = 0;
    let pddLocked = false;

    const pddProgress = document.getElementById('pddProgress');
    const pddScoreBadge = document.getElementById('pddScoreBadge');
    const pddIllustration = document.getElementById('pddIllustration');
    const pddQuestionTitle = document.getElementById('pddQuestionTitle');
    const pddOptionsList = document.getElementById('pddOptionsList');
    const pddExplanationBox = document.getElementById('pddExplanationBox');
    const pddNextBtn = document.getElementById('pddNextBtn');
    const pddResetBtn = document.getElementById('pddResetBtn');

    const renderPdd = () => {
        const item = pddQuestions[pddIdx];
        if (!item || !pddOptionsList) return;
        pddLocked = false;

        if (pddProgress) pddProgress.textContent = `Вопрос ${pddIdx + 1} из ${pddQuestions.length}`;
        if (pddScoreBadge) pddScoreBadge.textContent = `Правильных ответов: ${pddScore} из ${pddQuestions.length}`;
        if (pddIllustration) pddIllustration.innerHTML = item.svg;
        if (pddQuestionTitle) pddQuestionTitle.textContent = item.q;
        if (pddExplanationBox) pddExplanationBox.hidden = true;
        if (pddNextBtn) pddNextBtn.hidden = true;

        pddOptionsList.innerHTML = item.options.map((opt, i) => `
            <button type="button" class="pdd-opt-btn" data-pdd-opt="${i}">${opt}</button>
        `).join('');

        pddOptionsList.querySelectorAll('[data-pdd-opt]').forEach((btn) => {
            btn.addEventListener('click', () => {
                if (pddLocked) return;
                pddLocked = true;
                const choice = Number(btn.dataset.pddOpt);
                const isRight = choice === item.correct;
                if (isRight) pddScore++;

                if (pddScoreBadge) pddScoreBadge.textContent = `Правильных ответов: ${pddScore} из ${pddQuestions.length}`;

                pddOptionsList.querySelectorAll('[data-pdd-opt]').forEach((b, idx) => {
                    b.disabled = true;
                    if (idx === item.correct) b.classList.add('is-correct');
                    else if (idx === choice) b.classList.add('is-wrong');
                });

                if (pddExplanationBox) {
                    pddExplanationBox.textContent = item.explanation;
                    pddExplanationBox.hidden = false;
                }
                if (pddNextBtn) {
                    pddNextBtn.hidden = false;
                    pddNextBtn.querySelector('span').textContent = pddIdx < pddQuestions.length - 1 ? 'Следующий вопрос' : 'Пройти заново';
                }
            });
        });
    };

    if (pddNextBtn) {
        pddNextBtn.addEventListener('click', () => {
            if (pddIdx < pddQuestions.length - 1) {
                pddIdx++;
            } else {
                pddIdx = 0;
                pddScore = 0;
            }
            renderPdd();
        });
    }
    if (pddResetBtn) {
        pddResetBtn.addEventListener('click', () => {
            pddIdx = 0;
            pddScore = 0;
            renderPdd();
        });
    }
    renderPdd();

    // 5.3 Симулятор реакции и тормозного пути
    let currentSpeed = 60;
    let lastReactMs = null;
    let reactState = 'idle';
    let reactStartTs = 0;
    let greenTimeout = null;
    let yellowTimeout = null;

    const speedBtns = document.querySelectorAll('[data-speed]');
    const reactionGameBtn = document.getElementById('reactionGameBtn');
    const lampRed = document.getElementById('lampRed');
    const lampYellow = document.getElementById('lampYellow');
    const lampGreen = document.getElementById('lampGreen');
    const reactText = document.getElementById('reactText');
    const reactHint = document.getElementById('reactHint');
    const statReactTime = document.getElementById('statReactTime');
    const statReactMeters = document.getElementById('statReactMeters');
    const statTotalStop = document.getElementById('statTotalStop');

    const setLamps = (r, y, g) => {
        lampRed?.classList.toggle('is-red', r);
        lampYellow?.classList.toggle('is-yellow', y);
        lampGreen?.classList.toggle('is-green', g);
    };

    const updateStopStats = (ms) => {
        const vMs = currentSpeed / 3.6;
        const reactDist = vMs * (ms / 1000);
        const brakeDist = (vMs * vMs) / (2 * 0.7 * 9.81);
        const total = reactDist + brakeDist;

        if (statReactTime) statReactTime.textContent = `${ms} мс`;
        if (statReactMeters) statReactMeters.textContent = `${reactDist.toFixed(1)} м`;
        if (statTotalStop) statTotalStop.textContent = `${total.toFixed(1)} м`;
    };

    speedBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            currentSpeed = Number(btn.dataset.speed);
            speedBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
            if (lastReactMs !== null) updateStopStats(lastReactMs);
        });
    });

    if (reactionGameBtn) {
        reactionGameBtn.addEventListener('click', () => {
            if (reactState === 'idle') {
                reactState = 'waiting';
                setLamps(true, false, false);
                if (reactText) reactText.textContent = 'Приготовьтесь... Ждите зелёный!';
                if (reactHint) reactHint.textContent = 'Не нажимайте раньше времени';

                yellowTimeout = setTimeout(() => {
                    if (reactState === 'waiting') setLamps(true, true, false);
                }, 850);

                const delay = Math.floor(Math.random() * 2000) + 1500;
                greenTimeout = setTimeout(() => {
                    setLamps(false, false, true);
                    reactStartTs = performance.now();
                    reactState = 'ready';
                    if (reactText) reactText.textContent = 'ТОРМОЗИТЕ! ЖМИТЕ СЕЙЧАС!';
                    if (reactHint) reactHint.textContent = 'Максимально быстрый клик!';
                }, delay);
            } else if (reactState === 'waiting') {
                clearTimeout(greenTimeout);
                clearTimeout(yellowTimeout);
                reactState = 'idle';
                setLamps(true, false, false);
                if (reactText) reactText.textContent = 'Фальстарт! Слишком рано';
                if (reactHint) reactHint.textContent = 'Нажмите ещё раз для новой попытки';
            } else if (reactState === 'ready') {
                const ms = Math.max(90, Math.round(performance.now() - reactStartTs));
                lastReactMs = ms;
                reactState = 'idle';
                updateStopStats(ms);
                if (reactText) reactText.textContent = `Ваша реакция: ${ms} мс!`;
                if (reactHint) {
                    reactHint.textContent = ms < 320
                        ? 'Отличная реакция! Нажмите, чтобы проверить ещё раз.'
                        : 'Замер рассчитан! Нажмите, чтобы улучшить результат.';
                }
            }
        });
    }

    /* ----------------------------------------------------------------------
       6. АККОРДЕОН ЧАСТЫХ ВОПРОСОВ (FAQ)
    ---------------------------------------------------------------------- */
    document.querySelectorAll('.faq-trigger').forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const item = trigger.closest('.faq-item');
            const content = item?.querySelector('.faq-content');
            if (!item || !content) return;

            const isOpen = item.classList.contains('is-open');
            item.classList.toggle('is-open', !isOpen);
            trigger.setAttribute('aria-expanded', String(!isOpen));
            content.hidden = isOpen;
        });
    });

    /* ----------------------------------------------------------------------
       7. МОДАЛЬНЫЕ ОКНА: ЗАПИСЬ, ПРЕДПРОСМОТР 5 PDF И ЛАЙТБОКС
    ---------------------------------------------------------------------- */
    const enrollModal = document.getElementById('enrollModal');
    const modalFormView = document.getElementById('modalFormView');
    const modalSuccessView = document.getElementById('modalSuccessView');
    const enrollModalTopic = document.getElementById('enrollModalTopic');
    const modalTopicInput = document.getElementById('modalTopicInput');

    const pdfModal = document.getElementById('pdfModal');
    const pdfModalTitle = document.getElementById('pdfModalTitle');
    const pdfViewerFrame = document.getElementById('pdfViewerFrame');
    const pdfDownloadBtn = document.getElementById('pdfDownloadBtn');
    const pdfOpenExternal = document.getElementById('pdfOpenExternal');

    const lightboxModal = document.getElementById('lightboxModal');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');

    let lastFocusedEl = null;

    const lockScroll = (locked) => {
        document.body.style.overflow = locked ? 'hidden' : '';
    };

    const openEnrollModal = (topicText) => {
        if (!enrollModal) return;
        lastFocusedEl = document.activeElement;
        const cleanTopic = topicText || 'Категория «B» — 60 000 ₽ (Очное обучение • Всё включено)';
        if (enrollModalTopic) enrollModalTopic.textContent = `Тема: ${cleanTopic}`;
        if (modalTopicInput) modalTopicInput.value = cleanTopic;
        if (modalFormView) modalFormView.hidden = false;
        if (modalSuccessView) modalSuccessView.hidden = true;
        enrollModal.hidden = false;
        lockScroll(true);
        setTimeout(() => document.getElementById('modalName')?.focus(), 80);
    };

    const closeEnrollModal = () => {
        if (!enrollModal) return;
        enrollModal.hidden = true;
        lockScroll(false);
        lastFocusedEl?.focus?.();
    };

    document.querySelectorAll('[data-open-modal]').forEach((btn) => {
        btn.addEventListener('click', () => openEnrollModal(btn.dataset.openModal));
    });

    if (calcSubmitBtn) {
        calcSubmitBtn.addEventListener('click', () => openEnrollModal(currentCalcSummaryText));
    }

    document.querySelectorAll('[data-close-modal]').forEach((el) => {
        el.addEventListener('click', closeEnrollModal);
    });

    // Открытие предпросмотра PDF
    const openPdfPreview = (pdfPath, title) => {
        if (!pdfModal || !pdfViewerFrame) return;
        lastFocusedEl = document.activeElement;
        if (pdfModalTitle) pdfModalTitle.textContent = title || 'Официальный документ';
        pdfViewerFrame.src = pdfPath;
        if (pdfDownloadBtn) pdfDownloadBtn.href = pdfPath;
        if (pdfOpenExternal) pdfOpenExternal.href = pdfPath;
        pdfModal.hidden = false;
        lockScroll(true);
        pdfModal.querySelector('[data-close-pdf].pdf-dialog__close')?.focus();
    };

    const closePdfPreview = () => {
        if (!pdfModal || !pdfViewerFrame) return;
        pdfModal.hidden = true;
        pdfViewerFrame.src = 'about:blank';
        lockScroll(false);
        lastFocusedEl?.focus?.();
    };

    document.querySelectorAll('[data-preview-pdf]').forEach((btn) => {
        btn.addEventListener('click', () => {
            openPdfPreview(btn.dataset.previewPdf, btn.dataset.previewTitle);
        });
    });

    document.querySelectorAll('[data-close-pdf]').forEach((el) => {
        el.addEventListener('click', closePdfPreview);
    });

    // Лайтбокс галереи
    const closeLightbox = () => {
        if (!lightboxModal) return;
        lightboxModal.hidden = true;
        if (lightboxImg) lightboxImg.src = '';
        lockScroll(false);
        lastFocusedEl?.focus?.();
    };

    document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
        btn.addEventListener('click', () => {
            if (!lightboxModal || !lightboxImg) return;
            lastFocusedEl = document.activeElement;
            lightboxImg.src = btn.dataset.lightboxSrc;
            lightboxImg.alt = btn.dataset.lightboxCaption || 'Фото очного учебного процесса';
            if (lightboxCaption) lightboxCaption.textContent = btn.dataset.lightboxCaption || '';
            lightboxModal.hidden = false;
            lockScroll(true);
            lightboxModal.querySelector('.lightbox-dialog__close')?.focus();
        });
    });

    document.querySelectorAll('[data-close-lightbox]').forEach((el) => {
        el.addEventListener('click', closeLightbox);
    });

    // Закрытие всех модалок по клавише Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (enrollModal && !enrollModal.hidden) closeEnrollModal();
            if (pdfModal && !pdfModal.hidden) closePdfPreview();
            if (lightboxModal && !lightboxModal.hidden) closeLightbox();
            closeMobileMenu();
        }
    });

    /* ----------------------------------------------------------------------
       8. МАСКА ВВОДА ТЕЛЕФОНА +7 (___) ___-__-__ И ОТПРАВКА ФОРМ
    ---------------------------------------------------------------------- */
    const formatPhoneValue = (raw) => {
        let digits = raw.replace(/\D/g, '');
        if (!digits) return '';
        if (digits[0] === '8' || digits[0] === '7') {
            digits = '7' + digits.slice(1);
        } else if (digits[0] === '9') {
            digits = '7' + digits;
        } else {
            digits = '7' + digits;
        }
        digits = digits.slice(0, 11);

        let formatted = '+7';
        if (digits.length > 1) formatted += ` (${digits.slice(1, 4)}`;
        if (digits.length >= 5) formatted += `) ${digits.slice(4, 7)}`;
        if (digits.length >= 8) formatted += `-${digits.slice(7, 9)}`;
        if (digits.length >= 10) formatted += `-${digits.slice(9, 11)}`;
        return formatted;
    };

    document.querySelectorAll('[data-phone-mask]').forEach((input) => {
        input.addEventListener('focus', () => {
            if (!input.value) input.value = '+7 (';
        });
        input.addEventListener('blur', () => {
            if (input.value === '+7 (' || input.value === '+7') input.value = '';
        });
        input.addEventListener('input', (e) => {
            const rawDigits = input.value.replace(/\D/g, '');
            if (e.inputType && e.inputType.startsWith('delete') && rawDigits.length <= 1) {
                input.value = '';
                return;
            }
            input.value = formatPhoneValue(input.value);
        });
    });

    // Toast уведомление
    const successToast = document.getElementById('successToast');
    const closeToastBtn = document.getElementById('closeToastBtn');
    let toastTimer = null;

    const showSuccessToast = () => {
        if (!successToast) return;
        successToast.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            successToast.hidden = true;
        }, 6500);
    };

    if (closeToastBtn && successToast) {
        closeToastBtn.addEventListener('click', () => {
            successToast.hidden = true;
        });
    }

    // Обработка форм записи (секционной и модальной)
    document.querySelectorAll('[data-lead-form]').forEach((form) => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const errorBox = form.querySelector('[data-form-error]');
            const nameInput = form.querySelector('input[name="Имя"]');
            const phoneInput = form.querySelector('input[name="Телефон"]');
            const submitBtn = form.querySelector('button[type="submit"]');

            const nameVal = nameInput ? nameInput.value.trim() : '';
            const phoneDigits = phoneInput ? phoneInput.value.replace(/\D/g, '') : '';

            if (nameVal.length < 2) {
                if (errorBox) {
                    errorBox.textContent = 'Пожалуйста, укажите ваше имя (минимум 2 символа).';
                    errorBox.hidden = false;
                }
                nameInput?.focus();
                return;
            }

            if (phoneDigits.length < 11) {
                if (errorBox) {
                    errorBox.textContent = 'Введите полный 10-значный номер телефона после +7.';
                    errorBox.hidden = false;
                }
                phoneInput?.focus();
                return;
            }

            if (errorBox) errorBox.hidden = true;

            const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<span>Отправляем заявку...</span>';
            }

            const formData = new FormData(form);
            const payload = JSON.stringify(Object.fromEntries(formData));

            try {
                const res = await fetch('https://api.web3forms.com/submit', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: payload
                });
                if (!res.ok) {
                    console.warn('Web3Forms response status:', res.status);
                }
            } catch (err) {
                console.warn('Offline / local submission fallback:', err);
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnHtml;
                    refreshIcons();
                }
            }

            form.reset();

            if (form.closest('#enrollModal')) {
                if (modalFormView) modalFormView.hidden = true;
                if (modalSuccessView) modalSuccessView.hidden = false;
            } else {
                showSuccessToast();
            }
        });
    });
});
