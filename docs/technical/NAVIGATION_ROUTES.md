# BRITS-AI Navigation & Routes Documentation

## 📋 **Navigation Structure Overview**

This document maintains the complete navigation structure and routing system for the BRITS-AI compliance platform to ensure no conflicts during future enhancements.

---

## 🏠 **Marketing Pages (Public Routes)**

### **Homepage Route: `/`**
- **File**: `src/app/page.tsx`
- **Status**: ✅ Implemented & Working
- **Features**:
  - Hero section with authentication CTAs
  - Feature showcase grid
  - Statistics section
  - Contact forms
  - Authentication integration (Google OAuth)
- **Navigation Elements**:
  - "Sign In" button → Triggers Google OAuth → Redirects to `/dashboard`
  - "Start Free Trial" button → Triggers Google OAuth → Redirects to `/dashboard`
  - "Get Started Free" button → Triggers Google OAuth → Redirects to `/dashboard`

---

## 🔐 **Protected Routes (Authenticated Only)**

### **Dashboard Main Route: `/dashboard`**
- **File**: `src/app/dashboard/page.tsx`
- **Status**: ✅ Implemented & Working
- **Authentication**: Required (redirects to `/` if not authenticated)
- **Layout**: Tabbed interface with 4 main sections

#### **Dashboard Tabs Structure:**
```
/dashboard?tab=overview     (Default)
/dashboard?tab=network      
/dashboard?tab=risk         
/dashboard?tab=evidence     
```

#### **Tab 1: Overview** (`/dashboard` or `/dashboard?tab=overview`)
- **Status**: ✅ Implemented & Working
- **Features**:
  - Company header with status indicators
  - Company information grid (incorporation, business nature, employees, assets)
  - Risk summary sidebar with scoring
  - Statistics cards (Directors: 12, Filings: 47, Charges: 12, Alerts: 3)
- **Components**:
  - Company status badges (Active, Risk Alert)
  - Risk scoring visualization
  - SIC codes display
  - Last refreshed timestamp

#### **Tab 2: Network Graph** (`/dashboard?tab=network`)
- **Status**: ✅ Implemented & Working
- **Features**:
  - Left panel: Filters (Edge Types, Time Range, View Controls, Legend)
  - Center panel: Network visualization area (placeholder ready for graph library)
  - Right panel: Entity Details (click-on-node functionality ready)
  - Export options: PNG, SVG, PDF buttons
- **Future Enhancement Ready**:
  - Graph visualization library integration point identified
  - Filter functionality infrastructure in place
  - Export system ready for implementation

#### **Tab 3: Risk Assessment** (`/dashboard?tab=risk`)
- **Status**: ✅ Infrastructure Ready
- **Current**: Placeholder with description
- **Future Enhancement Ready**: Risk analysis components can be added here

#### **Tab 4: Evidence** (`/dashboard?tab=evidence`)
- **Status**: ✅ Infrastructure Ready  
- **Current**: Placeholder with description
- **Future Enhancement Ready**: Document management components can be added here

---

## 🔍 **Company Search Routes**

### **Search Page Route: `/dashboard/search`**
- **File**: `src/app/dashboard/search/page.tsx`
- **Status**: ✅ Implemented & Working (Task 2 Complete)
- **Authentication**: Required
- **Features**:
  - Real-time search with Companies House API
  - Debounced search input (500ms delay)
  - Live results dropdown
  - Statistics cards (Total Companies, Active Watchlist, Risk Alerts, Pending Reviews)
  - Recent searches history
  - AI-powered insights integration
  - Search history tracking
- **API Integration**: 
  - `GET /api/search?q=query` → Companies House API
  - `POST /api/search/analyze` → AI analysis
  - Search results stored in database

---

## 🛠 **Header Navigation System**

### **Site Header Component: `src/components/site-header.tsx`**
- **Status**: ✅ Implemented & Working
- **Responsive**: Desktop + Mobile menu
- **Authentication State Aware**: Different nav items based on auth status

#### **Marketing Page Navigation (Non-authenticated):**
- Features, Solutions, Pricing, About links
- "Sign In" button (triggers OAuth)
- "Start Free Trial" button (triggers OAuth)

#### **Dashboard Navigation (Authenticated):**
- **Overview** → `/dashboard`
- **Company Search** → `/dashboard/search` 
- **Network Graph** → `/dashboard?tab=network`
- **Risk Assessment** → `/dashboard?tab=risk`
- **Evidence** → `/dashboard?tab=evidence`
- **Analytics** → `/dashboard/analytics` (future enhancement ready)

---

## 🔌 **API Routes Structure**

### **Authentication APIs**
- **Route**: `/api/auth/[...all]` 
- **File**: `src/app/api/auth/[...all]/route.ts`
- **Status**: ✅ Working with Better Auth
- **Features**: Google OAuth, session management

