import React, { useEffect, useState } from 'react';
import { Card, Table, Button, Tag, Row, Col, Progress, Spin, message } from 'antd';
import {
    DatabaseOutlined,
    ShoppingCartOutlined,
    TeamOutlined,
    WarningOutlined,
    ReloadOutlined,
    BarChartOutlined,
    ArrowUpOutlined
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { MainLayout } from '../../components/layout/MainLayout';
import { KPICard } from '../../components/ui/KPICard';
import { API_BASE_URL } from '../../lib/constants';

export default function ManagerDashboard() {
    const { user, token } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState({
        stats: {
            totalOrders: { value: 156, change: 12, trend: 'up' },
            activeStaff: { value: 24, change: 2, trend: 'up' },
            warehouseUtilization: { value: 78, change: -3, trend: 'down' },
            pendingIssues: { value: 8, change: -2, trend: 'down' },
        },
        staffPerformance: [
            { id: 1, name: 'John Picker', role: 'Picker', ordersCompleted: 45, efficiency: 95 },
            { id: 2, name: 'Sarah Packer', role: 'Packer', ordersCompleted: 38, efficiency: 92 },
            { id: 3, name: 'Mike Handler', role: 'Staff', ordersCompleted: 32, efficiency: 88 },
            { id: 4, name: 'Emma Wilson', role: 'Picker', ordersCompleted: 41, efficiency: 94 },
        ],
    });

    const fetchDashboardData = async () => {
        if (!token) return;
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/dashboards/manager`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const stats = await response.json();
                setData(prev => ({ ...prev, ...stats }));
            }
        } catch (error) {
            console.error('Failed to fetch manager stats:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, [user?.id]);

    const columns = [
        {
            title: 'Staff Member',
            dataIndex: 'name',
            key: 'name',
            render: (text) => <div className="font-semibold text-gray-800">{text}</div>
        },
        {
            title: 'Role',
            dataIndex: 'role',
            key: 'role',
            render: (role) => (
                <Tag color={role === 'Picker' ? 'blue' : role === 'Packer' ? 'purple' : 'cyan'}>
                    {role}
                </Tag>
            )
        },
        {
            title: 'Orders Completd',
            dataIndex: 'ordersCompleted',
            key: 'ordersCompleted',
            align: 'center',
            render: (val) => <span className="font-bold">{val}</span>
        },
        {
            title: 'Efficiency Index',
            dataIndex: 'efficiency',
            key: 'efficiency',
            render: (efficiency) => (
                <div className="flex items-center gap-3">
                    <Progress percent={efficiency} size="small" className="flex-1" strokeColor={efficiency > 90 ? '#52c41a' : '#1890ff'} />
                    <span className="text-xs font-bold text-gray-500 w-8">{efficiency}%</span>
                </div>
            ),
        },
    ];

    return (
        <MainLayout>
            <div className="space-y-6 animate-in fade-in duration-500">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Operations Command</h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-widest leading-loose">High-level strategic overview of warehouse health, node efficiency, and team choreography</p>
                    </div>
                    <Space>
                        <Button icon={<BarChartOutlined />} className="rounded-lg">Analytics Reports</Button>
                        <Button
                            type="primary"
                            icon={<ReloadOutlined />}
                            onClick={fetchDashboardData}
                            loading={loading}
                            className="rounded-lg shadow-md"
                        >
                            Refresh Data
                        </Button>
                    </Space>
                </div>

                {/* KPI Cards */}
                <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12} lg={6}>
                        <KPICard
                            title="Total Orders Today"
                            value={data.stats.totalOrders.value}
                            change={data.stats.totalOrders.change}
                            trend={data.stats.totalOrders.trend}
                            icon={<ShoppingCartOutlined />}
                        />
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                        <KPICard
                            title="Active On-floor Staff"
                            value={data.stats.activeStaff.value}
                            change={data.stats.activeStaff.change}
                            trend={data.stats.activeStaff.trend}
                            icon={<TeamOutlined />}
                        />
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                        <KPICard
                            title="Warehouse Capacity"
                            value={data.stats.warehouseUtilization.value}
                            change={data.stats.warehouseUtilization.change}
                            trend={data.stats.warehouseUtilization.trend}
                            icon={<DatabaseOutlined />}
                            suffix="%"
                        />
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                        <KPICard
                            title="Pending Alerts"
                            value={data.stats.pendingIssues.value}
                            change={data.stats.pendingIssues.change}
                            trend={data.stats.pendingIssues.trend}
                            icon={<WarningOutlined />}
                            className="border-l-4 border-l-red-400"
                        />
                    </Col>
                </Row>

                {/* Staff Performance */}
                <Card
                    title={<span className="font-bold text-gray-700">Team Performance Monitor</span>}
                    className="shadow-sm rounded-xl border-gray-100"
                    extra={<Button type="link" className="text-blue-600">Manage Teams</Button>}
                >
                    <Table
                        dataSource={data.staffPerformance}
                        columns={columns}
                        rowKey="id"
                        pagination={false}
                        size="middle"
                    />
                </Card>

                {/* Manager Actions */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Link to="/users">
                        <Card hoverable className="text-center rounded-xl p-2 border-blue-50">
                            <TeamOutlined className="text-2xl text-blue-500 mb-2" />
                            <h4 className="font-bold">Staff Directory</h4>
                        </Card>
                    </Link>
                    <Link to="/reports">
                        <Card hoverable className="text-center rounded-xl p-2 border-green-50">
                            <BarChartOutlined className="text-2xl text-green-500 mb-2" />
                            <h4 className="font-bold">Operations Report</h4>
                        </Card>
                    </Link>
                    <Link to="/warehouses">
                        <Card hoverable className="text-center rounded-xl p-2 border-purple-50">
                            <DatabaseOutlined className="text-2xl text-purple-500 mb-2" />
                            <h4 className="font-bold">Network Config</h4>
                        </Card>
                    </Link>
                    <Link to="/inventory">
                        <Card hoverable className="text-center rounded-xl p-2 border-orange-50">
                            <WarningOutlined className="text-2xl text-orange-500 mb-2" />
                            <h4 className="font-bold">Inventory Audit</h4>
                        </Card>
                    </Link>
                </div>
            </div>
        </MainLayout>
    );
}
