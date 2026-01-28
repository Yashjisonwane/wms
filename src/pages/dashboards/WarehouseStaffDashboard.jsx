import React from 'react';
import { Card, Table, Button, Tag, Row, Col } from 'antd';
import {
    InboxOutlined,
    SendOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { MainLayout } from '../../components/layout/MainLayout';
import { KPICard } from '../../components/ui/KPICard';

export default function WarehouseStaffDashboard() {
    const { user } = useAuthStore();

    const stats = {
        receivedToday: { value: 15, change: 5, trend: 'up' },
        shippedToday: { value: 23, change: 3, trend: 'up' },
        tasksCompleted: { value: 38, change: 8, trend: 'up' },
        pendingTasks: { value: 12, change: -2, trend: 'down' },
    };

    const myTasks = [
        { id: 1, task: 'Receive PO-2024-045', type: 'Receiving', priority: 'high', status: 'in_progress' },
        { id: 2, task: 'Put away items to Zone A', type: 'Putaway', priority: 'normal', status: 'pending' },
        { id: 3, task: 'Cycle count Zone B', type: 'Counting', priority: 'low', status: 'pending' },
    ];

    const columns = [
        { title: 'Task', dataIndex: 'task', key: 'task', render: (text) => <span className="font-semibold">{text}</span> },
        { title: 'Type', dataIndex: 'type', key: 'type', render: (type) => <Tag className="rounded-full px-3">{type}</Tag> },
        {
            title: 'Priority',
            dataIndex: 'priority',
            key: 'priority',
            render: (priority) => (
                <Tag color={priority === 'high' ? 'red' : priority === 'normal' ? 'blue' : 'default'} className="uppercase text-[10px] font-bold rounded-full px-3">
                    {priority}
                </Tag>
            ),
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={status === 'in_progress' ? 'blue' : 'default'} className="uppercase text-[10px] font-bold rounded-full px-3">
                    {status.replace('_', ' ')}
                </Tag>
            ),
        },
        {
            title: 'Action',
            key: 'action',
            render: () => <Button type="link" size="small">Start Task</Button>,
        },
    ];

    return (
        <MainLayout>
            <div className="space-y-6 animate-in fade-in duration-500">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Operational Pulse</h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-widest leading-loose">Mission-critical task manifest and real-time operational flow for {user?.name || 'Staff'}</p>
                    </div>
                </div>

                {/* KPI Cards */}
                <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12} lg={6}>
                        <KPICard
                            title="Received Today"
                            value={stats.receivedToday.value}
                            change={stats.receivedToday.change}
                            trend={stats.receivedToday.trend}
                            icon={<InboxOutlined />}
                        />
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                        <KPICard
                            title="Shipped Today"
                            value={stats.shippedToday.value}
                            change={stats.shippedToday.change}
                            trend={stats.shippedToday.trend}
                            icon={<SendOutlined />}
                        />
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                        <KPICard
                            title="Tasks Completed"
                            value={stats.tasksCompleted.value}
                            change={stats.tasksCompleted.change}
                            trend={stats.tasksCompleted.trend}
                            icon={<CheckCircleOutlined />}
                        />
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                        <KPICard
                            title="Pending Tasks"
                            value={stats.pendingTasks.value}
                            change={stats.pendingTasks.change}
                            trend={stats.pendingTasks.trend}
                            icon={<ClockCircleOutlined />}
                        />
                    </Col>
                </Row>

                {/* My Tasks */}
                <Card title={<span className="font-bold text-gray-700">My Priority Tasks</span>} className="shadow-sm rounded-xl border-gray-100">
                    <Table
                        dataSource={myTasks}
                        columns={columns}
                        rowKey="id"
                        pagination={false}
                        size="middle"
                    />
                </Card>

                {/* Quick Actions */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Link to="/goods-receiving">
                        <Button block size="large" className="rounded-lg h-12">Receive Goods</Button>
                    </Link>
                    <Link to="/inventory/movements">
                        <Button block size="large" className="rounded-lg h-12">Stock Movement</Button>
                    </Link>
                    <Link to="/inventory/cycle-counts">
                        <Button block size="large" className="rounded-lg h-12">Cycle Count</Button>
                    </Link>
                    <Link to="/shipments">
                        <Button block size="large" className="rounded-lg h-12">Process Shipment</Button>
                    </Link>
                </div>
            </div>
        </MainLayout>
    );
}
