import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Input, Select, Tag, Card, Modal, Form, message, Tabs, Tooltip, Space, Divider, Alert, Checkbox, Badge } from 'antd';
import { PlusOutlined, SearchOutlined, FilterOutlined, EyeOutlined, TruckOutlined, ClockCircleOutlined, CheckCircleOutlined, ReloadOutlined, SettingOutlined, ApiOutlined, PrinterOutlined, SendOutlined, ShoppingCartOutlined, GlobalOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { MainLayout } from '../../components/layout/MainLayout';
import { API_BASE_URL } from '../../lib/constants';
import { formatDate } from '../../lib/utils';

const { Search } = Input;
const { Option } = Select;

export default function Shipments() {
    const navigate = useNavigate();
    const { token } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [shipments, setShipments] = useState([]);
    const [readyOrders, setReadyOrders] = useState([]);
    const [batchModalOpen, setBatchModalOpen] = useState(false);
    const [selectedOrderIds, setSelectedOrderIds] = useState([]);
    const [form] = Form.useForm();
    const [batchForm] = Form.useForm();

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
            fetchData('/shipments', setShipments),
            fetchData('/shipments/ready-orders', setReadyOrders)
        ]).finally(() => setLoading(false));
    }, [fetchData]);

    const handleCreateBatch = async (values) => {
        try {
            const res = await fetch(`${API_BASE_URL}/shipments/batch`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ ...values, orderIds: selectedOrderIds })
            });
            if (res.ok) {
                message.success('Dispatch Manifest Generated');
                setBatchModalOpen(false);
                fetchData('/shipments', setShipments);
            }
        } catch (err) {
            message.error('Manifest failure');
        }
    };

    const columns = [
        { title: 'Waybill #', dataIndex: 'shipmentNumber', key: 'sn', render: (v, r) => <Link to={`/shipments/${r.id}`} className="font-bold text-teal-600 underline">{v}</Link> },
        { title: 'Carrier Service', dataIndex: 'carrier', key: 'carrier', render: (v) => <Tag color="orange" className="font-bold uppercase text-[10px]">{v || 'LOCAL'}</Tag> },
        { title: 'Tracking Code', dataIndex: 'tracking', key: 'track', render: (v) => <span className="font-mono text-xs text-slate-500">{v || 'PENDING'}</span> },
        { title: 'Logistics State', dataIndex: 'status', key: 'status', render: (s) => <Tag color={s === 'delivered' ? 'green' : 'blue'} className="uppercase font-black border-none">{s.replace('_', ' ')}</Tag> },
        { title: 'Transit Dest', dataIndex: 'destination', key: 'dest', ellipsis: true },
        { title: 'Dispatch Date', dataIndex: 'shipDate', key: 'date', render: (v) => formatDate(v) },
        {
            title: 'Action',
            key: 'act',
            render: (_, r) => (
                <Space>
                    <Button type="text" icon={<EyeOutlined />} />
                    <Button type="text" icon={<PrinterOutlined className="text-teal-500" />} />
                </Space>
            )
        }
    ];

    return (
        <MainLayout>
            <div className="space-y-6 animate-in fade-in duration-500 pb-12">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Transit Control</h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-widest leading-loose">Real-time global logistics oversight and carrier manifest management</p>
                    </div>
                    <Space size="middle">
                        <Button icon={<SettingOutlined />} className="h-12 rounded-xl">Carrier APIs</Button>
                        <Button type="primary" icon={<PlusOutlined />} size="large" className="h-14 px-8 rounded-2xl bg-teal-600 border-teal-600 shadow-2xl shadow-teal-100 font-bold" onClick={() => setBatchModalOpen(true)}>
                            Execute Batch Dispatch
                        </Button>
                    </Space>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-slate-400 uppercase mb-1">In Transit</div><div className="text-3xl font-black">{shipments.filter(x => x.status === 'in_transit').length}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-green-500 uppercase mb-1">Delivered (24h)</div><div className="text-3xl font-black">{shipments.filter(x => x.status === 'delivered').length}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-orange-500 uppercase mb-1">Awaiting Pickup</div><div className="text-3xl font-black">{shipments.filter(x => x.status === 'pending').length}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-indigo-500 uppercase mb-1">Global Coverage</div><div className="text-3xl font-black">98.4%</div></Card>
                </div>

                <Card className="rounded-[2.5rem] shadow-sm border-gray-100 overflow-hidden">
                    <div className="p-8">
                        <div className="mb-8 flex items-center justify-between">
                            <Search placeholder="Identity Search (Waybill, Tracking, Postcode)..." className="max-w-md h-12 shadow-sm rounded-xl" prefix={<SearchOutlined />} />
                            <Button icon={<ReloadOutlined />} onClick={() => fetchData('/shipments', setShipments)} />
                        </div>
                        <Table columns={columns} dataSource={shipments} rowKey="id" loading={loading} />
                    </div>
                </Card>

                <Modal title="Generate Batch Dispatch Manifest" open={batchModalOpen} onCancel={() => setBatchModalOpen(false)} onOk={() => batchForm.submit()} width={1000} className="dispatch-modal">
                    <Form form={batchForm} layout="vertical" onFinish={handleCreateBatch} className="pt-6">
                        <div className="grid grid-cols-3 gap-6 mb-8">
                            <Form.Item label="Primary Carrier" name="carrier" rules={[{ required: true }]}><Select className="h-11 rounded-xl"><Option value="royal_mail">Royal Mail</Option><Option value="dpd">DPD UK</Option><Option value="dhl">DHL Express</Option></Select></Form.Item>
                            <Form.Item label="Service Class" name="serviceType" initialValue="standard"><Select className="h-11 rounded-xl"><Option value="standard">Standard (48h)</Option><Option value="express">Next Day (24h)</Option><Option value="tracked">Tracked & Signed</Option></Select></Form.Item>
                            <Form.Item label="Operational Notes" name="notes"><Input placeholder="Gate 4 pickup" className="h-11 rounded-xl" /></Form.Item>
                        </div>
                        <div className="mb-4 flex items-center justify-between">
                            <h4 className="font-black text-slate-800 uppercase text-xs tracking-widest">Ready for Dispatch ({readyOrders.length})</h4>
                            <span className="text-[10px] font-bold text-gray-400 capitalize underline cursor-pointer" onClick={() => setSelectedOrderIds(readyOrders.map(o => o.id))}>Select All Items</span>
                        </div>
                        <Table className="ready-table" pagination={false} scroll={{ y: 300 }} rowSelection={{ selectedRowKeys: selectedOrderIds, onChange: setSelectedOrderIds }} dataSource={readyOrders} rowKey="id" columns={[
                            { title: 'Order', dataIndex: 'orderNumber', render: (v) => <b className="text-indigo-600">{v}</b> },
                            { title: 'Customer', dataIndex: ['customer', 'name'] },
                            { title: 'Destination Postcode', dataIndex: 'postcode' },
                            { title: 'Package Weight', dataIndex: 'weight', render: (v) => `${v || 0} kg` }
                        ]} />
                    </Form>
                </Modal>
            </div>
        </MainLayout>
    );
}
