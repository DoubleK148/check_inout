# Frontend CSS Architecture

## Cấu trúc CSS được tách riêng cho dễ quản lý

### 📁 File Structure
```
src/
├── styles/
│   ├── globals.css          # Global variables & base styles
│   ├── components.css       # Reusable component styles
│   └── README.md           # This documentation
├── pages/
│   ├── Login/
│   │   ├── LoginPage.tsx
│   │   ├── LoginPage.css
│   │   └── LoginPage.global.css
│   ├── CheckIn/
│   │   ├── CheckInPage.tsx
│   │   └── CheckInPage.css
│   └── Dashboard/
│       ├── DashboardPage.tsx
│       └── DashboardPage.css
└── components/
    ├── Layout/
    │   ├── AppLayout.tsx
    │   └── AppLayout.css
    ├── CameraCapture/
    │   ├── CameraCapture.tsx
    │   └── CameraCapture.css
    └── MapDisplay/
        ├── MapDisplay.tsx
        └── MapDisplay.css
```

## 🎨 CSS Architecture Principles

### 1. **Separation of Concerns**
- **Global styles**: Variables, base styles, utilities
- **Component styles**: Specific to individual components
- **Page styles**: Layout and page-specific styling

### 2. **CSS Variables System**
```css
:root {
  /* Colors */
  --primary-color: #1976d2;
  --success-color: #4caf50;
  --warning-color: #ff9800;
  --error-color: #f44336;
  
  /* Spacing */
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  
  /* Typography */
  --font-size-sm: 14px;
  --font-size-md: 16px;
  --font-size-lg: 18px;
  
  /* Z-index */
  --z-index-modal: 1050;
  --z-index-tooltip: 1070;
}
```

### 3. **Component-Based Styling**
- Mỗi component có CSS file riêng
- Class naming convention: `.component-name-element`
- BEM-like structure cho maintainability

### 4. **Responsive Design**
- Mobile-first approach
- Consistent breakpoints
- Flexible grid systems

## 📋 Import Order

### App.tsx (Global imports)
```tsx
import './styles/globals.css';
import './styles/components.css';
```

### Component files
```tsx
import './ComponentName.css';
```

## 🎯 Naming Conventions

### CSS Classes
```css
/* Component */
.component-name { }

/* Element */
.component-name__element { }

/* Modifier */
.component-name--modifier { }

/* State */
.component-name.is-active { }
.component-name.has-error { }
```

### Examples
```css
/* Login Page */
.login-container { }
.login-form-section { }
.login-paper { }
.login-button { }
.login-button--primary { }
.login-button.is-loading { }

/* Dashboard */
.dashboard-container { }
.dashboard-stat-card { }
.dashboard-stat-card--users { }
.dashboard-table-row.is-selected { }
```

## 🔧 Utility Classes

### Spacing
```css
.m-0, .m-1, .m-2, .m-3, .m-4, .m-5
.p-0, .p-1, .p-2, .p-3, .p-4, .p-5
.mt-0, .mt-1, .mt-2, .mt-3, .mt-4, .mt-5
.mb-0, .mb-1, .mb-2, .mb-3, .mb-4, .mb-5
.ml-0, .ml-1, .ml-2, .ml-3, .ml-4, .ml-5
.mr-0, .mr-1, .mr-2, .mr-3, .mr-4, .mr-5
```

### Colors
```css
.text-primary, .text-secondary, .text-success, .text-warning, .text-error
.bg-primary, .bg-secondary, .bg-success, .bg-warning, .bg-error
.border-primary, .border-secondary, .border-success, .border-warning, .border-error
```

### Typography
```css
.text-xs, .text-sm, .text-md, .text-lg, .text-xl, .text-2xl, .text-3xl, .text-4xl
.font-light, .font-normal, .font-medium, .font-semibold, .font-bold
.text-center, .text-left, .text-right
```

### Layout
```css
.flex, .inline-flex
.flex-col, .flex-row
.items-center, .items-start, .items-end
.justify-center, .justify-start, .justify-end, .justify-between
.w-full, .h-full
.hidden, .block, .inline, .inline-block
```

