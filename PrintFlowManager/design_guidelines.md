# 3D Printing Operations Software Design Guidelines

## Design Approach
**Design System Approach** - Following Material Design principles for this data-heavy, enterprise application focused on utility and operational efficiency. The interface prioritizes clarity, consistency, and functional design over visual flair.

## Core Design Elements

### Color Palette
**Primary Colors:**
- Light Mode: 210 100% 50% (primary blue)
- Dark Mode: 210 90% 60% (lighter blue for contrast)

**Status Colors:**
- Available/Success: 142 76% 36% (green)
- In Progress: 43 96% 56% (amber)  
- Warning: 48 96% 53% (yellow)
- Error/Maintenance: 0 72% 51% (red)
- Neutral: 215 28% 17% (slate)

**Background:**
- Light Mode: 0 0% 100% (white) with 220 14% 96% (gray-50) secondary
- Dark Mode: 222 84% 5% (slate-900) with 217 33% 17% (slate-800) secondary

### Typography  
- **Primary Font**: Inter (Google Fonts)
- **Monospace**: JetBrains Mono for part numbers, order IDs
- **Hierarchy**: Text-sm for body, text-lg for headers, text-xs for metadata

### Layout System
**Tailwind Spacing Units**: Consistent use of 2, 4, 6, 8, 12, 16
- Micro spacing: p-2, m-2 (8px)
- Standard spacing: p-4, m-4 (16px) 
- Section spacing: p-8, m-8 (32px)
- Large spacing: p-16, m-16 (64px)

### Component Library

**Navigation:**
- Horizontal tab navigation with clear active states
- Breadcrumbs for deep navigation
- Search bars with prominent placement

**Data Display:**
- Clean tables with alternating row colors
- Status badges with consistent color coding
- Progress bars for material levels
- Cards for dashboard summaries with subtle shadows

**Forms:**
- Clear field labels and validation states
- File picker buttons with SharePoint integration styling
- Multi-step forms for complex workflows (order creation)
- Inline editing where appropriate

**Overlays:**
- Modal dialogs for 3D viewer and detailed forms
- Toast notifications for actions/errors
- Dropdown menus with proper z-indexing

**Interactive Elements:**
- Primary buttons: filled blue for main actions
- Secondary buttons: outline style for secondary actions  
- Icon buttons for table actions
- Toggle switches for status changes

### Visual Hierarchy
- **High Priority**: Bold colors, larger text, prominent placement (critical statuses, primary actions)
- **Medium Priority**: Standard text, subtle backgrounds (data tables, secondary info)
- **Low Priority**: Muted colors, smaller text (metadata, timestamps)

### Responsive Behavior
- Desktop-first approach for operational efficiency
- Collapsible sidebar on smaller screens
- Stacked cards replace tables on mobile
- Touch-friendly button sizes (minimum 44px)

### Data Visualization
- Simple bar charts for material levels
- Color-coded status indicators throughout
- Clear numerical displays with proper formatting
- Minimal use of icons, focusing on text clarity

### Accessibility
- High contrast ratios in both light and dark modes
- Consistent focus indicators
- Screen reader friendly labels
- Keyboard navigation support

This utilitarian design prioritizes operational efficiency over visual aesthetics, ensuring users can quickly process information and complete tasks in this industrial software environment.