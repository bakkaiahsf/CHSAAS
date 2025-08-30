# BRITS-AI Dashboard

## Overview

The BRITS-AI Dashboard is a comprehensive compliance management interface that provides users with powerful tools for company research, risk monitoring, and compliance tracking. Built with a multi-tab layout for organized access to different functional areas.

## Core Features

### 1. Overview Tab
**Purpose**: Executive dashboard with key metrics and quick actions

#### Metrics Cards
- **Total Searches**: Track company lookup activity
- **Risk Alerts**: Monitor compliance warnings
- **Compliance Score**: Overall compliance health percentage
- **Monitored Companies**: Count of actively tracked companies

#### Recent Activities
- **Compliance Activities**: Timeline of recent compliance actions
- **Status Indicators**: Color-coded status icons (green, yellow, red)
- **Timestamps**: Relative time display for recency

#### Quick Actions Grid
- **Generate Report**: Direct access to report creation
- **Company Search**: Quick link to search functionality  
- **Analytics**: Access to detailed analytics
- **Risk Alerts**: Jump to alert management

### 2. Company Search Tab
**Purpose**: Comprehensive UK company lookup and analysis

#### Search Interface
- **Smart Search**: Company name or registration number input
- **Real-time Search**: Loading states with spinner animation
- **Enter Key Support**: Keyboard accessibility

#### Search Results
- **Company Cards**: Detailed company information display
- **Risk Scoring**: Color-coded risk assessment (Green: 90+, Yellow: 70-89, Red: <70)
- **Compliance Status**: Visual status indicators with icons
- **Key Metrics**: Incorporation date, address, director count
- **Industry Tags**: Categorized business sectors

#### Mock Data
Includes sample companies for demonstration:
- TechCorp Limited (Risk: 85, Status: Good)
- Innovation Holdings PLC (Risk: 72, Status: Warning)  
- Green Energy Solutions Ltd (Risk: 95, Status: Excellent)

### 3. Risk Monitoring Tab
**Purpose**: Real-time compliance risk tracking and alerts
- Currently shows placeholder for future implementation
- Designed for 24/7 monitoring capabilities
- Custom alert rule configuration

### 4. Reports Tab  
**Purpose**: Analytics and compliance report generation
- Currently shows placeholder for future implementation
- Planned for customizable dashboard creation
- Regulatory template support

## Technical Implementation

### Key Components

#### Files Created/Modified
- `src/app/dashboard/page.tsx` - Complete dashboard replacement
- `src/components/ui/tabs.tsx` - Added via shadcn
- `src/components/ui/input.tsx` - Added via shadcn

#### Dependencies
- **React Hooks**: useState for search state management
- **shadcn/ui Components**: Tabs, Cards, Input, Button, Badge
- **Lucide React**: Comprehensive icon set
- **Better Auth**: Session management integration

#### State Management
- `searchQuery`: Current search input value
- `searchResults`: Array of company search results  
- `isSearching`: Loading state for search operations

### Authentication Integration
- **Session Check**: Redirects unauthenticated users
- **Loading States**: Proper loading UI during auth check
- **User Greeting**: Personalized welcome message

## UI/UX Design

### Visual Design
- **Gradient Branding**: BRITS-AI gradient applied to dashboard title
- **Card-based Layout**: Clean card components for content organization
- **Color Coding**: Consistent color scheme for status and risk indicators
- **Responsive Grid**: Adapts to different screen sizes

### Interaction Design
- **Hover Effects**: Card shadows and button interactions
- **Loading States**: Spinners and disabled states during operations
- **Keyboard Support**: Enter key for search execution
- **Visual Feedback**: Clear success/error states

### Information Architecture
- **Tab Navigation**: Logical grouping of related functions
- **Progressive Disclosure**: Details revealed as needed
- **Consistent Layout**: Similar patterns across tabs

## Search Functionality

### Search Logic
```javascript
const handleSearch = async () => {
  if (!searchQuery.trim()) return;
  setIsSearching(true);
  
  // Simulated API call with filter logic
  const results = mockCompanies.filter(company => 
    company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    company.companyNumber.includes(searchQuery)
  );
  
  setSearchResults(results);
  setIsSearching(false);
};
```

### Result Display
- **Company Cards**: Rich information display
- **Risk Badges**: Dynamic color coding based on score
- **Status Icons**: Visual compliance status indicators
- **Action Buttons**: "View Details" for deeper investigation

## Future Enhancements

### Planned Features
- **Real API Integration**: Connect to Companies House API
- **Advanced Filtering**: Industry, location, size filters
- **Export Functionality**: CSV/PDF export of search results
- **Saved Searches**: Bookmark frequently used searches
- **Bulk Operations**: Multi-company actions

### Risk Monitoring
- **Real-time Alerts**: Push notifications for risk changes
- **Custom Rules**: User-defined monitoring criteria  
- **Dashboard Widgets**: Configurable risk overview
- **Integration APIs**: Third-party risk data sources

### Analytics & Reporting
- **Custom Dashboards**: Drag-and-drop dashboard builder
- **Scheduled Reports**: Automated report delivery
- **Data Visualization**: Charts and graphs for trends
- **Compliance Templates**: Pre-built regulatory reports

## Configuration

### Environment Setup
No additional environment variables required beyond existing auth setup.

### Customization
- Mock data easily replaceable with real API calls
- Color schemes defined in Tailwind classes
- Component structure allows easy extension

## Testing

### Manual Testing Checklist
- [ ] Authentication flow works correctly
- [ ] Search functionality responds properly
- [ ] Tab navigation functions smoothly  
- [ ] Responsive design works on mobile
- [ ] Loading states display correctly
- [ ] Mock data displays properly

### Future Automated Testing
- Unit tests for search logic
- Integration tests for auth flow
- E2E tests for complete user journeys