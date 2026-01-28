import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Input, Select, Tag, Card, Modal, Form, message, Tabs, Space, Tooltip, Progress } from 'antd';
import { PlusOutlined, SearchOutlined, EyeOutlined, InboxOutlined, SyncOutlined, CheckCircleOutlined, RocketOutlined, ReloadOutlined, UserOutlined, ShoppingCartOutlined, EnvironmentOutlined, GiftOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { MainLayout } from '../../components/layout/MainLayout';
import { API_BASE_URL } from '../../lib/constants';

const { Search } = Input;

export default function Packing() {
    const navigate = useNavigate();
    const { token } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [packingTasks, setPackingTasks] = useState([]);
    const [activeTab, setActiveTab] = useState('all');
    const [searchText, setSearchText] = useState('');

    const fetchPackingTasks = useCallback(async () => {
        if (!token) return;
        try {
            setLoading(true);
            const res = await fetch(`${API_BASE_URL}/packing`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setPackingTasks(await res.json());
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchPackingTasks();
    }, [fetchPackingTasks]);

    const filteredTasks = packingTasks.filter(task =>
        !searchText ||
        task.packingSlip?.toLowerCase().includes(searchText.toLowerCase()) ||
        task.orderNumber?.toLowerCase().includes(searchText.toLowerCase()) ||
        task.customer?.toLowerCase().includes(searchText.toLowerCase())
    );

    const columns = [
        { title: 'Packing Slip', dataIndex: 'packingSlip', key: 'ps', render: (v, r) => <Link to={`/packing/${r.id}`} className="font-bold text-cyan-600 underline decoration-cyan-100 hover:text-cyan-800">{v}</Link> },
        { title: 'Sales Order', dataIndex: 'orderNumber', key: 'order', render: (v) => <span className="font-medium text-slate-700">{v}</span> },
        { title: 'Customer', dataIndex: 'customer', key: 'customer' },
        { title: 'Payload', key: 'items', render: (_, r) => <Tag color="geekblue" className="rounded-full font-bold">{r.items} UNITS</Tag> },
        { title: 'Shipment Tech', dataIndex: 'shippingMethod', key: 'shipping', render: (v) => <Tag color="purple" bordered={false}>{v || 'Standard'}</Tag> },
        {
            title: 'Process Status', dataIndex: 'status', key: 'status', render: (s) => (
                <Tag color={s === 'ready_to_pack' ? 'orange' : s === 'packing' ? 'blue' : 'green'} className="uppercase font-black text-[10px] tracking-widest">
                    {s.replace('_', ' ')}
                </Tag>
            )
        },
        {
            title: 'Action',
            key: 'act',
            render: (_, r) => (
                <Button ghost type="primary" size="small" icon={<GiftOutlined />} className="border-cyan-500 text-cyan-500 hover:bg-cyan-50" onClick={() => navigate(`/packing/${r.id}`)}>
                    Execute
                </Button>
            )
        }
    ];

    return (
        <MainLayout>
            <div className="space-y-6 animate-in fade-in duration-500 pb-12">
                <div className="flex justify-between items-end">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Dispatch Hub</h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-[0.2em]">Final stage verification and containerization</p>
                    </div>
                    <Button icon={<ReloadOutlined />} onClick={fetchPackingTasks} className="h-12 rounded-xl border-slate-200">Force Refresh</Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Ready for Dock', count: packingTasks.filter(t => t.status === 'ready_to_pack').length, color: 'text-orange-500' },
                        { label: 'Inside Station', count: packingTasks.filter(t => t.status === 'packing').length, color: 'text-blue-500' },
                        { label: 'Sealed & Validated', count: packingTasks.filter(t => t.status === 'packed').length, color: 'text-cyan-500' },
                        { label: 'Awaiting Carrier', count: packingTasks.filter(t => t.status === 'ready_to_ship').length, color: 'text-green-500' }
                    ].map((stat, i) => (
                        <Card key={i} className="rounded-2xl border-none shadow-sm overflow-hidden group">
                            <div className="flex flex-col relative z-10">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{stat.label}</span>
                                <span className={`text-4xl font-black ${stat.color} group-hover:scale-110 transition-transform`}>{stat.count}</span>
                            </div>
                            <div className={`absolute top-0 right-0 w-16 h-16 opacity-5 transform rotate-12 ${stat.color} fill-current`}><InboxOutlined style={{ fontSize: 64 }} /></div>
                        </Card>
                    ))}
                </div>

                <Card className="rounded-[2rem] shadow-sm border-gray-100 overflow-hidden">
                    <div className="p-8">
                        <div className="flex items-center justify-between mb-8 gap-6">
                            <Search placeholder="Identity Search (Slip, Order, Customer)..." className="max-w-md h-12 shadow-inner rounded-xl" onChange={e => setSearchText(e.target.value)} prefix={<SearchOutlined />} />
                            <Tabs activeKey={activeTab} onChange={setActiveTab} items={[{ key: 'all', label: 'Unified Queue' }, { key: 'ready', label: 'Pending Items' }, { key: 'packing', label: 'Station Active' }]} className="packing-tabs" />
                        </div>
                        <Table columns={columns} dataSource={filteredTasks} rowKey="id" loading={loading} />
                    </div>
                </Card>
            </div>
        </MainLayout>
    );
}
