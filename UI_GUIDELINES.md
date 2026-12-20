# UI_GUIDELINES.md — Material 3 Expressive (Camera App)

Инструкция для разработки UI-слоя приложения камеры на Jetpack Compose + Material 3 Expressive.

---

## 1. Зависимости и версии

- **Compose BOM:** `androidx.compose:compose-bom:2026.12.00` (Compose `1.13.x`, требует Kotlin 2.2+, `compileSdk 37.1`).
- **Material 3:** `androidx.compose.material3:material3:1.5.0` (из BOM).
- **Shapes / Morphing:** `androidx.graphics:graphics-shapes` (для прямого `Morph` / `RoundedPolygon`).
- **Аннотации `@OptIn`:** В `material3:1.5.0` основные компоненты Expressive (`ToggleButton`, `FloatingToolbar`, `ButtonGroup`, расширенные `Shapes`) стабильны. Для `MaterialShapes`, `MaterialExpressiveTheme` и отдельных перегрузок использовать `@OptIn(ExperimentalMaterial3ExpressiveApi::class)` только там, где требует компилятор.

---

## 2. Тема, цвет и типографика (Тёмный интерфейс камеры)

### Цветовая схема
- **Всегда тёмная тема.** В M3 Expressive нет `expressiveDarkColorScheme()`, поэтому использовать `dynamicDarkColorScheme(context)` (Android 12+) или кастомный `darkColorScheme(...)`.
- **Поверхности:** Не использовать устаревший `surfaceColorAtElevation()`. Использовать тональную шкалу:
  - Подложка видоискателя: чистый чёрный / `surfaceContainerLowest`.
  - Плавающие панели, тулбары, группы кнопок: `surfaceContainerHigh` / `surfaceContainerHighest` (допускается контролируемая прозрачность поверх превью).
  - Активные состояния и главные акценты: `primary` / `onPrimary`, `primaryContainer` / `onPrimaryContainer`, `secondaryContainer` / `onSecondaryContainer`.

### Типографика
- Использовать расширенные emphasized-стили `MaterialTheme.typography` (`labelMediumEmphasized`, `labelLargeEmphasized`, `titleMediumEmphasized` и др.) для активных режимов съёмки, зума (`0.6x / 1x / 2x / 5x`) и HUD-индикаторов.
- Для динамических чисел (таймер записи, экспозиция, ISO, зум) обязательно задавать `fontFeatureSettings = "tnum"` (табулярные цифры, чтобы текст не «прыгал»).

---

## 3. Система анимаций (`MotionScheme`)

- В корневой теме активировать expressive-пружины: `MaterialTheme(motionScheme = MotionScheme.expressive(), ...)` (или `MaterialExpressiveTheme`).
- Всегда брать спеки из `MaterialTheme.motionScheme` (не хардкодить `tween` для физических переходов):
  - **Spatial** (`fastSpatialSpec()`, `defaultSpatialSpec()`, `slowSpatialSpec()`) — **только для геометрии**: позиция, размер, масштаб, скругление, морфинг форм (`dampingRatio < 1.0`, естественный отскок).
  - **Effects** (`fastEffectsSpec()`, `defaultEffectsSpec()`, `slowEffectsSpec()`) — **только для цвета и прозрачности**: `alpha`, `color` (`dampingRatio = 1.0`, без overshoot).

---

## 4. Панель режимов камеры (`FloatingToolbar`)

- Использовать `HorizontalFloatingToolbar` (портрет, внизу) и `VerticalFloatingToolbar` (альбомная ориентация, сбоку).
- **Цвета:**
  - `FloatingToolbarDefaults.standardFloatingToolbarColors()` — базовый спокойный стиль.
  - `FloatingToolbarDefaults.vibrantFloatingToolbarColors()` — акцентный стиль (при наличии привязанного FAB использовать парные `StandardFloatingActionButton` / `VibrantFloatingActionButton`).
