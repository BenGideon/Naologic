# Session Summary — Work Order Schedule Timeline

**Date:** 2026-02-20
**Goal:** Build a pixel-perfect Angular 21 Work Order Schedule Timeline app for a frontend technical test.

---

## Design Reference

**Sketch file:** `FE Take-Home Challenge.sketchcloud` (open in Sketch)
**Sketch MCP:** Connected and used to inspect all 8 design frames.

### Frames inspected
| Frame | Description |
|---|---|
| Work Order Schedule - Default | Main timeline view (Month zoom) |
| Options CTA Controls (shown on hover) | Three-dot menu visible on bar hover |
| Edit and Delete Controls Expanded | Three-dot dropdown open (Edit / Delete) |
| View Selection | Timescale dropdown open (Hour / Day / Week / Month) |
| Create New Event - With Selection | Panel open, form filled |
| Create New Event - Placeholder and Defaults | Panel open, empty/default state |
| Create New Event - Active Text Field | Panel with active text input |
| Create New Event - Status Dropdown | Panel with status dropdown expanded |

### Design Tokens Extracted

**Layout**
- Canvas: 1440px wide
- Left panel (Work Centers): 380px fixed
- Timeline area: starts at x=483, horizontally scrollable
- Row height: 48px
- Top nav bar: 50px
- Column width — Month: 114px | Week: 120px | Day: 50px

**Create/Edit Panel**
- Panel width: 591px, slides in from right
- Overlay: `#f7f9fc` at 50% opacity
- Header divider at y=82
- Panel title: size 20, color `#2f3059`
- Subtitle: size 16, color `#687196`
- 4 form fields, each 543×62px, spaced 86px apart
- Cancel + Create buttons: 66×32px

**Colors**
| Token | Value |
|---|---|
| Primary brand | `#3e40db` |
| Dark text | `#030929` |
| Panel title | `#2f3059` |
| Secondary / labels | `#687196` |
| Page background | `#ffffff` |
| Grid background | `#f7f9fc` |
| Row alternate | `#fafbfd` |
| Row hover | `#eef0ff` |
| Dividers | `#e6ebf0` |
| Current month bg | `#d4d7ff` |

**Status Badge & Bar Colors**
| Status | Bar BG | Bar Border | Badge BG | Badge Text |
|---|---|---|---|---|
| Open | `#e4fdff` | `#cefbff` | `#e4fdff` | `#00b0bf` |
| In Progress | `#edeeff` | `#dee0ff` | `#d6d8ff` | `#3e40db` |
| Complete | `#f8fff3` | `#d1fab3` | `#e1ffcc` | `#08a268` |
| Blocked | `#fffcf1` | `#fff5cf` | `#fceeb5` | `#b13600` |

**Typography** (all Circular Std)
| Element | Size | Color |
|---|---|---|
| Page title | ~28px bold | `#030929` |
| Panel title | 20px | `#2f3059` |
| Panel subtitle | 16px | `#687196` |
| Column headers / labels | 14px | `#687196` |
| Work center names | 14px | `#030929` |
| Bar text | 14px | `#030929` |
| Badge text | 14px | varies |
| Timescale label | 13px | `#687196` |
| Timescale value | 13px | `#3e40db` |

---

## What Was Built

### Tech Stack
- **Angular 21** (standalone components, signals)
- **TypeScript** strict mode
- **SCSS** for all styling
- **Reactive Forms** (FormGroup, FormControl, Validators)
- **`@ng-select/ng-select` v21** for dropdowns
- **`@ng-bootstrap/ng-bootstrap` v20** for datepicker
- **`bootstrap` v5** (peer dep for ng-bootstrap)
- **`@angular/localize`** (peer dep for ng-bootstrap)

