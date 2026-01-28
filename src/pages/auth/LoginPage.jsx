import React, { useState } from 'react';
import { Form, Input, Button, Card, Checkbox, message, Divider } from 'antd';
import { UserOutlined, LockOutlined, BoxPlotOutlined, CrownOutlined, TeamOutlined, InboxOutlined, ShoppingCartOutlined, EyeOutlined, DatabaseOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { Link } from 'react-router-dom';
import { APP_NAME } from '../../lib/constants';
import { getDefaultRouteForRole } from '../../lib/permissions';

// Quick login users - Real backend accounts matching seed.js
const DEMO_USERS = [
    { email: 'admin@kiaan-wms.com', password: 'Admin@123', role: 'SUPER_ADMIN', name: 'Super Admin', icon: <CrownOutlined />, color: 'gold', access: 'Full system access' },
    { email: 'companyadmin@kiaan-wms.com', password: 'Admin@123', role: 'COMPANY_ADMIN', name: 'Company Admin', icon: <TeamOutlined />, color: 'blue', access: 'Company management' },
    { email: 'warehousemanager@kiaan-wms.com', password: 'Admin@123', role: 'WAREHOUSE_MANAGER', name: 'Warehouse Mgr', icon: <BoxPlotOutlined />, color: 'green', access: 'Warehouse operations' },
    { email: 'inventorymanager@kiaan-wms.com', password: 'Admin@123', role: 'INVENTORY_MANAGER', name: 'Inventory Mgr', icon: <DatabaseOutlined />, color: 'cyan', access: 'Inventory control' },
    { email: 'picker@kiaan-wms.com', password: 'Admin@123', role: 'PICKER', name: 'Picker', icon: <InboxOutlined />, color: 'orange', access: 'Pick lists only' },
    { email: 'packer@kiaan-wms.com', password: 'Admin@123', role: 'PACKER', name: 'Packer', icon: <ShoppingCartOutlined />, color: 'magenta', access: 'Packing & shipments' },
    { email: 'viewer@kiaan-wms.com', password: 'Admin@123', role: 'VIEWER', name: 'Viewer', icon: <EyeOutlined />, color: 'purple', access: 'Read-only reports' },
];

export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [quickLoginLoading, setQuickLoginLoading] = useState(null);

    const [form] = Form.useForm();

    const onFinish = async (values) => {
        setLoading(true);
        try {
            await login(values.email, values.password);
            message.success('Login successful!');

            // Get redirect path from query params or default route
            const params = new URLSearchParams(location.search);
            const redirect = params.get('redirect');

            const authState = useAuthStore.getState();
            const userRole = authState.user?.role || 'viewer';
            const redirectPath = redirect || getDefaultRouteForRole(userRole);
            navigate(redirectPath);
        } catch (error) {
            message.error('Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    const handleQuickLogin = async (demoUser) => {
        setQuickLoginLoading(demoUser.email);
        // Populate form fields visual feedback
        form.setFieldsValue({
            email: demoUser.email,
            password: demoUser.password,
        });

        try {
            await login(demoUser.email, demoUser.password);
            message.success(`Logged in as ${demoUser.name}!`);

            // Redirect based on role
            const redirectPath = getDefaultRouteForRole(demoUser.role);
            navigate(redirectPath);
        } catch (error) {
            message.error('Quick login failed.');
        } finally {
            setQuickLoginLoading(null);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
            <Card className="w-full max-w-md shadow-2xl">
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-4">
                        <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
                            <BoxPlotOutlined className="text-3xl text-white" />
                        </div>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900">{APP_NAME}</h2>
                    <p className="mt-2 text-sm text-gray-600">
                        Sign in to your account to continue
                    </p>
                </div>

                <Form
                    form={form}
                    name="login"
                    initialValues={{ remember: true }}
                    onFinish={onFinish}
                    layout="vertical"
                    size="large"
                >
                    <Form.Item
                        name="email"
                        label="Email"
                        rules={[
                            { required: true, message: 'Please input your email!' },
                            { type: 'email', message: 'Please enter a valid email!' },
                        ]}
                    >
                        <Input
                            prefix={<UserOutlined className="text-gray-400" />}
                            placeholder="admin@example.com"
                            data-testid="email-input"
                            type="email"
                        />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        label="Password"
                        rules={[{ required: true, message: 'Please input your password!' }]}
                    >
                        <Input.Password
                            prefix={<LockOutlined className="text-gray-400" />}
                            placeholder="Enter your password"
                            data-testid="password-input"
                        />
                    </Form.Item>

                    <div className="flex items-center justify-between mb-6">
                        <Form.Item name="remember" valuePropName="checked" noStyle>
                            <Checkbox>Remember me</Checkbox>
                        </Form.Item>

                        <Link to="/auth/forgot-password" className="text-sm text-blue-600 hover:text-blue-800">
                            Forgot password?
                        </Link>
                    </div>

                    <Form.Item>
                        <Button
                            type="primary"
                            htmlType="submit"
                            block
                            loading={loading}
                            className="h-12 text-base font-medium"
                            data-testid="login-submit-button"
                        >
                            Sign In
                        </Button>
                    </Form.Item>

                    <div className="text-center mt-4">
                        <span className="text-gray-600">Don't have an account? </span>
                        <Link to="/auth/register" className="text-blue-600 hover:text-blue-800 font-medium">
                            Register here
                        </Link>
                    </div>
                </Form>

                <Divider className="my-6">Quick Login (Demo)</Divider>

                <div className="grid grid-cols-2 gap-3">
                    {DEMO_USERS.map((demoUser) => (
                        <Button
                            key={demoUser.email}
                            block
                            size="large"
                            onClick={() => handleQuickLogin(demoUser)}
                            loading={quickLoginLoading === demoUser.email}
                            className="flex items-center justify-start h-auto py-3 px-3 text-left border-gray-200 hover:border-blue-400 hover:text-blue-600 transition-all shadow-sm"
                            style={{ display: 'flex' }}
                        >
                            <div className="mr-3 text-xl text-blue-500 bg-blue-50 p-2 rounded-lg">
                                {demoUser.icon}
                            </div>
                            <div className="flex flex-col min-w-0 flex-1">
                                <span className="font-semibold text-sm truncate text-gray-800">{demoUser.name}</span>
                                <span className="text-[10px] text-gray-500 uppercase tracking-wider font-medium mt-0.5">
                                    {demoUser.role.replace(/_/g, ' ')}
                                </span>
                            </div>
                        </Button>
                    ))}
                </div>

                <div className="mt-6 pt-4 border-t border-gray-200">
                    <div className="text-xs text-center text-gray-500 space-y-1">
                        <p><strong>All Accounts:</strong> Password is <code className="bg-gray-100 px-1 rounded">Admin@123</code></p>
                        <p className="text-gray-400">Each role has different menu access - test RBAC by switching accounts</p>
                    </div>
                </div>
            </Card>
        </div>
    );
}
