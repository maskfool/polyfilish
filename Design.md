# Design System Specification: The Monolithic Engine

## 1. Overview & Creative North Star
**Creative North Star: The Kinetic Terminal**

This design system rejects the "flat web" aesthetic in favor of a high-fidelity, high-density environment that mirrors the focused intensity of a world-class IDE. It is designed to feel like a high-performance engine: heavy, precise, and illuminating.

To break the "template" look, we utilize **Intentional Asymmetry**. Dashboards should not be perfectly mirrored; instead, use the `24` (5.5rem) spacing token to create "technical voids" that direct the eye toward the execution stream. We move beyond standard UI by layering functionality—treating the interface as a physical stack of glass and slate where the "Execution States" (Primary, Secondary, Tertiary) act as light sources, bleeding color into the dark substrate.

---

2. Colors & Tonal Architecture
The palette is rooted in `#0c0e11` (Surface), providing a bottomless depth that allows vibrant execution states to pop with clinical precision.

### The "No-Line" Rule
Traditional 1px solid borders are strictly prohibited for sectioning. Structural definition must be achieved through **Background Shifts**.
- A navigation rail should be `surface-container-low`.
- The main editor or terminal space should be `surface`.
- Floating inspectors or panels should be `surface-container-high`.
Boundary definition comes from the contrast between these tiers, not a stroke.

### Execution State Mapping
- **Call Stack (Primary):** `#5eb4ff` (Electric Blue). Use for active execution paths.
- **Microtasks (Secondary):** `#c197fe` (Soft Purple). Use for granular, internal logic.
- **Macrotasks (Tertiary):** `#ffcb97` (Warm Orange). Use for asynchronous or scheduled events.
- **Success:** `#2aa7ff` (Primary Container variant). Use for completed execution.

### The Glass & Gradient Rule
Main Action Areas (CTAs) should not be flat. Use a linear gradient from `primary` to `primary_dim` at a 135-degree angle. For floating overlays, apply a `surface_bright` color with a 60% opacity and a `20px` backdrop-blur to create an "Industrial Glass" effect, allowing the code beneath to remain visible but diffused.

---

## 3. Typography
Our typography creates a "Technical Editorial" feel, balancing the human-centric Inter with the brutalist utility of Space Grotesk.

- **Display & Headlines (Space Grotesk):** These are your "System Headers." Use `display-lg` for dashboard overviews. The wide tracking and geometric builds of Space Grotesk signal authority and modernity.
- **Interface UI (Inter):** All labels, inputs, and navigation use Inter. It is the "Human Layer." Use `label-md` for high-density data grids to ensure legibility at small scales.
- **The Code Layer (Monospaced):** While not in the tokens, all execution data and terminal output must use a high-legibility mono font (e.g., JetBrains Mono).

---

## 4. Elevation & Depth
In this system, depth is "baked" into the layers rather than applied as an afterthought.

- **The Layering Principle:**
1. Base Level: `surface_container_lowest` (#000000) for the outer shell.
2. Working Surface: `surface` (#0c0e11).
3. Active Panels: `surface_container` (#171a1d).
- **Ambient Shadows:** Shadows are reserved for modal elements only. Use a `32px` blur with 8% opacity using the `primary` color as the shadow tint. This mimics the "glow" of a monitor in a dark room.
- **The Ghost Border Fallback:** If a separator is required for accessibility, use `outline_variant` (#46484b) at **15% opacity**. It should be felt, not seen.

---

## 5. Components

### Buttons: The "Module" Style
- **Primary:** Gradient fill (`primary` to `primary_dim`), `md` (0.375rem) corner radius. No border. Text is `on_primary`.
- **Secondary:** Transparent fill, `Ghost Border` (15% opacity `outline_variant`), text is `primary`.
- **Tertiary:** No background, `label-md` uppercase text with `0.05rem` letter spacing.

### Execution Chips
- Use `sm` (0.125rem) radius for a "machine-cut" look.
- **Microtask Chip:** `secondary_container` background with `on_secondary_container` text.
- **Status Chips:** Must include a 4px circular "LED" indicator in the leading slot using the state color (e.g., `error` for failed states).

### Input Fields: The "Terminal" Input
- **Default:** `surface_container_highest` background. No bottom border; instead, use a 2px left-accent bar in `outline` color that turns `primary` on focus.
- **Text:** Always `body-md`.

### Cards & Data Lists
- **Rule:** Forbid divider lines.
- **Separation:** Use a `1.5` (0.3rem) vertical gap between list items. Use a subtle background hover state shift to `surface_bright` to indicate interactivity.

### Logic Nodes (Custom Component)
For developer tools, use "Logic Nodes"—containers with a `surface_variant` background and a `1px` Ghost Border. Connect them with "Trace Lines" using `outline_variant` at 20% opacity.

---

## 6. Do's and Don'ts

### Do:
- **Use High-Contrast Accents:** Reserve `primary` and `tertiary` for functional states only. Do not use them for decorative elements.
- **Embrace Density:** Developers prefer information density. Use the `0.5` to `2` spacing tokens to keep related data tightly packed.
- **Vary Surface Levels:** Nest a `surface_container_high` code block inside a `surface` editor area to create a "sunken" terminal effect.

### Don't:
- **Don't use Rounded-Full:** Avoid `full` (9999px) pills. They feel too "consumer-soft." Stick to `sm` or `md` for a technical, engineered feel.
- **Don't use Grey Shadows:** Never use `#000000` for shadows. Use a tinted shadow based on the ambient accent color to maintain the "Glow" aesthetic.
- **Don't use 100% White:** Use `on_surface_variant` (#aaabaf) for secondary text to prevent eye strain in dark mode. Reserve `on_surface` (#f9f9fd) for active headers.