- **Отступы и размещение:**
  - Внутренние отступы: `FloatingToolbarDefaults.ContentPadding`.
  - Отступ от края экрана: `FloatingToolbarDefaults.ScreenOffset` (`Modifier.align(Alignment.BottomCenter).offset(y = -FloatingToolbarDefaults.ScreenOffset)`).
  - В дереве Compose располагать тулбар **до** прокручиваемого контента и поднимать через `.zIndex(1f)` (требование a11y).
  - Не совмещать `FloatingToolbar` с `NavigationBar` на одном экране.

---

## 5. Переключатель объективов и быстрые кнопки (`ButtonGroup`, `ToggleButton`, `IconButton`)

### Connected Button Group (переключатель модулей `0.6x / 1x / 2x / 5x`)
- **Запрещено использовать устаревший `SegmentedButton`.** Вместо него использовать Connected Button Group на базе `Row` + `ToggleButton`:
  - Интервал между кнопками: `Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween)`.
  - Формы границ задавать через:
    - первый элемент: `ButtonGroupDefaults.connectedLeadingButtonShapes()`
    - средние элементы: `ButtonGroupDefaults.connectedMiddleButtonShapes()`
    - последний элемент: `ButtonGroupDefaults.connectedTrailingButtonShapes()`
  - Для single-select обязательно добавлять `Modifier.semantics { role = Role.RadioButton }`.
- Для эффекта пружинного расширения нажатой кнопки со сжатием соседей использовать `ButtonGroup` + `customItem` + `Modifier.animateWidth(interactionSource)`.

### Круглые и овальные `IconButton` (вспышка, HDR, смена камеры, таймер)
- Использовать перегрузки с параметром `shapes` для морфинга формы:
  - Обычная кнопка: `FilledTonalIconButton(..., shapes = IconButtonDefaults.shapes())`.
  - Переключатель: `FilledIconToggleButton(..., shapes = IconButtonDefaults.toggleableShapes())`.
- Ширину контейнера задавать через `IconButtonDefaults.smallContainerSize(widthOption = ...)` (`Narrow`, `Uniform` — круг, `Wide` — овал/капсула). Минимальная область нажатия остаётся 48×48 dp.
- **Ограничение:** встроенный морфинг работает только если все переданные формы (`shape`, `pressedShape`, `checkedShape`) являются `CornerBasedShape`.

---

## 6. Формы и морфинг кнопки затвора (`Shapes`, `MaterialShapes`)

### Шкала `MaterialTheme.shapes` (`ShapeDefaults`)
Доступны токены: `extraSmall` (4dp), `small` (8dp), `medium` (12dp), `large` (16dp), `largeIncreased` (20dp), `extraLarge` (28dp), `extraLargeIncreased` (32dp), `extraExtraLarge` (48dp).
> **Внимание (`material3:1.5.0`):** при вызове `Shapes.copy()` явно передавать `largeIncreased`, `extraLargeIncreased` и `extraExtraLarge` (в `1.5.0` есть баг сброса этих полей при частичном `copy()`).

### Морфинг кнопки спуска затвора
- Для переходов состояния затвора (например, фото `MaterialShapes.Circle` ↔ видеозапись `MaterialShapes.Square`, таймер/серия `MaterialShapes.Cookie9Sided` / `SoftBurst`) использовать:
  1. `remember { Morph(start = MaterialShapes.Circle, end = MaterialShapes.Square) }`
  2. Анимацию `progress` через `animateFloatAsState(..., animationSpec = MaterialTheme.motionScheme.defaultSpatialSpec())`
  3. Отрисовку через `morph.toPath(progress, path)` в `Modifier.drawWithCache` или кастомный `Shape`.

---

## 7. Чек-лист перед сдачей UI-кода

- [ ] Используется `MaterialTheme.motionScheme`: `Spatial` для геометрии, `Effects` для цвета/альфы.
- [ ] Нет `SegmentedButton` и нет `surfaceColorAtElevation()`.
- [ ] Для Connected Button Group (зум) заданы `connected*ButtonShapes()` и `Role.RadioButton`.
- [ ] Все числа в HUD камеры используют `fontFeatureSettings = "tnum"`.
- [ ] `FloatingToolbar` использует `FloatingToolbarDefaults.ScreenOffset` и `.zIndex(1f)`.
- [ ] Тёмная тема опирается на `surfaceContainer*` и `primaryContainer` / `secondaryContainer`.