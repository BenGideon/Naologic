# Naologic — Work Order Schedule Timeline

An interactive timeline component for a manufacturing ERP system, built with **Angular 21**. Visualize, create, and edit work orders across multiple work centers with an intuitive drag-and-click interface.

## Setup & Running

### Prerequisites
- Node.js 18+
- npm 9+

### Install dependencies
```bash
npm install
```

### Start dev server
```bash
ng serve
```

Open [http://localhost:4200](http://localhost:4200) in your browser.

### Build for production
```bash
ng build
```

---

## Features

- **Timeline grid** with Day / Week / Month zoom levels
- **Work order bars** color-coded by status (Open, In Progress, Complete, Blocked)
- **Three-dot actions menu** on each bar with Edit and Delete
- **Slide-out panel** (from right) for creating and editing work orders
- **Reactive Forms** with validation (required fields, end-after-start, overlap detection)
- **Overlap detection** — prevents scheduling two orders at the same time on the same work center
- **Current period indicator** — highlighted column + vertical today line
- **Row hover state** — synchronized between left panel and timeline grid
- **Click to create** — clicking an empty timeline area pre-fills the start date

---

## Approach

### Development Process

1. **Connected Sketch MCP to the IDE with Claude** — used the MCP integration to inspect all design frames directly from Sketch without manually measuring values.

2. **Brought design tokens into the codebase via Sketch MCP** — extracted colors, typography, spacing, and layout values from the Sketch file and translated them into CSS custom properties in `_tokens.scss`.

3. **Reviewed the technical spec and all designs** — had Claude read `FE-technical-test.md` alongside every Sketch frame and scaffold the initial component structure and sample data.

4. **Identified gaps and split the app into sections** — noted what wasn't yet pixel-perfect and broke the work into focused areas: Header, Page Title, Table, and Sliding Panel.

5. **Verified core functionality end-to-end before styling:**
   - Creating and editing work orders via the slide-out panel
   - Hovering over a bar and triggering the three-dot dropdown menu
   - The timeline table adjusting correctly when a new timescale is selected

6. **Matched each section to the design** — went through the app section by section and refined layout, spacing, colors, and component structure to align with the Sketch reference.

7. **Made architectural improvements** — separated reusable presentational components (Badge, Button, FormField, WorkOrderBar) from feature-level orchestrators (Timeline, WorkOrderPanel, TimescaleControls) into distinct `components/` and `features/` folders.

8. **Preserved functionality through cosmetic changes** — continuously verified that UI changes did not break interactions and corrected regressions as they appeared.

9. **Final quality pass on design tokens and architecture principles:**
   - *Separation of concerns* — kept business logic in services and models; kept components focused on rendering and user interaction
   - *Modularity* — audited the `features/` folder to ensure components can be pulled apart with minimal coupling
   - *Scalability* — organized the codebase so that new contributors can navigate it quickly; interfaces in `models/`, utilities in `utils/`, global styles in `styles/partials/`

### Architecture

| Layer | Location | Purpose |
|---|---|---|
| Models | `src/app/models/` | TypeScript interfaces and domain constants |
| State | `src/app/services/work-order.service.ts` | Signals-based state; CRUD + overlap detection |
| Data | `src/app/data/sample-data.ts` | Sample work centers and work orders anchored to today |
| Utilities | `src/app/utils/date.utils.ts` | Pure date helper functions |
| Components | `src/app/components/` | Presentational building blocks (no business logic) |
| Features | `src/app/features/` | Domain-specific orchestrators that own state and service calls |
| Layouts | `src/app/layouts/` | App shell (header, page title, layout wrapper) |
| Styles | `src/styles/partials/` | Design tokens, ng-select overrides, datepicker overrides |

### Date Positioning
Bar positions are calculated by converting ISO date ranges to pixel offsets relative to the visible timeline range:

```
leftPx  = (startDate - rangeStart) / columnDurationMs * columnWidthPx
widthPx = (endDate   - startDate)  / columnDurationMs * columnWidthPx
```

Each zoom level uses a fixed column width: Day = 50px, Week = 120px, Month = 114px.

### Overlap Detection
Before saving, the service checks all existing orders on the same work center for date range intersection:
```
overlap = newStart < existingEnd && newEnd > existingStart
```
The order being edited is excluded from the check.

---

## Libraries Used

No additional libraries were used beyond what was specified in the technical test instructions.

| Library | Purpose |
|---|---|
| `@ng-select/ng-select` | Required by spec — accessible, customizable dropdown |
| `@ng-bootstrap/ng-bootstrap` | Required by spec — provides `ngb-datepicker` |
| `bootstrap` | Peer dependency for ng-bootstrap |
| `@angular/localize` | Peer dependency for ng-bootstrap i18n |
