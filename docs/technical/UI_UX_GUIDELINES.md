# BRITS-AI UI/UX Design Guidelines

## 🎨 **Design System Overview**

This document establishes the UI/UX guidelines and design patterns for the BRITS-AI compliance platform to ensure consistent user experience across all implementations.

---

## 🎯 **Design Principles**

### **1. Compliance-First Design**
- **Professional appearance** suitable for financial/legal professionals
- **Data-heavy interface** optimization with clean information hierarchy
- **Trust indicators** throughout the interface (certifications, security badges)

### **2. Accessibility & Usability**
- **WCAG 2.1 AA compliance** considerations
- **Keyboard navigation** support
- **Screen reader** compatibility
- **Loading states** for all data operations

### **3. Progressive Enhancement**
- **Mobile-first** responsive design
- **Graceful degradation** for JavaScript disabled
- **Performance optimization** with lazy loading

---

## 🎨 **Visual Design System**

### **Color Palette**
```css
/* Primary Colors */
--primary-blue: #2563eb      /* Main brand blue */
--primary-purple: #7c3aed    /* Secondary brand purple */
--primary-indigo: #4338ca    /* Accent indigo */

/* Status Colors */
--success-green: #16a34a     /* Active status, success states */
--warning-yellow: #ca8a04    /* Warning states, pending */
--error-red: #dc2626         /* Error states, risk alerts */
--info-blue: #0ea5e9         /* Information, neutral */

/* Neutral Colors */
--gray-50: #f9fafb           /* Background light */
--gray-100: #f3f4f6          /* Card backgrounds */
--gray-200: #e5e7eb          /* Borders */
--gray-500: #6b7280          /* Secondary text */
--gray-700: #374151          /* Primary text */
--gray-900: #111827          /* Headers, emphasis */

/* Functional Colors */
--white: #ffffff
--black: #000000
--background: #f9fafb
--foreground: #111827
```

### **Typography Scale**
```css
/* Headings */
--font-size-h1: 3rem         /* 48px - Page titles */
--font-size-h2: 2.25rem      /* 36px - Section headers */
--font-size-h3: 1.875rem     /* 30px - Subsection headers */
--font-size-h4: 1.5rem       /* 24px - Card titles */

/* Body Text */
--font-size-lg: 1.125rem     /* 18px - Lead text */
--font-size-base: 1rem       /* 16px - Body text */
--font-size-sm: 0.875rem     /* 14px - Secondary text */
--font-size-xs: 0.75rem      /* 12px - Labels, captions */

/* Font Weights */
--font-weight-regular: 400
--font-weight-medium: 500
--font-weight-semibold: 600
--font-weight-bold: 700
```

### **Spacing System**
```css
/* Based on 0.25rem (4px) base unit */
--spacing-1: 0.25rem         /* 4px */
--spacing-2: 0.5rem          /* 8px */
--spacing-3: 0.75rem         /* 12px */
--spacing-4: 1rem            /* 16px */
--spacing-6: 1.5rem          /* 24px */
--spacing-8: 2rem            /* 32px */
--spacing-12: 3rem           /* 48px */
--spacing-16: 4rem           /* 64px */
--spacing-20: 5rem           /* 80px */
```

---

## 🧩 **Component Design Patterns**

### **1. Navigation Components**

#### **Site Header**
- **Height**: 64px (`h-16`)
- **Background**: `bg-white/80` with backdrop blur
- **Logo**: Left-aligned with company name + tagline
- **Navigation**: Center-aligned for marketing, right-aligned for dashboard
- **CTAs**: Right-aligned with primary/secondary button hierarchy

#### **Dashboard Tabs**
- **Style**: Pill-based navigation with gray background
- **Active State**: White background with shadow
- **Hover State**: Light gray background
- **Mobile**: Stacked, full-width buttons

### **2. Data Display Components**

#### **Company Cards**
```tsx
// Standard company card pattern
<Card className="bg-white border border-gray-200 hover:shadow-md transition-shadow">
  <CardContent className="p-6">
    {/* Company name + status */}
    {/* Key metrics row */}
    {/* Action buttons */}
  </CardContent>
</Card>
```

#### **Statistics Cards**
```tsx
// Metric display pattern
<Card className="bg-white border border-gray-200 p-6">
  <div className="flex items-center justify-between">
    <div>
      <p className="text-sm text-gray-500 mb-1">Metric Label</p>
      <p className="text-2xl font-bold text-gray-900">Value</p>
    </div>
    <Icon className="h-8 w-8 text-[color]" />
  </div>
</Card>
```

### **3. Status Indicators**

#### **Status Badges**
- **Active**: `bg-green-100 text-green-800 border-green-200`
- **Dissolved**: `bg-red-100 text-red-800 border-red-200`
- **Warning**: `bg-yellow-100 text-yellow-800 border-yellow-200`
- **Info**: `bg-blue-100 text-blue-800 border-blue-200`

#### **Risk Scoring**
- **High Risk (0-40%)**: Red color scheme
- **Medium Risk (41-70%)**: Yellow/orange color scheme  
- **Low Risk (71-100%)**: Green color scheme

### **4. Interactive Components**

#### **Search Interface**
```tsx
// Search input pattern
<div className="relative flex-1">
  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
  <Input 
    className="pl-10 h-12 text-base border-2 focus:border-blue-500 rounded-lg"
    placeholder="Enter company name or number..."
  />
</div>
```

