# Design Guidelines: AI Plumbing Repair Assistant

## Design Approach

**Selected Approach**: Design System-Based (Material Design Mobile)
**Justification**: This utility-focused application prioritizes efficiency, clarity, and mobile usability for on-site repairs. Material Design provides excellent mobile patterns, clear information hierarchy, and proven camera integration patterns.

**Key Design Principles**:
- Mobile-first responsive design optimized for single-hand operation
- High contrast and readability for outdoor/low-light jobsite conditions
- Immediate visual feedback for all camera and analysis interactions
- Scannable information architecture for quick reference during repairs

---

## Typography

**Font Family**: Roboto (via Google Fonts CDN)
- **Primary**: Roboto for all UI elements (optimized for mobile screens)
- **Fallback**: system-ui, sans-serif

**Type Scale**:
- Hero/Headlines: text-4xl (36px) font-bold
- Section Headers: text-2xl (24px) font-semibold
- Subsections: text-xl (20px) font-medium
- Body Text: text-base (16px) font-normal
- Labels/Captions: text-sm (14px) font-medium
- Fine Print: text-xs (12px) font-normal

**Special Treatments**:
- Tool/part names: font-medium for emphasis
- Quantities and measurements: font-semibold, tabular numbers
- Status indicators: text-sm font-semibold uppercase tracking-wide

---

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24
- Standard padding: p-4 to p-6 on mobile, p-6 to p-8 on tablet
- Section spacing: space-y-6 to space-y-8
- Component gaps: gap-4
- Icon margins: mr-2, ml-2 for inline icons

**Container Strategy**:
- Mobile (default): Full-width with px-4 padding
- Tablet (md:): max-w-3xl mx-auto px-6
- Desktop (lg:): max-w-4xl mx-auto px-8 (for large screen access)

**Grid Layouts**:
- Camera interface: Single full-width viewport
- Results sections: Single column stacked layout
- Parts/Tools lists: Single column cards with internal flex layouts
- History grid: grid-cols-2 on mobile, grid-cols-3 on tablet

---

## Component Library

### Navigation
**Top App Bar** (sticky):
- Height: h-16
- Logo/title left-aligned with pl-4
- Menu/settings icon right-aligned with pr-4
- Subtle shadow on scroll: shadow-md

### Camera Interface
**Full-Screen Camera View**:
- Position: fixed inset-0 (fills entire viewport)
- Camera preview: w-full h-full object-cover
- Bottom control bar: Fixed bottom, h-24, with backdrop-blur
- Capture button: w-16 h-16 rounded-full, centered in control bar
- Gallery thumbnail: Positioned bottom-left, w-12 h-12, rounded-lg
- Flash toggle: Top-right corner, p-4

**Image Preview Modal**:
- Full-screen overlay with backdrop-blur
- Image: max-h-96 object-contain centered
- Action buttons: Bottom bar with "Retake" and "Analyze" spaced evenly
- Button sizing: h-12 px-8 rounded-full

### Analysis Results

**Diagnosis Card** (primary result):
- Padding: p-6
- Rounded corners: rounded-2xl
- Shadow: shadow-lg
- Layout: Space-y-4
- Issue title: text-2xl font-bold
- Confidence indicator: text-sm with icon
- Description: text-base leading-relaxed
- Severity badge: Inline, text-xs font-semibold uppercase, px-3 py-1, rounded-full

**Parts List Section**:
- Header: text-xl font-semibold mb-4
- Each part card: p-4, rounded-xl, shadow-md, space-y-2
  - Part name: text-lg font-medium
  - Quantity badge: Inline flex, w-8 h-8, rounded-full, centered text
  - Description: text-sm
  - Specifications: text-xs, mt-2, space-y-1
  - Optional image placeholder: w-full h-32 rounded-lg object-cover

**Tools List Section**:
- Header: text-xl font-semibold mb-4
- Each tool item: flex layout, items-center, p-4, rounded-xl, space-x-4
  - Tool icon: w-12 h-12
  - Tool name: text-base font-medium
  - Usage tip: text-sm mt-1

**Action Buttons**:
- Primary: h-12 px-6 rounded-full font-medium
- Secondary: h-10 px-5 rounded-full font-normal
- Icon buttons: w-12 h-12 rounded-full centered icon

### History Section

**History Grid**:
- Grid: grid-cols-2 gap-4 on mobile, grid-cols-3 gap-6 on tablet
- Each thumbnail card: aspect-square, rounded-xl, shadow-sm
  - Image: w-full h-full object-cover rounded-xl
  - Date overlay: Absolute bottom-0, text-xs, px-2 py-1, backdrop-blur
  - Tap target: Entire card is tappable

### Form Elements

**Text Inputs**:
- Height: h-12
- Padding: px-4
- Rounded: rounded-lg
- Border: border-2
- Focus ring: ring-4 ring-opacity-20

**Upload Area** (alternative to camera):
- Border: border-2 border-dashed
- Padding: p-8
- Rounded: rounded-2xl
- Center-aligned icon and text
- Minimum height: min-h-48

### Status Indicators

**Loading State**:
- Spinner: w-8 h-8 animate-spin
- Overlay: fixed inset-0 backdrop-blur-sm
- Message: text-lg font-medium mt-4

**Error/Success Messages**:
- Container: p-4 rounded-xl
- Icon: w-6 h-6 mr-3
- Text: text-base font-medium
- Dismiss button: ml-auto, w-8 h-8 rounded-full

---

## Icons

**Icon Library**: Material Icons (via Google Fonts CDN)
**Icon Sizes**:
- Navigation/actions: text-2xl (24px)
- List items: text-xl (20px)
- Inline indicators: text-base (16px)

**Key Icons**:
- Camera: camera_alt
- Gallery: photo_library
- Flash: flash_on/flash_off
- Tools: build, hardware
- Parts: widgets, settings
- Check: check_circle
- Warning: warning
- Info: info

---

## Animations

**Minimal Animation Strategy**:
- Camera capture: Quick scale animation (scale-95 to scale-100, 150ms)
- Card entrance: Subtle fade-up (translate-y-4 opacity-0 to translate-y-0 opacity-100, 300ms)
- Loading spinner: Standard rotate animation
- Button press: scale-95 on active state
- No scroll-triggered animations
- No complex transitions between screens

---

## Images

**Hero Section**: No traditional hero. Camera interface serves as the immediate entry point.

**Image Locations**:
1. **Camera Interface**: Full-screen live camera feed (primary interaction)
2. **Parts Cards**: Small product reference images (w-full h-32, optional per part)
3. **History Thumbnails**: User's previous repair photos (aspect-square)
4. **Empty State**: Simple illustration for first-time use (max-w-xs mx-auto)

All images use rounded corners (rounded-lg to rounded-xl) and object-cover for consistency.

---

## Accessibility

- Minimum touch targets: 44x44px for all interactive elements
- ARIA labels on all icon-only buttons
- Form labels always visible (no placeholder-only inputs)
- High contrast maintained for outdoor visibility
- Focus indicators: 4px ring on all focusable elements
- Skip to main content link for screen readers
- Semantic HTML5 elements throughout