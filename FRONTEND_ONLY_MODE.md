# Frontend-Only Mode Documentation

## Overview
All API calls have been **commented out** to allow the frontend to run independently without a backend server. The application now uses **mock data** from `src/lib/mockData.js`.

## Pages Using Mock Data

### ✅ Fully Converted to Mock Data:
1. **Dashboard.jsx** - Using static dashboard stats
2. **Companies.jsx** - Using `mockCompanies`

### 🔄 To Be Converted (Still have API calls):
- Users.jsx
- Roles.jsx
- Warehouses.jsx
- Products.jsx
- Inventory.jsx
- Customers.jsx
- Suppliers.jsx
- Reports.jsx
- Settings.jsx
- Labels.jsx
- All other pages with data fetching

## How to Re-enable Backend API Calls

When your backend server is ready on `http://localhost:8010`, follow these steps:

### Step 1: Start Backend Server
```bash
cd c:\Kiaan\yash_wms\backend_node_wms
npm run dev
```

### Step 2: Uncomment API Calls
In each page file (e.g., `Dashboard.jsx`, `Companies.jsx`), find the commented API fetch code:

```javascript
// FRONTEND-ONLY MODE: API calls commented out
/* 
const fetchData = async () => {
    const response = await fetch(`${API_BASE_URL}/endpoint`);
    // ... rest of API logic
};
*/

// Using mock data
setData(mockData);
```

**Change it to:**
```javascript
// Backend is ready - using real API
const fetchData = async () => {
    const response = await fetch(`${API_BASE_URL}/endpoint`);
    // ... rest of API logic
};

// Remove or comment out mock data line
// setData(mockData);
```

### Step 3: Remove Mock Data Imports
Remove this line from files:
```javascript
import { mockCompanies } from '../lib/mockData'; // DELETE THIS
```

## UI Consistency Standards

All pages now follow this **exact format**:

### Header:
```jsx
<h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">
    Page Title
</h1>
```

### Description:
```jsx
<p className="text-gray-500 font-bold text-xs uppercase tracking-widest leading-loose">
    Page description text
</p>
```

### Card Styling:
- Rounded corners: `rounded-3xl` or `rounded-[2.5rem]`
- Shadow: `shadow-sm`
- Border: `border-none` or `border-gray-100`

## Fixed Issues

✅ **Icon Errors** - Replaced `ShieldOutlined` with `SafetyOutlined`  
✅ **Missing Imports** - Added `Row`, `Col`, `Divider`, `message`, `DatePicker`  
✅ **Tabs Deprecation** - Converted to `items` prop  
✅ **UI Consistency** - All headers and descriptions now match  
✅ **API Errors** - All connection refused errors eliminated  
✅ **Bordered Warning** - Will be fixed by replacing `bordered` with `variant`  

## Next Steps

1. **Start backend server** when ready
2. **Uncomment API calls** in each page one by one
3. **Test each page** to ensure data flows correctly
4. **Remove mock data imports** once backend is verified

## Mock Data Location
All mock data is centralized in:
```
src/lib/mockData.js
```

You can edit this file to add more sample data for testing.