### File Structure
```
src/
├── styles/
│   ├── styles.scss                      ← global design tokens, resets; @use partials
│   └── partials/
│       ├── _ng-select.scss              ← all ng-select base overrides
│       └── _ngb-datepicker.scss         ← all ngb-datepicker overrides
├── main.ts                              ← bootstraps app
└── app/
    ├── app.ts                           ← root component (renders <app-work-order-layout>)
    ├── app.config.ts                    ← Angular providers
    ├── assets/
    │   └── images/
    │       ├── logo.png                 ← Naologic logo (used in header)
    │       └── Nao_Icons/Line/Arrow/Simple/
    │           ├── Down.png
    │           └── Down.svg             ← used as ng-select arrow replacement
    ├── models/
    │   ├── work-center.model.ts         ← WorkCenterDocument interface
    │   ├── work-order.model.ts          ← WorkOrderDocument + WorkOrderStatus type
    │   ├── zoom-level.model.ts          ← ZoomLevel type + COLUMN_WIDTHS constant
    │   ├── timeline-column.model.ts     ← TimelineColumn interface
    │   ├── bar-position.model.ts        ← BarPosition interface
    │   └── panel-open-config.model.ts   ← PanelOpenConfig interface
    ├── data/
    │   └── sample-data.ts               ← 5 work centers, 7 work orders (complete, in-progress, blocked, open)
    ├── services/
    │   └── work-order.service.ts        ← signals-based state, CRUD, overlap detection
    ├── layouts/
    │   ├── header/
    │   │   ├── header.component.ts      ← top nav bar
    │   │   ├── header.component.html    ← Naologic logo image
    │   │   └── header.component.scss    ← nav styles
    │   ├── page-title/
    │   │   ├── page-title.component.ts  ← page heading wrapper; uses <ng-content> for title text
    │   │   ├── page-title.component.html ← .page-header div + <h1> with ng-content
    │   │   └── page-title.component.scss ← .page-header padding + .page-title styles
    │   └── work-order-layout/
    │       ├── work-order-layout.component.ts   ← layout shell; imports Header, PageTitle, Timeline
    │       ├── work-order-layout.component.html ← <app-header> + <app-page-title> + <app-timeline>
    │       └── work-order-layout.component.scss ← :host flex-column chain; fills full viewport height
    ├── components/
    │   ├── buttons/
    │   │   ├── button.component.ts      ← reusable Button (variant: primary|secondary)
    │   │   ├── button.component.html    ← <button> with ng-content, [class], [disabled]
    │   │   └── button.component.scss    ← .btn--primary / .btn--secondary styles
    │   ├── badge/
    │   │   ├── badge.component.ts       ← reusable Badge (@Input variant: WorkOrderStatus)
    │   │   ├── badge.component.html     ← <span class="badge badge--{{ variant }}"> + ng-content
    │   │   └── badge.component.scss     ← .badge--open/in-progress/complete/blocked styles
    │   ├── form-field/
    │   │   ├── form-field.component.ts  ← reusable FormField (type: text|dropdown|datepicker)
    │   │   ├── form-field.component.html ← @switch on type; label[for], input[id], ng-select[labelForId], datepicker div
    │   │   └── form-field.component.scss ← .form-field, .field-label, .field-input, .date-display, .field-error
    │   └── work-order-bar/
    │       ├── work-order-bar.component.ts   ← bar; isMenuOpen flag; imports BadgeComponent + dropdown
    │       ├── work-order-bar.component.html ← bar with <app-badge> + <app-work-order-edit-menu-dropdown>
    │       ├── work-order-bar.component.scss ← status colors; &--menu-open { z-index: 100 }
    │       └── work-order-edit-menu-dropdown/
    │           ├── work-order-edit-menu-dropdown.component.ts   ← ng-select sentinel pattern; @Output editClicked/deleteClicked/menuOpenChange
    │           ├── work-order-edit-menu-dropdown.component.html ← ng-select action-menu-select trigger
    │           └── work-order-edit-menu-dropdown.component.scss ← .dot styles; :host-context visibility rules
    └── features/
        ├── timeline/
        │   ├── timeline.component.ts    ← orchestrator: zoom, allBars computed, scroll, click, panel
        │   ├── timeline.component.html  ← scroll wrapper, <app-vertical-indicator>, <app-timeline-table>
        │   ├── timeline.component.scss  ← page header, wrapper only
        │   ├── indicators/
        │   │   ├── vertical-indicator/
        │   │   │   ├── vertical-indicator.component.ts   ← @Input leftPx; @HostBinding('style.left.px'); empty template
        │   │   │   └── vertical-indicator.component.scss ← :host styles (position:absolute, width:1px, primary color)
        │   │   └── current-date-indicator/
        │   │       ├── current-date-indicator.component.ts   ← @Input zoom; get label() → Today/Current Week/Current Month
        │   │       ├── current-date-indicator.component.html ← badge div + label span
        │   │       └── current-date-indicator.component.scss ← :host absolute top:0 z-index:10; badge + label styles
        │   ├── add-work-order-btn/
        │   │   ├── add-work-order-btn.component.ts   ← @Input isFirst; @HostBinding first-row class; @Output addClicked
        │   │   ├── add-work-order-btn.component.html ← tooltip div + button
        │   │   └── add-work-order-btn.component.scss ← :host absolute; first-row flips tooltip below; pointer-events strategy
        │   └── timeline-table/
        │       ├── timeline-table.component.ts   ← hover state; colWidth/currentLabel helpers; imports from models
        │       ├── timeline-table.component.html ← semantic <table> with sticky col + bars + fill row + add-work-order-btn
        │       └── timeline-table.component.scss ← all table/cell/header/bar-row styles; .timeline-row--fill; .timeline-row--first
        ├── timescale-controls/
        │   ├── timescale-controls.component.ts   ← zoom dropdown (Hour/Day/Week/Month)
        │   ├── timescale-controls.component.html ← ng-select bound to zoom
        │   └── timescale-controls.component.scss ← custom SVG arrow via CSS
        └── work-order-panel/
            ├── work-order-panel.component.ts   ← thin orchestrator: form build, submit/cancel
            ├── work-order-panel.component.html ← overlay + panel shell (uses sub-components)
            ├── work-order-panel.component.scss ← overlay + slide-in animation only
            ├── panel-header/
            │   ├── panel-header.component.ts   ← title, subtitle, Cancel/Create buttons
            │   ├── panel-header.component.html ← uses <app-button> for both actions
            │   └── panel-header.component.scss ← header layout only (no button styles)
            └── work-order-form/
                ├── work-order-form.component.ts   ← form container: control getters, endDateErrors
                ├── work-order-form.component.html ← 4× <app-form-field> + overlap error
                └── work-order-form.component.scss ← .panel-form, .status-badge, .overlap-error only
```

### Features Implemented

