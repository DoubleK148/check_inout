# Frontend Structure Overview

## 📁 Cấu trúc tổng thể Frontend

```
frontend/src/
├── 📁 components/           # Reusable UI components
│   ├── 📁 AttendanceCard/   # Attendance card component
│   ├── 📁 CameraCapture/    # Camera capture component
│   │   ├── CameraCapture.tsx
│   │   └── CameraCapture.css
│   ├── 📁 Layout/           # Layout components
│   │   ├── AppLayout.tsx
│   │   └── AppLayout.css
│   ├── 📁 MapDisplay/       # Map display component
│   │   ├── MapDisplay.tsx
│   │   └── MapDisplay.css
│   ├── 📁 PrivateRoute/     # Route protection component
│   │   └── PrivateRoute.css
│   └── PrivateRoute.tsx
├── 📁 context/              # React Context providers
│   └── AuthContext.tsx      # Authentication context
├── 📁 pages/                # Page components
│   ├── 📁 CheckIn/          # Check-in page
│   │   ├── CheckInPage.tsx
│   │   └── CheckInPage.css
│   ├── 📁 CheckOut/         # Check-out page
│   │   └── CheckOutPage.tsx
│   ├── 📁 Dashboard/        # Dashboard page
│   │   ├── DashboardPage.tsx
│   │   └── DashboardPage.css
│   ├── 📁 Login/            # Login page
│   │   ├── LoginPage.tsx
│   │   ├── LoginPage.css
│   │   └── LoginPage.global.css
│   ├── 📁 ProjectManagement/ # Project management page
│   │   └── ProjectManagementPage.tsx
│   └── 📁 Reports/          # Reports page
│       └── ReportsPage.tsx
├── 📁 services/             # API services
│   └── api.ts               # API client configuration
├── 📁 styles/               # Global styles
│   ├── globals.css          # Global CSS variables & base styles
│   ├── components.css       # Reusable component styles
│   └── README.md            # CSS documentation
├── 📁 utils/                # Utility functions
│   ├── constants.ts         # Application constants
│   ├── helpers.ts           # Helper functions
│   └── validation.ts        # Validation utilities
├── App.tsx                  # Main application component
├── App.css                  # App-specific styles
├── index.css                # Global styles
└── main.tsx                 # Application entry point
```

## 🎯 **Architecture Principles**

### 1. **Component-Based Architecture**
- **Reusable Components**: Mỗi component có thể tái sử dụng
- **Single Responsibility**: Mỗi component có một nhiệm vụ cụ thể
- **Props Interface**: TypeScript interfaces cho type safety
- **CSS Isolation**: Mỗi component có CSS riêng

### 2. **Page-Based Routing**
- **Feature Pages**: Mỗi tính năng có page riêng
- **Route Protection**: PrivateRoute bảo vệ các route
- **Lazy Loading**: Có thể implement lazy loading cho performance
- **Nested Routes**: Hỗ trợ nested routing structure

### 3. **Service Layer**
- **API Abstraction**: Tách biệt API calls khỏi components
- **Error Handling**: Centralized error handling
- **Request/Response Interceptors**: JWT token management
- **Type Safety**: TypeScript interfaces cho API responses

### 4. **State Management**
- **React Context**: Global state management
- **Local State**: Component-level state với useState/useReducer
- **Custom Hooks**: Reusable state logic
- **Persistence**: Local storage integration

## 🎨 **CSS Architecture**

### **Global Styles**
```css
/* CSS Variables */
:root {
  --primary-color: #1976d2;
  --spacing-md: 16px;
  --font-size-md: 16px;
  /* ... */
}
```

### **Component Styles**
```css
/* Component-specific */
.component-name { }
.component-name__element { }
.component-name--modifier { }
```

### **Utility Classes**
```css
/* Reusable utilities */
.btn-primary { }
.text-center { }
.mb-4 { }
```

## 🔧 **Development Workflow**

### **Adding New Components**
1. Create component folder: `src/components/NewComponent/`
2. Create files: `NewComponent.tsx`, `NewComponent.css`
3. Export from component: `export default NewComponent`
4. Import in parent: `import NewComponent from './components/NewComponent'`

### **Adding New Pages**
1. Create page folder: `src/pages/NewPage/`
2. Create files: `NewPage.tsx`, `NewPage.css`
3. Add route in `App.tsx`
4. Update navigation in `AppLayout.tsx`

### **Adding New Utilities**
1. Create utility file: `src/utils/newUtility.ts`
2. Export functions: `export const newFunction = () => {}`
3. Import where needed: `import { newFunction } from '../utils/newUtility'`

## 📱 **Responsive Design**

### **Breakpoints**
```css
/* Mobile First */
@media (min-width: 600px) { }  /* sm */
@media (min-width: 960px) { }  /* md */
@media (min-width: 1280px) { } /* lg */
@media (min-width: 1920px) { } /* xl */
```