## 📱 Responsive Design

### Breakpoints
```css
/* Mobile First */
@media (min-width: 600px) { }  /* sm */
@media (min-width: 960px) { }  /* md */
@media (min-width: 1280px) { } /* lg */
@media (min-width: 1920px) { } /* xl */
```

### Responsive Utilities
```css
.hidden-mobile { display: none !important; }
.visible-mobile { display: block !important; }
.hidden-desktop { display: none !important; }
.visible-desktop { display: block !important; }
```

## 🎭 Animation & Transitions

### Standard Transitions
```css
.transition { transition: all 0.3s ease; }
.transition-fast { transition: all 0.15s ease; }
.transition-slow { transition: all 0.5s ease; }
```

### Common Animations
```css
@keyframes fadeIn { }
@keyframes slideInUp { }
@keyframes slideInDown { }
@keyframes slideInLeft { }
@keyframes slideInRight { }
@keyframes pulse { }
@keyframes spin { }
```

## 🎨 Component Styles

### Buttons
```css
.btn { }
.btn-primary { }
.btn-secondary { }
.btn-success { }
.btn-warning { }
.btn-error { }
.btn-outline { }
.btn-ghost { }
.btn-sm { }
.btn-lg { }
.btn-full { }
```

### Cards
```css
.card { }
.card-header { }
.card-body { }
.card-footer { }
.card-title { }
.card-subtitle { }
```

### Forms
```css
.form-group { }
.form-label { }
.form-input { }
.form-textarea { }
.form-select { }
.form-error { }
.form-help { }
```

### Alerts
```css
.alert { }
.alert-success { }
.alert-warning { }
.alert-error { }
.alert-info { }
```

### Badges
```css
.badge { }
.badge-primary { }
.badge-secondary { }
.badge-success { }
.badge-warning { }
.badge-error { }
.badge-info { }
.badge-outline { }
```

## 🔍 Z-Index Management

```css
:root {
  --z-index-dropdown: 1000;
  --z-index-sticky: 1020;
  --z-index-fixed: 1030;
  --z-index-modal-backdrop: 1040;
  --z-index-modal: 1050;
  --z-index-popover: 1060;
  --z-index-tooltip: 1070;
  --z-index-toast: 1080;
}
```

## 📝 Best Practices

### 1. **Use CSS Variables**
```css
/* Good */
.button {
  background-color: var(--primary-color);
  padding: var(--spacing-md);
}

/* Bad */
.button {
  background-color: #1976d2;
  padding: 16px;
}
```

### 2. **Consistent Naming**
```css
/* Good */
.login-form-section { }
.dashboard-stat-card { }

/* Bad */
.formSection { }
.statCard { }
```

### 3. **Mobile First**
```css
/* Good */
.container {
  padding: var(--spacing-sm);
}

@media (min-width: 768px) {
  .container {
    padding: var(--spacing-lg);
  }
}
```

### 4. **Component Isolation**
```css
/* Good - Component specific */
.login-container { }
.login-form { }

/* Bad - Too generic */
.container { }
.form { }
```

## 🚀 Performance Tips

1. **Minimize CSS**: Remove unused styles
2. **Use CSS Variables**: Better caching and maintainability
3. **Optimize Selectors**: Avoid deep nesting
4. **Critical CSS**: Load above-the-fold styles first
5. **CSS Modules**: Consider for large applications

## 🔧 Development Workflow

1. **Create component**: `ComponentName.tsx`
2. **Create styles**: `ComponentName.css`
3. **Import styles**: `import './ComponentName.css';`
4. **Use classes**: `className="component-name"`
5. **Test responsive**: Check all breakpoints
6. **Validate**: No CSS conflicts or unused styles

## 📚 Resources

- [CSS Variables Guide](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)
- [BEM Methodology](https://getbem.com/)
- [CSS Grid Guide](https://css-tricks.com/snippets/css/complete-guide-grid/)
- [Flexbox Guide](https://css-tricks.com/snippets/css/a-guide-to-flexbox/)