**Required deliverables (all done):**
- [x] Timeline grid with Hour / Day / Week / Month zoom levels
- [x] Work order bars color-coded by status
- [x] Three-dot actions menu (Edit / Delete) on hover
- [x] Slide-out create/edit panel from right
- [x] Reactive Forms with ng-select (status) + ngb-datepicker (dates)
- [x] Form validation: required, end-after-start, overlap detection
- [x] Overlap detection with error message (no save on conflict)
- [x] Click empty timeline area → opens Create panel, pre-fills start date
- [x] Current period highlighted column + vertical today line
- [x] Row hover state synchronized (left panel + timeline grid)
- [x] Scroll auto-centers on today on load and zoom change
- [x] Sample data: 5 work centers, 7 work orders, all 4 statuses
- [x] README.md with setup, approach, libraries used

**Bonus:**
- [ ] localStorage persistence
- [x] Smooth panel slide-out animation (closes mirroring the slide-in)
- [ ] Keyboard navigation
- [ ] Additional polish

### Key Implementation Notes

**Bar positioning formula:**
```
leftPx  = (startDate - rangeStart) / columnDurationMs * columnWidthPx
widthPx = (endDate   - startDate)  / columnDurationMs * columnWidthPx
```

**Overlap detection:**
```typescript
overlap = newStart < existingEnd && newEnd > existingStart
// Excludes the order being edited (by docId)
```

**Column counts (each side of today):**
- Hour view: ±24 hours
- Day view: ±21 days (~3 weeks each side)
- Week view: ±12 weeks (~3 months each side)
- Month view: ±8 months

**Column widths (px):**
- Hour: 80px | Day: 50px | Week: 120px | Month: 114px

**ng-select arrow customization:**
- `ng-arrow-tmp` template removed in v21 — CSS-only solution used
- `.ng-arrow-wrapper { background-image: url('/assets/Nao_Icons/Line/Arrow/Simple/Down.svg') }`
- `.ng-arrow { display: none }`

**Work center names (matching Sketch design):**
- Genesis Hardware, Rodriques Electrics, Konsulting Inc, McMarrow Distribution, Spartan Manufacturing

**Folder structure rationale:**
- `src/app/components/` — presentational building blocks: domain-agnostic UI primitives (`buttons/`, `badge/`, `form-field/`) and data-driven display components with no business logic (`work-order-bar/`)
- `src/app/features/` — domain-specific orchestrators: components that own state, call services, or coordinate child components (timeline, work-order-panel, timescale-controls)
- `src/app/layouts/` — app shell components (header, page-title, work-order-layout)
- `src/app/utils/` — pure helper functions with no Angular dependencies (date.utils.ts)

**Reusable ButtonComponent (`components/buttons/`):**
- `@Input() variant: 'primary' | 'secondary'` — controls styling
- `@Input() type: 'button' | 'submit' | 'reset'` — native button type
- `@Input() disabled: boolean` — disables interaction + applies 0.5 opacity
- `@Output() clicked` — emits on click
- Uses `<ng-content>` for label — no business logic, fully reusable
- Button styles removed from `panel-header.component.scss`; now live exclusively in `button.component.scss`

**Reusable FormFieldComponent (`components/form-field/`):**
- `@Input() type: 'text' | 'dropdown' | 'datepicker'` — switches rendering via `@switch`
- `@Input({ required: true }) label: string` — field label text
- `@Input({ required: true }) control: FormControl` — bound via `[formControl]`
- `@Input() placeholder: string` — placeholder for all three types
- `@Input() errors: string[]` — rendered as `<span class="field-error">` via `@for`
- `@Input() items / bindValue / bindLabel` — dropdown-specific
- `@ContentChild('labelTemplate') labelTemplate` — optional projected `<ng-template>` for custom ng-select selected-value display (used for status badge)
- Internal `showPicker` state + `@HostListener('document:click')` for datepicker toggle/dismiss
- `private static nextId` counter generates unique `fieldId` per instance
- Accessibility: `<label [for]="fieldId">`, `<input [id]="fieldId">`, `<ng-select [labelForId]="fieldId">`, datepicker div has `[id]`, `role="button"`, `tabindex="0"`, `[attr.aria-label]`, `[attr.aria-expanded]`, `(keydown.enter/space)`

**Component decomposition — work-order-panel:**
- `panel-header` — title, subtitle, Cancel/Create buttons using `<app-button>`
- `work-order-form` — 4× `<app-form-field>` + overlap error; control getters + `endDateErrors` getter; status badge projected via `<ng-template #labelTemplate>`
- `work-order-panel` — thin orchestrator: builds form, handles submit/cancel/service calls
- `work-order-name` component deleted (absorbed by `form-field`)

**work-order-form field order and datepicker behavior:**
- Form field order: Name → Status → End Date → Start Date
- Datepickers hidden by default; each `form-field` instance manages its own `showPicker` state
- Each picker closes on outside click via its own `@HostListener('document:click')`; cross-closing works naturally (clicking one date display is "outside" the other `form-field` element)
- Selecting a date auto-closes its picker via `(dateSelect)` → `onDateSelect()`
- `.date-display--open` modifier applies focus ring while picker is visible
- Status dropdown `ng-option-tmp` shows plain text label; badge only appears in selected-value slot via `ng-label-tmp` + `ngTemplateOutlet`
- `[labelForId]` (not `[inputId]`) is the correct ng-select v21 API for setting the internal input's `id`