#### **Loading States**
- **Spinner**: `animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600`
- **Skeleton**: Gray backgrounds with subtle animation
- **Progress**: Linear progress bars for multi-step operations

---

## 📱 **Responsive Design Breakpoints**

### **Tailwind CSS Breakpoints**
```css
/* Mobile First Approach */
sm: 640px      /* Small devices, tablets */
md: 768px      /* Medium devices, tablets */
lg: 1024px     /* Large devices, desktops */
xl: 1280px     /* Extra large devices */
2xl: 1536px    /* 2X large devices */
```

### **Layout Patterns**
- **Mobile (< 640px)**: Single column, stacked navigation, collapsible sections
- **Tablet (640px - 1024px)**: 2-column grids, expandable navigation
- **Desktop (> 1024px)**: Multi-column layouts, persistent navigation

---

## 🔧 **Component Library (shadcn/ui)**

### **Standard Components Used**
- `Button` - Primary/secondary/outline variants
- `Card` - Main content container
- `Badge` - Status indicators  
- `Input` - Form inputs with validation
- `Tabs` - Navigation and content switching
- `DropdownMenu` - User profile, actions
- `Alert` - Error/success messages

### **Custom Component Patterns**

#### **AI Insights Component**
```tsx
<Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
  <CardHeader>
    <CardTitle className="flex items-center gap-2">
      <Zap className="h-5 w-5 text-purple-600" />
      AI Insights
    </CardTitle>
  </CardHeader>
  <CardContent>
    {/* Insights content */}
  </CardContent>
</Card>
```

#### **Company Information Grid**
```tsx
<div className="grid grid-cols-2 gap-6">
  <div>
    <p className="text-sm text-gray-500 mb-1">Label</p>
    <p className="font-semibold text-gray-900">Value</p>
  </div>
</div>
```

---

## 🎭 **Interaction Patterns**

### **1. Data Loading**
- **Initial Load**: Full-page spinner with brand colors
- **Partial Updates**: In-component spinners
- **Background Updates**: Subtle loading indicators
- **Error States**: Clear error messages with retry options

### **2. User Feedback**
- **Success Actions**: Green checkmarks with brief confirmations
- **Destructive Actions**: Confirmation dialogs
- **Form Validation**: Inline error messages
- **System Status**: Persistent status indicators

### **3. Navigation Flow**
- **Primary Actions**: Prominent blue buttons
- **Secondary Actions**: Outline buttons
- **Tertiary Actions**: Ghost buttons or links
- **Back Navigation**: Clear breadcrumbs and back buttons

---

## 📊 **Data Visualization Guidelines**

### **1. Company Data Display**
- **Tabular Data**: Clean tables with zebra striping
- **Key Metrics**: Large number display with context
- **Status Information**: Color-coded badges and indicators
- **Relationships**: Clear hierarchy and grouping

### **2. Search Results**
- **List Format**: Card-based results with key information
- **Hover Effects**: Subtle shadow increases
- **Selection State**: Clear visual feedback
- **Empty States**: Helpful illustrations and guidance

### **3. AI-Generated Content**
- **Distinct Styling**: Purple/blue gradient backgrounds
- **Source Attribution**: Clear data source indicators
- **Confidence Levels**: Visual confidence indicators when applicable
- **Disclaimers**: Clear limitations and data source notes

---

## 🚀 **Performance & Accessibility**

### **Performance Guidelines**
- **Image Optimization**: WebP format, lazy loading
- **Bundle Splitting**: Route-based code splitting
- **Caching**: Proper cache headers for static assets
- **Loading Priorities**: Critical CSS inline, defer non-critical JS

### **Accessibility Standards**
- **Color Contrast**: Minimum 4.5:1 ratio for normal text
- **Focus Indicators**: Clear keyboard focus states
- **Alt Text**: Descriptive alternative text for images
- **ARIA Labels**: Proper labeling for interactive elements
- **Semantic HTML**: Proper heading hierarchy and landmarks

---

## 🎯 **Implementation Checklist**

### **For New Components:**
- [ ] Uses established color palette
- [ ] Follows spacing system
- [ ] Includes responsive design
- [ ] Has proper loading/error states  
- [ ] Includes accessibility attributes
- [ ] Matches existing patterns
- [ ] Tested on mobile devices
- [ ] Proper TypeScript types

### **For New Pages:**
- [ ] Consistent header/navigation
- [ ] Proper page titles and meta
- [ ] Loading states for data
- [ ] Error boundaries
- [ ] Mobile-responsive layout
- [ ] Authentication checks where needed
- [ ] Proper routing integration

---

## 📝 **Design Review Process**

### **Before Implementation:**
1. **Design Consistency**: Check against established patterns
2. **User Flow**: Validate interaction patterns
3. **Accessibility**: Review for accessibility compliance
4. **Performance**: Consider performance implications

### **During Development:**
1. **Component Reusability**: Use existing components when possible
2. **State Management**: Follow established patterns
3. **Error Handling**: Implement proper error boundaries
4. **Testing**: Include component and accessibility testing

### **Before Deployment:**
1. **Cross-browser Testing**: Chrome, Firefox, Safari, Edge
2. **Device Testing**: Mobile, tablet, desktop
3. **Performance Audit**: Lighthouse scores
4. **Accessibility Audit**: axe-core validation

This design system ensures consistent, professional, and user-friendly interfaces across all BRITS-AI compliance platform features.