### **Component Responsiveness**
- **Flexible Layouts**: CSS Grid và Flexbox
- **Responsive Images**: Adaptive image sizing
- **Touch-Friendly**: Mobile-optimized interactions
- **Progressive Enhancement**: Desktop features on mobile

## 🚀 **Performance Optimizations**

### **Code Splitting**
- **Route-based**: Lazy load pages
- **Component-based**: Dynamic imports
- **Bundle Analysis**: Webpack bundle analyzer

### **CSS Optimization**
- **Critical CSS**: Above-the-fold styles
- **CSS Purging**: Remove unused styles
- **CSS Variables**: Better caching
- **Minification**: Production builds

### **Asset Optimization**
- **Image Optimization**: WebP format, lazy loading
- **Font Loading**: Font display optimization
- **Caching**: Service worker implementation
- **CDN**: Static asset delivery

## 🔒 **Security Considerations**

### **Authentication**
- **JWT Tokens**: Secure token management
- **Route Protection**: Private route guards
- **Role-based Access**: Permission-based UI
- **Token Refresh**: Automatic token renewal

### **Data Validation**
- **Client-side**: Form validation
- **Type Safety**: TypeScript interfaces
- **Input Sanitization**: XSS prevention
- **CSRF Protection**: Cross-site request forgery

## 📊 **State Management**

### **Global State (Context)**
```tsx
// AuthContext
const { user, isAuthenticated, login, logout } = useAuth();

// ThemeContext (future)
const { theme, toggleTheme } = useTheme();
```

### **Local State (Hooks)**
```tsx
// Component state
const [loading, setLoading] = useState(false);
const [data, setData] = useState(null);

// Custom hooks
const { data, loading, error } = useAPI('/endpoint');
```

## 🧪 **Testing Strategy**

### **Unit Tests**
- **Components**: React Testing Library
- **Utils**: Jest unit tests
- **Hooks**: Custom hook testing
- **Services**: API mocking

### **Integration Tests**
- **User Flows**: End-to-end scenarios
- **API Integration**: Service layer testing
- **Route Testing**: Navigation testing
- **Form Testing**: User input validation

## 📈 **Monitoring & Analytics**

### **Error Tracking**
- **Error Boundaries**: React error boundaries
- **Console Logging**: Development debugging
- **Error Reporting**: Production error tracking
- **Performance Monitoring**: Core Web Vitals

### **User Analytics**
- **Page Views**: Route tracking
- **User Actions**: Button clicks, form submissions
- **Performance Metrics**: Load times, interactions
- **User Feedback**: Error reporting, surveys

## 🔄 **Deployment & CI/CD**

### **Build Process**
- **TypeScript Compilation**: Type checking
- **CSS Processing**: PostCSS, autoprefixer
- **Asset Optimization**: Image compression, minification
- **Bundle Generation**: Webpack/Vite builds

### **Environment Configuration**
- **Development**: Hot reload, source maps
- **Staging**: Production-like testing
- **Production**: Optimized builds, CDN
- **Environment Variables**: Config management

## 📚 **Documentation**

### **Code Documentation**
- **JSDoc Comments**: Function documentation
- **README Files**: Component usage guides
- **Type Definitions**: TypeScript interfaces
- **API Documentation**: Service layer docs

### **Architecture Documentation**
- **Component Guidelines**: Development standards
- **CSS Guidelines**: Styling conventions
- **Testing Guidelines**: Testing best practices
- **Deployment Guide**: Release procedures

## 🎯 **Future Enhancements**

### **Planned Features**
- **PWA Support**: Progressive Web App
- **Offline Mode**: Service worker implementation
- **Real-time Updates**: WebSocket integration
- **Advanced Analytics**: User behavior tracking

### **Technical Improvements**
- **Micro-frontends**: Module federation
- **Design System**: Component library
- **Storybook**: Component documentation
- **E2E Testing**: Cypress/Playwright

---

## 📋 **Quick Reference**

### **File Naming Conventions**
- **Components**: `PascalCase.tsx`
- **Pages**: `PascalCase.tsx`
- **Utils**: `camelCase.ts`
- **CSS**: `PascalCase.css`
- **Constants**: `UPPER_SNAKE_CASE`

### **Import Order**
1. React imports
2. Third-party libraries
3. Internal components
4. Utils and services
5. CSS imports

### **Export Patterns**
- **Default exports**: Components, pages
- **Named exports**: Utils, constants, types
- **Barrel exports**: Index files for clean imports

### **CSS Class Naming**
- **BEM-like**: `.component-name__element--modifier`
- **Utility classes**: `.text-center`, `.mb-4`
- **State classes**: `.is-active`, `.has-error`




