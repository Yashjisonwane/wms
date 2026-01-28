# Implementation Plan - Standardizing UI and Fixing Blank Pages

The goal is to ensure all pages in the React project have a consistent, premium UI (matching the user's "Same UI" request) and to resolve the "blank page" issues caused by missing imports and fragile data fetching.

## 1. Core Consistency Rules
- **Header Style**: 
  ```jsx
  <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Page Title</h1>
  <p className="text-gray-500 font-bold text-xs uppercase tracking-widest leading-loose">Description...</p>
  ```
- **Data Fetching**: 
  Always use `Array.isArray()` checks to prevent crashes if the API returns an object or error.
- **Imports**:
  Ensure `const { Search } = Input;` and `const { Title, Text } = Typography;` are present if used.
- **Loading States**:
  Maintain `Spin` or `Table loading` props for all data views.

## 2. Work Packages

### Package 1: Catalog & Taxonomy (DONE partially)
- [x] Products.jsx: Standardized header, added InputNumber, defensive data check.
- [x] Bundles.jsx: Fixed missing Search, standardized header, defensive data check.
- [ ] Categories.jsx: Standardize header, add defensive check.

### Package 2: Infrastructure & Locations
- [ ] Warehouses.jsx: Standardize header, add defensive check.
- [ ] Zones.jsx: Standardize header, add defensive check.
- [ ] Locations.jsx: Standardize header, add defensive check (Already started).

### Package 3: Inventory & Logistics
- [ ] Inventory.jsx: Standardize header, add defensive check.
- [ ] Adjustments.jsx, CycleCounts.jsx, Movements.jsx: Review and standardize.
- [ ] Barcode.jsx: Standardize header, add defensive check.

### Package 4: Inbound & Outbound
- [ ] Suppliers.jsx, Customers.jsx, Clients.jsx: Standardize headers/UI.
- [ ] PurchaseOrders.jsx, GoodsReceiving.jsx: Review and standardize.
- [ ] SalesOrders.jsx, Packing.jsx, Shipments.jsx, Returns.jsx: Review and standardize.

### Package 5: Access & Analytics
- [ ] Users.jsx, Roles.jsx: Already mostly premium, review for consistency.
- [ ] MarketplaceApi.jsx: Review and standardize.
- [ ] Dashboard.jsx: Standardize KPI card styles.

## 3. Execution
I will proceed with applying these changes in multiple `multi_replace_file_content` calls.
