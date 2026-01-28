import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import ProtectedRoute from './components/ProtectedRoute';

// Lazy load pages for better performance
const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const Companies = lazy(() => import('./pages/Companies'));
const PickerDashboard = lazy(() => import('./pages/dashboards/PickerDashboard'));
const PackerDashboard = lazy(() => import('./pages/dashboards/PackerDashboard'));
const ManagerDashboard = lazy(() => import('./pages/dashboards/ManagerDashboard'));
const WarehouseStaffDashboard = lazy(() => import('./pages/dashboards/WarehouseStaffDashboard'));
const Warehouses = lazy(() => import('./pages/Warehouses'));
const WarehouseZones = lazy(() => import('./pages/warehouses/Zones'));
const WarehouseLocations = lazy(() => import('./pages/warehouses/Locations'));
const InventoryAdjustments = lazy(() => import('./pages/inventory/Adjustments'));
const InventoryCycleCounts = lazy(() => import('./pages/inventory/CycleCounts'));
const InventoryMovements = lazy(() => import('./pages/inventory/Movements'));
const ProductCategories = lazy(() => import('./pages/products/Categories'));
const ProductBundles = lazy(() => import('./pages/products/Bundles'));
const Clients = lazy(() => import('./pages/Clients'));
const BarcodeScanner = lazy(() => import('./pages/Barcode'));
const AnalyticsPricing = lazy(() => import('./pages/analytics/PricingCalculator'));
const AnalyticsMargins = lazy(() => import('./pages/analytics/MarginAnalysis'));
const Labels = lazy(() => import('./pages/Labels'));
const Reports = lazy(() => import('./pages/Reports'));
const MarketplaceApi = lazy(() => import('./pages/integrations/MarketplaceApi'));
const Roles = lazy(() => import('./pages/Roles'));
const Products = lazy(() => import('./pages/Products'));
const Inventory = lazy(() => import('./pages/Inventory'));
const SalesOrders = lazy(() => import('./pages/outbound/SalesOrders'));
const Users = lazy(() => import('./pages/Users'));
const Picking = lazy(() => import('./pages/Picking'));
const Customers = lazy(() => import('./pages/Customers'));
const Suppliers = lazy(() => import('./pages/Suppliers'));
const PurchaseOrders = lazy(() => import('./pages/inbound/PurchaseOrders'));
const GoodsReceiving = lazy(() => import('./pages/inbound/GoodsReceiving'));
const Packing = lazy(() => import('./pages/outbound/Packing'));
const Shipments = lazy(() => import('./pages/outbound/Shipments'));
const Returns = lazy(() => import('./pages/outbound/Returns'));
const Settings = lazy(() => import('./pages/Settings'));



// Loading component
const PageLoader = () => (
    <div className="flex items-center justify-center min-h-screen">
        <Spin size="large" />
    </div>
);

function App() {
    return (
        <Suspense fallback={<PageLoader />}>
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/auth/login" element={<LoginPage />} />
                <Route path="/auth/register" element={<RegisterPage />} />
                <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />

                {/* Protected Routes */}
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/companies"
                    element={
                        <ProtectedRoute>
                            <Companies />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/dashboards/picker"
                    element={
                        <ProtectedRoute>
                            <PickerDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/dashboards/packer"
                    element={
                        <ProtectedRoute>
                            <PackerDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/dashboards/manager"
                    element={
                        <ProtectedRoute>
                            <ManagerDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/dashboards/warehouse-staff"
                    element={
                        <ProtectedRoute>
                            <WarehouseStaffDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <ProfilePage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/warehouses"
                    element={
                        <ProtectedRoute>
                            <Warehouses />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/warehouses/zones"
                    element={
                        <ProtectedRoute>
                            <WarehouseZones />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/products"
                    element={
                        <ProtectedRoute>
                            <Products />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/inventory"
                    element={
                        <ProtectedRoute>
                            <Inventory />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/sales-orders"
                    element={
                        <ProtectedRoute>
                            <SalesOrders />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/users"
                    element={
                        <ProtectedRoute>
                            <Users />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/picking"
                    element={
                        <ProtectedRoute>
                            <Picking />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/customers"
                    element={
                        <ProtectedRoute>
                            <Customers />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/suppliers"
                    element={
                        <ProtectedRoute>
                            <Suppliers />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/purchase-orders"
                    element={
                        <ProtectedRoute>
                            <PurchaseOrders />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/goods-receiving"
                    element={
                        <ProtectedRoute>
                            <GoodsReceiving />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/packing"
                    element={
                        <ProtectedRoute>
                            <Packing />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/shipments"
                    element={
                        <ProtectedRoute>
                            <Shipments />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/returns"
                    element={
                        <ProtectedRoute>
                            <Returns />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/settings"
                    element={
                        <ProtectedRoute>
                            <Settings />
                        </ProtectedRoute>
                    }
                />
                <Route path="/warehouses/locations" element={<ProtectedRoute><WarehouseLocations /></ProtectedRoute>} />
                <Route path="/products/categories" element={<ProtectedRoute><ProductCategories /></ProtectedRoute>} />
                <Route path="/products/bundles" element={<ProtectedRoute><ProductBundles /></ProtectedRoute>} />
                <Route path="/inventory/adjustments" element={<ProtectedRoute><InventoryAdjustments /></ProtectedRoute>} />
                <Route path="/inventory/cycle-counts" element={<ProtectedRoute><InventoryCycleCounts /></ProtectedRoute>} />
                <Route path="/inventory/movements" element={<ProtectedRoute><InventoryMovements /></ProtectedRoute>} />
                <Route path="/clients" element={<ProtectedRoute><Clients /></ProtectedRoute>} />
                <Route path="/barcode" element={<ProtectedRoute><BarcodeScanner /></ProtectedRoute>} />
                <Route path="/settings/marketplace-api" element={<ProtectedRoute><MarketplaceApi /></ProtectedRoute>} />
                <Route path="/analytics/pricing-calculator" element={<ProtectedRoute><AnalyticsPricing /></ProtectedRoute>} />
                <Route path="/analytics/margins" element={<ProtectedRoute><AnalyticsMargins /></ProtectedRoute>} />
                <Route path="/labels" element={<ProtectedRoute><Labels /></ProtectedRoute>} />
                <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
                <Route path="/roles" element={<ProtectedRoute><Roles /></ProtectedRoute>} />
                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <ProfilePage />
                        </ProtectedRoute>
                    }
                />


                {/* Catch all - redirect to home */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Suspense>
    );
}

export default App;
