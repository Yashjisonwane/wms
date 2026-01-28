import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Input, Select, Tag, Space, Card, Form, Drawer, Modal, InputNumber, message } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, EyeOutlined, HomeOutlined, EnvironmentOutlined, PhoneOutlined, InboxOutlined, ReloadOutlined, DatabaseOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { MainLayout } from '../components/layout/MainLayout';
import { API_BASE_URL } from '../lib/constants';
import { mockWarehouses } from '../lib/mockData';

const { Search } = Input;
const { Option } = Select;

export default function Warehouses() {
    const navigate = useNavigate();
    const { token } = useAuthStore();
    const [loading, setLoading] = useState(true);
    const [warehouses, setWarehouses] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedWarehouse, setSelectedWarehouse] = useState(null);
    const [saving, setSaving] = useState(false);
    const [form] = Form.useForm();

    const fetchWarehouses = useCallback(async () => {
        /* API call commented - using mock data
        if (!token) return;
        try {
            setLoading(true);
            const res = await fetch(`${API_BASE_URL}/warehouses`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setWarehouses(Array.isArray(data) ? data : (data.warehouses || []));
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
        */
        // Instant loading - no delay
        setWarehouses(mockWarehouses);
        setLoading(false);
    }, [token]);

    useEffect(() => {
        fetchWarehouses();
    }, [fetchWarehouses]);

    const handleSubmit = async (values) => {
        try {
            setSaving(true);
            const url = editMode ? `${API_BASE_URL}/warehouses/${selectedWarehouse.id}` : `${API_BASE_URL}/warehouses`;
            const res = await fetch(url, {
                method: editMode ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(values)
            });
            if (res.ok) {
                message.success(editMode ? 'Warehouse calibrated' : 'Facility Commissioned');
                setModalOpen(false);
                fetchWarehouses();
            }
        } catch (err) {
            message.error('System error');
        } finally {
            setSaving(false);
        }
    };

    const columns = [
        { title: 'Facility Code', dataIndex: 'code', key: 'code', render: (v) => <span className="font-mono bg-slate-800 text-white px-3 py-1 rounded-md text-[10px] uppercase font-bold tracking-tighter shadow-sm">{v}</span> },
        { title: 'Warehouse Name', dataIndex: 'name', key: 'name', render: (v) => <span className="font-heavy text-slate-800 tracking-tight">{v}</span> },
        { title: 'Facility Type', dataIndex: 'type', key: 'type', render: (t) => <Tag color="blue" className="font-bold border-none uppercase text-[10px]">{t}</Tag> },
        { title: 'Load Status', dataIndex: 'status', key: 'status', render: (s) => <Tag color={s === 'ACTIVE' ? 'green' : 'red'} className="font-bold border-none">{s}</Tag> },
        { title: 'Capacity Units', dataIndex: 'capacity', key: 'cap', render: (v) => (v || '0').toLocaleString() },
        {
            title: 'Actions', key: 'act', render: (_, r) => (
                <Space>
                    <Button type="text" icon={<EditOutlined className="text-blue-600" />} onClick={() => { setSelectedWarehouse(r); form.setFieldsValue(r); setEditMode(true); setModalOpen(true); }} />
                    <Button type="text" danger icon={<DeleteOutlined />} />
                </Space>
            )
        }
    ];

    return (
        <MainLayout>
            <div className="space-y-6 animate-in fade-in duration-500 pb-12">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Network Infrastructure</h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-widest">Global logistics node distribution and capacity overview</p>
                    </div>
                    <Button type="primary" icon={<PlusOutlined />} size="large" className="h-14 px-8 rounded-2xl bg-indigo-600 border-indigo-600 shadow-2xl shadow-indigo-100 flex items-center gap-3" onClick={() => { setEditMode(false); form.resetFields(); setModalOpen(true); }}>
                        Provision Node
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <Card className="rounded-3xl border-none shadow-sm"><div className="flex items-center gap-5">
                        <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600"><DatabaseOutlined style={{ fontSize: 28 }} /></div>
                        <div><div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Global Nodes</div><div className="text-4xl font-black">{warehouses.length}</div></div>
                    </div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="flex items-center gap-5">
                        <div className="w-16 h-16 rounded-2xl bg-green-50 flex items-center justify-center text-green-600"><CheckCircleOutlined style={{ fontSize: 28 }} /></div>
                        <div><div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Operational</div><div className="text-4xl font-black">{warehouses.filter(x => x.status === 'ACTIVE').length}</div></div>
                    </div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="flex items-center gap-5">
                        <div className="w-16 h-16 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600"><EnvironmentOutlined style={{ fontSize: 28 }} /></div>
                        <div><div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Sku Vol</div><div className="text-4xl font-black">{warehouses.reduce((s, w) => s + (w.capacity || 0), 0).toLocaleString()}</div></div>
                    </div></Card>
                </div>

                <Card className="rounded-[2.5rem] shadow-sm border-gray-100 overflow-hidden">
                    <div className="p-8">
                        <div className="mb-8 flex items-center gap-4">
                            <Search placeholder="Identity Search (Node Name / Code)..." className="max-w-md h-12 shadow-sm" prefix={<SearchOutlined />} />
                            <Button icon={<ReloadOutlined />} onClick={fetchWarehouses} />
                        </div>
                        <Table columns={columns} dataSource={warehouses} rowKey="id" loading={loading} />
                    </div>
                </Card>

                <Modal title={editMode ? 'Facility Calibration' : 'Establish Logistic Presence'} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} confirmLoading={saving} width={600} className="node-modal">
                    <Form form={form} layout="vertical" onFinish={handleSubmit} className="pt-6">
                        <div className="grid grid-cols-2 gap-6">
                            <Form.Item label="Unique Node Identifier" name="code" rules={[{ required: true }]}><Input placeholder="WH-NORTH-01" className="h-11 rounded-xl shadow-inner" disabled={editMode} /></Form.Item>
                            <Form.Item label="Public Designation" name="name" rules={[{ required: true }]}><Input placeholder="Manchester Distribution Hub" className="h-11 rounded-xl shadow-inner" /></Form.Item>
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            <Form.Item label="Infrastructure Type" name="type" rules={[{ required: true }]}><Select className="h-11 rounded-xl"><Option value="MAIN">Primary Fulfillment</Option><Option value="PREP">3PL / Prep Center</Option><Option value="RETURNS">Reverse Logistics</Option></Select></Form.Item>
                            <Form.Item label="Operational Status" name="status" rules={[{ required: true }]}><Select className="h-11 rounded-xl"><Option value="ACTIVE">Commissioned</Option><Option value="INACTIVE">Decommissioned</Option></Select></Form.Item>
                        </div>
                        <Form.Item label="Geographic Location" name="address"><Input.TextArea placeholder="GPS / Physical Address" rows={3} className="rounded-2xl" /></Form.Item>
                        <Form.Item label="Max SKU Density" name="capacity"><InputNumber className="w-full h-11 rounded-xl flex items-center" placeholder="100,000" /></Form.Item>
                    </Form>
                </Modal>
            </div>
        </MainLayout>
    );
}
