import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Tag, Card, Space, Statistic, Row, Col, Modal, Form, Input, Select, InputNumber, Drawer, Tabs, Progress, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, ClockCircleOutlined, SyncOutlined, CheckCircleOutlined, InboxOutlined, MinusCircleOutlined, SearchOutlined, ReloadOutlined, FireOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { MainLayout } from '../components/layout/MainLayout';
import { API_BASE_URL } from '../lib/constants';

const { Search } = Input;
const { Option } = Select;

export default function Picking() {
    const navigate = useNavigate();
    const { token } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [pickLists, setPickLists] = useState([]);
    const [orders, setOrders] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('all');
    const [form] = Form.useForm();

    const fetchData = useCallback(async (endpoint, setter) => {
        if (!token) return;
        try {
            const res = await fetch(`${API_BASE_URL}${endpoint}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setter(await res.json());
        } catch (err) {
            console.error(err);
        }
    }, [token]);

    useEffect(() => {
        setLoading(true);
        Promise.all([
            fetchData('/picking', setPickLists),
            fetchData('/sales-orders?status=PENDING', setOrders)
        ]).finally(() => setLoading(false));
    }, [fetchData]);

    const handleSubmit = async (values) => {
        try {
            const res = await fetch(`${API_BASE_URL}/picking`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(values)
            });
            if (res.ok) {
                message.success('Pick list generated!');
                setModalOpen(false);
                fetchData('/picking', setPickLists);
            }
        } catch (err) {
            message.error('Generation failed');
        }
    };

    const columns = [
        { title: 'Pick Ticket', dataIndex: 'pickListNumber', key: 'pn', render: (v, r) => <Link to={`/picking/${r.id}`} className="font-black text-indigo-600 italic tracking-tighter">{v}</Link> },
        { title: 'Origin Order', dataIndex: ['SalesOrder', 'orderNumber'], key: 'order' },
        { title: 'Strategy', dataIndex: 'type', key: 'type', render: (t) => <Tag color="blue" className="font-bold">{t || 'SINGLE'}</Tag> },
        {
            title: 'Fulfillment', key: 'fulfill', render: (_, r) => {
                const req = r.pickItems?.reduce((s, i) => s + i.quantityRequired, 0) || 1;
                const picked = r.pickItems?.reduce((s, i) => s + i.quantityPicked, 0) || 0;
                return <div className="w-24"><Progress percent={Math.round((picked / req) * 100)} size="small" strokeColor="#6366f1" /></div>;
            }
        },
        { title: 'Urgency', dataIndex: 'priority', key: 'prio', render: (p) => <Tag color={p === 'HIGH' ? 'red' : 'orange'} className="font-heavy uppercase">{p}</Tag> },
        { title: 'Status', dataIndex: 'status', key: 'status', render: (s) => <Tag color={s === 'COMPLETED' ? 'green' : 'blue'} className="uppercase font-extrabold">{s}</Tag> },
        {
            title: 'Action',
            key: 'act',
            render: (_, r) => (
                <Space>
                    <Button type="text" icon={<EyeOutlined />} />
                    <Button type="text" icon={<EditOutlined className="text-indigo-500" />} />
                    <Button type="text" danger icon={<DeleteOutlined />} />
                </Space>
            )
        }
    ];

    return (
        <MainLayout>
            <div className="space-y-6 animate-in fade-in duration-500">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Fulfillment Engine</h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-widest leading-loose">Coordinate pick-and-pack missions across the floor</p>
                    </div>
                    <Button type="primary" icon={<FireOutlined />} size="large" className="h-14 px-8 rounded-2xl bg-indigo-600 border-indigo-600 shadow-xl shadow-indigo-100" onClick={() => setModalOpen(true)}>
                        Spawn Pick Task
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="rounded-2xl border-none shadow-sm bg-slate-900 text-white"><div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Live Queue</div><div className="text-3xl font-black">{pickLists.filter(x => x.status !== 'COMPLETED').length}</div></Card>
                    <Card className="rounded-2xl border-none shadow-sm"><div className="text-[10px] font-bold text-red-500 uppercase tracking-widest mb-1">Hot Zone</div><div className="text-3xl font-black">{pickLists.filter(x => x.priority === 'HIGH').length}</div></Card>
                    <Card className="rounded-2xl border-none shadow-sm"><div className="text-[10px] font-bold text-green-500 uppercase tracking-widest mb-1">Dispatched</div><div className="text-3xl font-black">{pickLists.filter(x => x.status === 'COMPLETED').length}</div></Card>
                    <Card className="rounded-2xl border-none shadow-sm"><div className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mb-1">Units Picked</div><div className="text-3xl font-black">{pickLists.reduce((s, p) => s + (p.pickItems?.reduce((ss, i) => ss + i.quantityPicked, 0) || 0), 0)}</div></Card>
                </div>

                <Card className="rounded-3xl shadow-sm border-gray-100 overflow-hidden">
                    <div className="mb-6 p-2 bg-slate-50 rounded-2xl flex items-center gap-4">
                        <Search placeholder="ID, Ticket or Order Ref..." className="max-w-xs h-12 shadow-sm" prefix={<SearchOutlined />} />
                        <Tabs activeKey={activeTab} onChange={setActiveTab} items={[{ key: 'all', label: 'Unified View' }, { key: 'PENDING', label: 'Pending Queue' }, { key: 'IN_PROGRESS', label: 'Active Floor' }]} className="pick-tabs flex-1" />
                        <Button icon={<ReloadOutlined />} onClick={() => fetchData('/picking', setPickLists)} />
                    </div>
                    <Table columns={columns} dataSource={pickLists} rowKey="id" loading={loading} />
                </Card>

                <Modal title="Generate Fulfillment Directive" open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} width={700} className="generation-modal">
                    <Form form={form} layout="vertical" onFinish={handleSubmit} initialValues={{ type: 'SINGLE', priority: 'MEDIUM' }} className="pt-6">
                        <div className="grid grid-cols-2 gap-6">
                            <Form.Item label="Pick Methodology" name="type" rules={[{ required: true }]}><Select className="h-11 rounded-xl"><Option value="SINGLE">Single Order Pick</Option><Option value="BATCH">Batch (Multi-Order)</Option><Option value="WAVE">Wave Release</Option></Select></Form.Item>
                            <Form.Item label="Service Level" name="priority" rules={[{ required: true }]}><Select className="h-11 rounded-xl"><Option value="HIGH">Expedited/High</Option><Option value="MEDIUM">Standard/Normal</Option><Option value="LOW">Economy/Low</Option></Select></Form.Item>
                        </div>
                        <Form.Item label="Target Sales Order" name="orderId" rules={[{ required: true }]}>
                            <Select showSearch placeholder="Search confirmed orders..." className="h-11 rounded-xl">
                                {orders.map(o => <Option key={o.id} value={o.id}>{o.orderNumber} - {o.customer?.name} ({o.salesOrderItems?.length} lines)</Option>)}
                            </Select>
                        </Form.Item>
                        <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 mb-4">
                            <h4 className="text-indigo-800 font-bold mb-1">Heuristic Engine</h4>
                            <p className="text-[10px] text-indigo-600 uppercase font-bold tracking-tight">AI will auto-allocate inventory from nearest bin locations upon generation.</p>
                        </div>
                    </Form>
                </Modal>
            </div>
        </MainLayout>
    );
}