### **Dashboard APIs**
- **Route**: `/api/dashboard`
- **File**: `src/app/api/dashboard/route.ts` 
- **Status**: ✅ Implemented & Working
- **Features**: User data, watchlist, director changes, statistics

### **Company Search APIs (Task 2 Complete)**
- **Primary Search**: `/api/search?q=query`
  - **File**: `src/app/api/search/route.ts`
  - **Status**: ✅ Working with Companies House API
  - **Features**: Live company search, database storage
  
- **AI Analysis**: `/api/search/analyze`
  - **File**: `src/app/api/search/analyze/route.ts`
  - **Status**: ✅ Working with OpenAI integration
  - **Features**: AI insights, risk analysis, suggestions
  
- **Search History**: `/api/search/history`
  - **File**: `src/app/api/search/history/route.ts`
  - **Status**: ✅ Working with database tracking
  - **Features**: User search history, recent searches

### **Chat/AI APIs**
- **Route**: `/api/chat`
- **File**: `src/app/api/chat/route.ts`
- **Status**: ✅ Infrastructure ready for enhancement
- **Future Ready**: Can be extended for conversational AI features

---

## 📊 **Database Routes & Tables**

### **Schema File**: `src/lib/schema.ts`
- **Status**: ✅ Complete with all migrations applied

#### **Core Tables (Implemented & Working):**
- `user` - User accounts with roles and authentication
- `session` - User sessions for Better Auth
- `account` - OAuth provider accounts  
- `verification` - Email verification tokens

#### **Compliance Tables (Task 1 & 2 Complete):**
- `companies` - Companies House data storage
- `officers` - Company directors/officers
- `appointments` - Officer-to-company relationships
- `risk_reports` - Risk assessment data
- `watchlist` - User's monitored companies
- `sanctions` - PEP/sanctions data
- `documentation_urls` - Audit trail links
- `searchHistory` - User search tracking (Task 2)

---

## 🚀 **Future Enhancement Guidelines**

### **Reserved Routes for Future Development:**
- `/dashboard/analytics` - Advanced analytics dashboard
- `/dashboard/reports` - Report generation and management  
- `/dashboard/profile` - User profile management
- `/dashboard/settings` - Application settings
- `/dashboard/watchlist` - Dedicated watchlist management
- `/dashboard/alerts` - Alert management system

### **Reserved API Endpoints:**
- `/api/watchlist` - Watchlist CRUD operations
- `/api/companies/[id]` - Individual company details
- `/api/officers/[id]` - Officer information
- `/api/reports` - Report generation
- `/api/alerts` - Alert system
- `/api/analytics` - Analytics data

### **Reserved Database Tables:**
- `alerts` - System alert management
- `reports` - Generated report storage
- `user_preferences` - User customization settings
- `audit_logs` - System audit trail

---

## ⚠️ **Conflict Prevention Rules**

### **Route Naming Conventions:**
1. **Marketing routes**: Use root level (`/about`, `/pricing`)
2. **Dashboard routes**: Always prefix with `/dashboard`
3. **API routes**: Always prefix with `/api`
4. **Protected routes**: Ensure authentication checks

### **Navigation State Management:**
1. **Active tab detection**: Use URL search params (`?tab=name`)
2. **Authentication aware**: Check session state for navigation items
3. **Responsive handling**: Desktop/mobile menu variations
4. **Breadcrumb support**: Ready for complex navigation

### **Component Organization:**
1. **Page components**: `src/app/[route]/page.tsx`
2. **Shared components**: `src/components/`
3. **API routes**: `src/app/api/[endpoint]/route.ts`
4. **Hooks**: `src/hooks/`

---

## 📝 **Enhancement Checklist**

When adding new features, ensure:

- [ ] Route doesn't conflict with existing paths
- [ ] Authentication requirements are clear
- [ ] Navigation updates include both desktop and mobile
- [ ] Database schema changes include proper migrations
- [ ] API endpoints follow established patterns
- [ ] TypeScript types are properly defined
- [ ] Error handling follows project conventions
- [ ] Documentation is updated in this file

---

## 🎯 **Current Implementation Status**

**✅ FULLY IMPLEMENTED & WORKING:**
- Authentication system (Better Auth + Google OAuth)
- Marketing page with sign-in integration
- Dashboard main interface with 4-tab system
- Company search with real-time Companies House API (Task 2)
- AI-powered search insights and suggestions
- Database schema with all required tables
- Navigation system with responsive design

**🚧 INFRASTRUCTURE READY FOR ENHANCEMENT:**
- Network graph visualization area
- Risk assessment components
- Evidence/document management
- Advanced analytics
- Report generation
- Alert management

This documentation ensures all future enhancements can be implemented without conflicts while preserving the existing, working functionality.