**Global styles organization (`src/styles/`):**
- `styles.scss` moved from `src/` into `src/styles/` — all global styles now co-located
- `partials/_tokens.scss` — all CSS custom properties (`:root` design tokens) extracted here
- `partials/_ng-select.scss` — all ng-select base overrides extracted here
- `partials/_ngb-datepicker.scss` — all ngb-datepicker overrides extracted here
- `styles.scss` uses `@use './partials/tokens'`, `@use './partials/ng-select'`, `@use './partials/ngb-datepicker'` (SCSS `@use` must be declared before all other rules including CSS `@import url()`)
- `angular.json` styles array updated from `"src/styles.scss"` → `"src/styles/styles.scss"`
- Variant pattern for ng-select: `class="ng-select--{variant}"` on `<ng-select>` for container styles + `[dropdownClass]="'ng-dropdown-panel--{variant}'"` for body-appended panel (panel is teleported to `<body>`, so component-scoped SCSS can't reach it — must target via global partial)

**ngb-datepicker full-width fix (`src/styles/_ngb-datepicker.scss`):**
- Root cause: `.ngb-dp-content` defaults to `display: flex`, so `width: 100%` on its child `ngb-datepicker-month` resolves against the flex container's intrinsic (content-sized) width, not the panel width
- Fix: override `.ngb-dp-content` to `display: block` → child becomes a block element and fills the parent
- `ngb-datepicker-month { display: block; width: 100% }` — expands to panel width
- `.ngb-dp-week { display: flex; width: 100% }` — each week row spans full width
- `.ngb-dp-day, .ngb-dp-weekday { flex: 1; min-width: 0 }` — cells distribute evenly across the row

**Timeline grid extracted to timeline-table component:**
- `TimelineTableComponent` — owns the `<table>`, hover signal, `colWidth()`, `currentLabel()`
  - `@Input` workCenters, columns, zoom, bars (`Record<string, BarPosition[]>`)
  - `@Output` rowClicked (`{event, workCenterId}`), editBar, deleteBar
- `TimelineComponent` — keeps scroll container (`#timelineScroll`), zoom signal, `allBars` computed, `onRowClick`, `onEditBar`, `onDeleteBar`, `scrollToToday`
- Exported from `timeline-table.component.ts`: `TimelineColumn`, `BarPosition`, `COLUMN_WIDTHS`
- `COLUMN_WIDTHS` replaces private `COLUMN_WIDTH` record — single source of truth used by both components
- Timeline HTML converted from div-based flex layout to semantic `<table>` with `position: sticky` first column (z-index 15) and header row (z-index 10)

**VerticalIndicatorComponent (`features/timeline/indicators/vertical-indicator/`):**
- Extracted from inline `<div class="today-line">` in `timeline.component.html`
- `@Input({ required: true }) leftPx: number` — pixel offset from left edge of scroll container
- `@HostBinding('style.left.px')` applies the position directly to the host element
- Empty template — the host element IS the indicator (styled via `:host` in SCSS)
- `:host` styles: `position: absolute; top: 34px; bottom: 0; width: 1px; background: var(--color-primary); opacity: 0.6; z-index: 4; pointer-events: none`
- `today-line` styles removed from `timeline.component.scss`

**BadgeComponent (`components/badge/`):**
- `@Input({ required: true }) variant: WorkOrderStatus` — typed to the 4 statuses
- Uses `<ng-content>` for label text; single source of truth for all badge styles
- `.badge--open/in-progress/complete/blocked` with status-specific bg, text, optional border
- Replaces duplicate `.status-badge` blocks that existed in both `work-order-bar.component.scss` and `work-order-form.component.scss`
- Used in `work-order-bar.component.html` for bar status badge
- Used in `work-order-form.component.html` inside `<ng-template #labelTemplate>` for ng-select selected-value display

**WorkOrderEditMenuDropdownComponent (`work-order-bar/work-order-edit-menu-dropdown/`):**
- Extracted from `work-order-bar` — owns all three-dot menu logic
- `@Output() editClicked / deleteClicked: EventEmitter<void>` — notifies parent
- `@Output() menuOpenChange: EventEmitter<boolean>` — lets the parent bar know when menu opens/closes (used for z-index elevation)
- `private setMenuOpen(value)` — single setter that updates state and emits `menuOpenChange`
- `@HostListener('document:click')` + `ElementRef` — closes menu on outside click
- Styles: `.wo-bar__menu-btn` hidden by default; `:host-context(.wo-bar:hover) .wo-bar__menu-btn { display: flex }` reveals on bar hover (cross-component boundary via `:host-context`)
- **Dropdown z-index fix:** `.wo-bar` creates its own stacking context (`position: absolute; z-index: 2`), so sibling bars at the same z-index can paint over an open dropdown. Fix: `work-order-bar` tracks `isMenuOpen` from `(menuOpenChange)` and applies `.wo-bar--menu-open { z-index: 100 }`, lifting the active bar above all siblings

**VerticalIndicatorComponent — now active:**
- `<app-vertical-indicator>` uncommented and active in `timeline.component.html`
- Import and `imports[]` entry restored in `timeline.component.ts`
- Component moved to `features/timeline/indicators/vertical-indicator/` (see folder restructure below)

**Work order bars — full row height:**
- `.wo-bar` updated: `top: 0; height: 100%; border-radius: 0` — bars now fill the full 48px row height, flush with work center cells

**Default status for new work orders:**
- `work-order-panel.component.ts` `buildForm()`: default status is `'open'` for create mode

**Sample data (`src/app/data/sample-data.ts`):**
- 7 work orders across 5 work centers (all 4 statuses represented)
- All `'open'` status orders removed except `wo-10` (Steel Frame Order #8, Spartan Manufacturing)
- `wo-10` added: Spartan Manufacturing, open, current month day 18 → next month day 10

**Panel slide-out animation (`work-order-panel`):**
- `slideOut` keyframe added to `work-order-panel.component.scss` — mirrors `slideIn` in reverse (`translateX(0) → translateX(100%)`)
- `.panel--closing` class plays the animation with `forwards` fill-mode
- `isClosing: boolean` added to `WorkOrderPanelComponent`
- Private `close()` method sets `isClosing = true`, waits 220ms (matching animation duration), then emits `closed` and resets flag
- Both `cancel()` and `submit()` route through `close()` instead of calling `closed.emit()` directly
- `[class.panel--closing]="isClosing"` bound in the template — animation triggers before the `@if` removes the DOM

**Panel header button label:**
- `panel-header.component.html` submit button label changed from static `"Create"` to `{{ isEdit ? 'Save' : 'Create' }}`
- `isEdit` input was already wired into the component; only the template needed updating

**Full viewport height layout:**
- Root cause: `<table>` only sizes to its content; `html/body { height: 100% }` chain was broken at Angular host elements
- Fix: `app-root` `:host` → `display: flex; flex-direction: column; height: 100%`; `app-work-order-layout` `:host` → `flex: 1; display: flex; flex-direction: column`; `app-timeline` `:host` → `flex: 1; display: flex; flex-direction: column; min-height: 0`; `.timeline-wrapper` → `flex: 1; min-height: 0`
- `height: 100%` added to `.timeline-table` so it fills the wrapper
- Empty `<tr class="timeline-row--fill">` added at the bottom of `<tbody>` — no height set, so it absorbs all remaining space after the 5 data rows; `.timeline-row--fill` overrides `height` on the inner cells to `100%`

**PageTitleComponent (`layouts/page-title/`):**
- Extracted from `timeline.component.html`/`.scss` into its own layout component
- Uses `<ng-content>` to project the title text — caller writes `<app-page-title>Work Orders</app-page-title>`

**WorkOrderLayoutComponent (`layouts/work-order-layout/`):**
- New layout shell component that owns the full page chrome
- Template: `<app-header>` + `<app-page-title>Work Orders</app-page-title>` + `<app-timeline>`
- `app-root` now renders `<app-work-order-layout>` instead of `<app-timeline>` directly
- `app-timeline` template reduced to just its own content (timescale controls, wrapper, panel)

**Sample data — Conveyor Build #3:**
- `endDate` changed from `rel(2, 10)` (April 10) to `rel(1, 13)` (March 13)

**Three-dot button visibility when menu is open:**
- `[class.wo-bar__menu-btn--open]="menuOpen"` added to the button in `work-order-edit-menu-dropdown.component.html`
- `.wo-bar__menu-btn--open { display: flex }` added to SCSS alongside the existing `:host-context(.wo-bar:hover)` rule
- Button now stays visible whenever the dropdown is open, regardless of hover state

**WorkOrderEditMenuDropdownComponent — replaced with ng-select:**
- Custom three-dot button + `@if` dropdown replaced with `<ng-select class="action-menu-select">`
- Removed `HostListener`, `ElementRef`, custom `menuOpen` state; now uses ng-select's built-in open/close lifecycle
- `menuItems = [{label: 'Edit', value: 'edit'}, {label: 'Delete', value: 'delete'}]`
- Sentinel `selectedAction = {}` keeps `ng-label-tmp` (three dot spans) always active; resets via `setTimeout` after selection
- `(open)` / `(close)` events drive `menuOpenChange` output — parent `isMenuOpen` and `.wo-bar--menu-open` still work as before
- `.ng-dropdown-panel--action-menu` class removed (v21 dropped `dropdownClass` input); dropdown panel now styled globally via `.action-menu-select .ng-dropdown-panel` in `_ng-select.scss`
- `.action-menu-select` trigger styles (28×22px, no border, no arrow) added to `_ng-select.scss`
- `:host { display: none }` / `:host-context(.wo-bar:hover)` / `:host-context(.wo-bar--menu-open)` control visibility in component SCSS
- `.dot` styles remain in component SCSS (they render inside `ng-label-tmp` which is in the component's own template scope)

**Timescale — "Hour" option removed:**
- `{ value: 'hour', label: 'Hour' }` removed from `zoomOptions` in `timescale-controls.component.ts`
- Dropdown now shows Day / Week / Month only
- Internal `'hour'` handling in column-building and bar-positioning logic preserved (type kept in `ZoomLevel`)

**CurrentDateIndicatorComponent (`features/timeline/indicators/current-date-indicator/`):**
- New badge-style component that shows "Today" / "Current Week" / "Current Month" depending on zoom
- `@Input() zoom: ZoomLevel` — drives the label via a `get label()` getter
- Positioned absolutely in `cell-timeline-inner` of the **first row only** (no new table row)
- `:host { position: absolute; top: 0; left: 0; z-index: 10 }` — snapped to top-left, above work-order-bars (z-index 2)
- `[style.left.px]="currentColLeftPx"` applied from the template overrides the `:host left: 0` default
- `currentColLeftPx` getter in `TimelineTableComponent`: finds `columns.findIndex(c => c.isCurrent)` × `colWidth()`
- Badge styles: `width: 109px; height: 22px; border-radius: 5px; background: rgba(212, 215, 255, 1)`
- Label styles: `color: rgba(62, 64, 219, 1); font-size: 14px; font-weight: 400`
- Rendered only when `isFirst && currentColLeftPx >= 0` in the `@for` loop (`let isFirst = $first`)

**Indicators folder restructure:**
- New folder: `features/timeline/indicators/`
- Moved `vertical-indicator/` and `current-date-indicator/` into `indicators/`
- Updated import in `timeline-table.component.ts`: `../current-date-indicator/...` → `../indicators/current-date-indicator/...`
- Updated import in `timeline.component.ts`: `./vertical-indicator/...` → `./indicators/vertical-indicator/...`
- Fixed `ZoomLevel` import depth in `current-date-indicator.component.ts`: `../../../` → `../../../../`

**`border-collapse: separate` fix (sticky column bleed-through):**
- Root cause: `border-collapse: collapse` on the `<table>` causes a known browser stacking-context quirk where `position: sticky` cells with high z-index fail to paint above absolutely positioned content in sibling cells
- Fix: changed `.timeline-table` from `border-collapse: collapse` to `border-collapse: separate; border-spacing: 0` — visually identical (no gaps introduced), but restores correct z-index stacking for the sticky work-center column
- No border doubling: all existing border rules use `border-bottom` / `border-right` only (no `border-top` / `border-left`), so `separate` mode introduces no extra borders

**AddWorkOrderBtnComponent (`features/timeline/add-work-order-btn/`):**
- Appears on hover over any blank (bar-free) space in a timeline row
- Composed of two elements stacked vertically: `.add-wo-tooltip` (above) + `.add-wo-btn` (below)
- Button styles: `width: 113px; height: 38px; border: 1px solid rgba(195, 199, 255, 1); border-radius: 8px; background-color: rgba(101, 112, 255, 0.1)`
- Tooltip styles: `width: 130px; height: 26px; border-radius: 8px; background-color: rgba(104, 113, 150, 1); color: rgba(249, 250, 255, 1); font-size: 14px; font-weight: 400; padding: 4px 8px`
- Tooltip text: `"Click to add dates"`; button `aria-label`: `"Click to add dates for this work order"`
- `:host` is `position: absolute; pointer-events: none; z-index: 6` — transparent to mouse so `cell-timeline-inner` mousemove still fires; button re-enables `pointer-events: all`
- Vertical positioning: `:host top: -25px` → button centered in 48px row (top: 5px), tooltip (26px) overflows above row boundary
- `@Input() isFirst = false` + `@HostBinding('class.first-row')` — first row modifier
- `:host.first-row { top: 5px; flex-direction: column-reverse }` — flips tooltip below button for first row (avoids sticky header overlap)
- `@Output() addClicked` fires on button click; click also bubbles to `<tr>` → triggers existing `rowClicked` → `onRowClick` → opens create panel pre-filled with clicked date
- `timeline-table` tracks `hoverX = signal<number | null>(null)` via `(mousemove)="onTimelineMouseMove($event)"` / `(mouseleave)="onTimelineMouseLeave()"` on each data row's `cell-timeline-inner`
- `isPointerOverBar(wcId, x)` — suppresses button when cursor overlaps any existing bar's `[leftPx, leftPx + widthPx]` range
- `addBtnLeftPx(x)` — returns `Math.max(0, x - ADD_BTN_WIDTH_PX / 2)` to center the button on the cursor; `ADD_BTN_WIDTH_PX = 113` defined as a module-level constant

**First row height (`timeline-table`):**
- `.timeline-row--first` modifier on `<tr>`: `height: 60px`
- `.cell-work-center` and `.cell-timeline-inner` inside get `height: 60px` to match
- Applied via `[class.timeline-row--first]="isFirst"` using `$first` from `@for` loop

**CurrentDateIndicator — zoom-aware padding:**
- Week and month variants get `padding: 2px 8px` via `&--padded` SCSS modifier
- Applied via `[class.current-date-indicator--padded]="zoom === 'week' || zoom === 'month'"` in template

**Assets reorganization:**
- All assets moved from `src/app/assets/` into `src/app/assets/images/`
- `header.component.html`: `/assets/logo.png` → `/assets/images/logo.png`
- `_ng-select.scss`: `/assets/Nao_Icons/...` → `/assets/images/Nao_Icons/...`

**Interface migration to `models/` folder:**
- `TimelineColumn` — moved from `timeline-table.component.ts` → `models/timeline-column.model.ts`
- `BarPosition` — moved from `timeline-table.component.ts` → `models/bar-position.model.ts`
- `PanelOpenConfig` — moved from `work-order-panel.component.ts` → `models/panel-open-config.model.ts`
- All consuming components updated to import from the models folder

**COLUMN_WIDTHS migration to `models/` folder:**
- `COLUMN_WIDTHS` constant moved from `timeline-table.component.ts` → `models/zoom-level.model.ts`
- Both `timeline.component.ts` and `timeline-table.component.ts` now import it from `zoom-level.model`
- `timeline-table.component.ts` no longer exports anything — all exports live in models

**Design token audit — full color tokenization (`src/styles/partials/_tokens.scss`):**
- Audited every SCSS file in `components/` and `features/` for hard-coded color values
- All values with exact token matches were replaced with `var()` references
- New tokens created for unmatched values:
  - `--color-shadow-soft: rgba(200, 207, 233, 1)` — shared soft drop shadow (5 files)
  - `--color-shadow-border: rgba(216, 220, 235, 1)` — shared border shadow (2 files)
  - `--color-primary-btn-shadow: rgba(86, 89, 255, 1)` — primary button ring glow
  - `--color-primary-btn-hover: #3133b8` — primary button hover background
  - `--color-input-focus-ring: rgba(170, 175, 255, 1)` — input focus outline
  - `--color-input-focus-ring-tint: rgba(62, 64, 219, 0.15)` — datepicker open tint
  - `--color-error: #e53e3e` — form field error state
  - `--color-placeholder: #aab2c8` — input placeholder text
  - `--color-open-bar-bg / --color-open-bar-border` — Open status bar
  - `--color-in-progress-bar-bg / --color-in-progress-bar-border` — In Progress bar
  - `--color-complete-bar-bg / --color-complete-bar-border` — Complete bar
  - `--color-blocked-bar-bg / --color-blocked-bar-border` — Blocked bar
  - `--color-overlap-error-bg / --color-overlap-error-border / --color-overlap-error-text` — overlap error banner
  - `--color-timescale-label-bg: rgba(241, 243, 248, 0.75)` — timescale label background
- Opacity variants handled without new tokens via `color-mix()`:
  - `panel-overlay` background: `color-mix(in srgb, var(--color-grid-bg) 50%, transparent)`
  - `timeline-cell` background: `color-mix(in srgb, var(--color-current-month-bg) 15%, transparent)`
- `var()` fallback values removed from `work-order-bar.component.scss` once bar tokens were formally defined

**Design token audit — typography line-height tokens:**
- Audited all `line-height` values across `components/` and `features/` SCSS files
- 5 component-agnostic line-height tokens added to `_tokens.scss`:
  - `--line-height-xs: 16px` → timescale label
  - `--line-height-sm: 17px` → badge, form-field label, timeline-table cell, add-work-order-btn tooltip
  - `--line-height-base: 18px` → button, current-date-indicator label
  - `--line-height-md: 19px` → panel-header (base + subtitle)
  - `--line-height-lg: 24px` → panel-title
- Applied across 8 files: `badge.component.scss`, `form-field.component.scss`, `button.component.scss`, `add-work-order-btn.component.scss`, `timeline-table.component.scss`, `current-date-indicator.component.scss`, `timescale-controls.component.scss`, `panel-header.component.scss`

**Design token audit — font-weight tokens:**
- Audited all `font-weight` values across `components/`, `features/`, and `layouts/` SCSS files
- 2 tokens added to `_tokens.scss`:
  - `--font-weight-normal: 400` — 7 locations
  - `--font-weight-medium: 500` — 7 locations
- Applied across 10 files: `badge.component.scss`, `button.component.scss`, `form-field.component.scss`, `page-title.component.scss`, `timeline-table.component.scss` (×4 rules), `timescale-controls.component.scss`, `work-order-bar.component.scss`, `panel-header.component.scss` (×2 rules), `add-work-order-btn.component.scss`, `current-date-indicator.component.scss`

**Design token audit — partials folder (`_ng-select.scss`, `_ngb-datepicker.scss`):**
- Audited `styles/partials/` files against tokens; all matching values replaced:
  - `rgba(62, 64, 219, 0.15)` → `--color-input-focus-ring-tint` (ng-select focus ring)
  - `rgba(216, 220, 235, 1)` ×3 → `--color-shadow-border` (action menu hover/opened + box-shadow layers)
  - `rgba(200, 207, 233, 1)` ×2 → `--color-shadow-soft` (both dropdown box-shadows)
  - `rgba(62, 64, 219, 1)` ×2 → `--color-primary` (action menu last-child text)
  - `#fff` / `rgba(255, 255, 255, 1)` → `--color-bg` (dropdown backgrounds + datepicker selected day text)
  - `font-weight: 400` ×2 → `--font-weight-normal`
  - `font-weight: 500` → `--font-weight-medium`
- No-match value remaining: `rgba(104, 113, 150, 0.1)` (×2, dropdown panel outer glow — no token)
- `font-family: 'Circular-Std', sans-serif` removed from `_ngb-datepicker.scss` (×2 declarations) — datepicker now inherits from global `body` rule in `styles.scss`
- `font-family` still present in `_ng-select.scss` (×1) — ng-select injects elements outside component tree and cannot reliably inherit

**Design token audit — font-size tokens:**
- Audited all `font-size` values across `components/`, `features/`, and `layouts/` SCSS files and style partials
- 7 component-agnostic font-size tokens added to `_tokens.scss`:
  - `--font-size-xs: 12px` → ngb-datepicker weekday, form-field date label, timeline-table header text
  - `--font-size-sm: 13px` → timescale-controls label, work-order-form field error, ng-select `.ng-value`
  - `--font-size-base: 14px` → badge, form-field label/input, work-order-bar text, timeline-table cell, add-work-order-btn, current-date-indicator, ng-select `.ng-option`
  - `--font-size-md: 15px` → button
  - `--font-size-lg: 16px` → panel-header subtitle
  - `--font-size-xl: 20px` → panel-header title
  - `--font-size-2xl: 24px` → page-title
- Applied across 12 files: `badge.component.scss`, `form-field.component.scss`, `button.component.scss`, `page-title.component.scss`, `work-order-bar.component.scss`, `timescale-controls.component.scss`, `work-order-form.component.scss`, `timeline-table.component.scss`, `panel-header.component.scss`, `add-work-order-btn.component.scss`, `current-date-indicator.component.scss`, `_ng-select.scss`, `_ngb-datepicker.scss`

**Architectural review — 5 easy fixes:**

*Fix 1 — `--color-overlap-error-text` token bug:*
- Bug: `--color-overlap-error-text: --color-error` assigned a literal string, not a valid color
- Fix: changed to `--color-overlap-error-text: #c53030` in `_tokens.scss`

*Fix 2 — `--font-family` token applied to `_ng-select.scss`:*
- `font-family: 'Circular-Std', sans-serif` → `font-family: var(--font-family)` in `.ng-option`
- `_ng-select.scss` injects outside the component tree so it requires an explicit token reference (cannot inherit)

*Fix 3 — `STATUS_LABELS` moved to `work-order.model.ts`:*
- Added `export const STATUS_LABELS: Record<WorkOrderStatus, string>` to `models/work-order.model.ts`
- Removed the inline label map from `work-order-bar.component.ts`; now imports `STATUS_LABELS` from the model
- Domain label constants belong in the model layer alongside the type they describe

*Fix 4 — Date utilities extracted to `src/app/utils/date.utils.ts`:*
- Created `src/app/utils/date.utils.ts` — centralizes all date-related pure functions
- Functions moved: `fmtISO`, `fmtHour`, `fmtDay`, `fmtWeek`, `fmtMonth`, `getMonday`, `columnDurationMs`, `isoToStruct`, `dateToStruct`, `structToIso`, `formatStructDisplay`
- Updated 3 components: `timeline.component.ts`, `work-order-panel.component.ts`, `form-field.component.ts`
- `formatStructDisplay` exposed as a class property (`readonly formatStructDisplay = formatStructDisplay`) in `form-field.component.ts` so the template can still call it as a method
- Removed all private date method definitions from the 3 components; cleaned up unused `WorkOrderDocument` and `NgbDateStruct` imports

*Fix 5 — `work-order-bar` moved from `features/` to `components/`:*
- Moved `src/app/features/work-order-bar/` → `src/app/components/work-order-bar/`
- Updated import in `timeline-table.component.ts`: `'../../work-order-bar/...'` → `'../../../components/work-order-bar/...'`
- No changes needed inside `work-order-bar.component.ts` — relative depths to `models/` and `components/` are identical from `components/work-order-bar/`
- `work-order-bar` is a presentational bar component (receives data via `@Input`, emits actions via `@Output`, owns no business logic) — correctly lives in `components/`

**Design token audit — border-radius:**
- Audited all `border-radius` declarations across `components/`, `features/`, and `styles/` SCSS files
- Only `5px` qualifies for a token — 8 uses across badge, form-field, current-date-indicator, ng-select trigger, ng-select dropdown panels
- Proposed token: `--radius-sm: 5px` (not yet applied — pending decision)
- All other values ruled out: `4px` (3 unrelated contexts — coincidental), `8px` (same component only), `7px` (button only), `50%` (semantic circle value, not a size), compound values (`12px 0 0 12px`, `0px 5px 5px 0px`) are layout-specific shapes

**220ms animation coupling — options documented (not yet implemented):**
- Bug: `0.22s` hardcoded in 2 SCSS declarations + `220` hardcoded in `setTimeout` in `work-order-panel.component.ts` — changing one silently breaks the other
- Option A — named TS constant + CSS custom property token (named, still two places to update)
- Option B — TS as single source of truth: bind constant as `[style.--panel-close-duration]` on the panel element; SCSS reads via `var()` (one number, one place)
- Option C — `(animationend)` event: no number in TS at all, CSS animation duration is the sole source of truth; requires `prefers-reduced-motion` guard

**`ButtonVariant` type placement — confirmed correct:**
- `export type ButtonVariant = 'primary' | 'secondary'` lives in `button.component.ts` — correct
- `models/` is for domain/business types (`WorkOrderDocument`, `ZoomLevel`, etc.); `ButtonVariant` is a UI component API type, not a domain concept
- Angular convention: component API types are exported from the component file; consumers import from the component

**Code comments added:**
- `form-field.component.ts`: comments added above `onDocumentClick()`, `togglePicker()`, `onDateSelect()`, and `readonly formatStructDisplay`
- `work-order-bar.component.ts`: comments added above `get status()`, `get statusLabel()`, `onEdit()`, `onDelete()`
- `timeline-table.component.ts`: comments added above all 7 members — `currentColLeftPx`, `getBarsForRow()`, `colWidth()`, `onTimelineMouseMove()`, `onTimelineMouseLeave()`, `isPointerOverBar()`, `addBtnLeftPx()`

**`sample-data.ts` evaluation — helpers stay in file:**
- `fmt()` uses UTC-based `toISOString().split('T')[0]` — differs from `fmtISO()` in `date.utils.ts` which is local-time; merging would silently change behavior
- `rel()` closes over module-level `y` and `m` constants — it is a data-generation helper, not a general date utility
- Verdict: both helpers correctly remain file-scoped in `sample-data.ts`

**Magic number extraction — `ADD_BTN_WIDTH_PX`:**
- Extracted `56` from `addBtnLeftPx()` in `timeline-table.component.ts`
- Added module-level constant `const ADD_BTN_WIDTH_PX = 113;` before `@Component`
- Method updated: `Math.max(0, x - 56)` → `Math.max(0, x - ADD_BTN_WIDTH_PX / 2)`
- Button width is now the single source of truth; the halving math is self-documenting

**Build status:** Clean build, no errors, no warnings.
Run with: `ng serve`

---

## Remaining Required Tasks

All required deliverables are implemented. Still needed for submission:
1. **Loom video** (5–10 min demo)
2. **Public GitHub repo** push

---

## Bonus Tasks
- localStorage persistence
- Smooth panel slide-in/out animation
- Keyboard navigation (Escape to close panel, Tab through form)
- Polish (tooltips, transitions, etc.)
