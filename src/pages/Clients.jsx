import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Tag, Card, Input, Select, Space, Avatar, Modal, Form, Typography, Row, Col, Badge } from 'antd';
import { PlusOutlined, SearchOutlined, UsergroupAddOutlined, MailOutlined, PhoneOutlined, CrownOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import { MainLayout } from '../components/layout/MainLayout';
import { useAuthStore } from '../store/authStore';
import { API_BASE_URL } from '../lib/constants';

const { Search } = Input;
const { Option } = Select;
const { Title } = Typography;

export default function Clients() {
    const { token } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [clients, setClients] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedClient, setSelectedClient] = useState(null);
    const [form] = Form.useForm();

    const fetchClients = useCallback(async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_BASE_URL}/clients`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setClients(Array.isArray(data) ? data : (data.clients || []));
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (token) fetchClients();
    }, [token, fetchClients]);

    const handleSubmit = async (values) => {
        try {
            const url = selectedClient ? `${API_BASE_URL}/clients/${selectedClient.id}` : `${API_BASE_URL}/clients`;
            const method = selectedClient ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(values)
            });
            if (res.ok) {
                message.success(selectedClient ? 'Client portfolio calibrated' : 'New 3PL partnership established');
                setModalOpen(false);
                fetchClients();
            }
        } catch (err) {
            message.error('Client registry failure');
        }
    };

    const columns = [
        {
            title: 'Partner Identity',
            key: 'partner',
            render: (_, r) => (
                <div className="flex items-center gap-4">
                    <Avatar className="bg-gradient-to-br from-indigo-500 to-purple-500 shadow-lg" icon={<UsergroupAddOutlined />} />
                    <div>
                        <div className="font-black text-slate-900 uppercase tracking-tighter">{r.name}</div>
                        <div className="text-[10px] font-mono text-gray-400">{r.code || r.id?.slice(0, 8)}</div>
                    </div>
                </div>
            )
        },
        { title: 'Class', dataIndex: 'type', key: 'type', render: (t) => <Tag color={t === 'B2B' ? 'blue' : 'green'} className="font-black border-none text-[10px] uppercase">{t || 'B2B'}</Tag> },
        {
            title: 'Liaison Node',
            key: 'contact',
            render: (_, r) => (
                <div className="text-[10px]">
                    <div className="font-bold text-slate-700">{r.contactName || r.contactPerson || '-'}</div>
                    <div className="text-gray-400 mt-0.5">{r.email}</div>
                </div>
            )
        },
        { title: 'Fiscal Tier', dataIndex: 'tier', key: 'tier', render: (t) => t ? <Tag color="gold" icon={<CrownOutlined />} className="font-bold border-none uppercase text-[10px]">{t}</Tag> : '-' },
        { title: 'Credit Threshold', dataIndex: 'creditLimit', key: 'credit', render: (v) => <span className="font-black text-slate-700">£{v?.toLocaleString() || '0'}</span> },
        { title: 'System State', dataIndex: 'status', key: 'status', render: (v) => <Tag color={(v || 'ACTIVE').toUpperCase() === 'ACTIVE' ? 'green' : 'red'} bordered={false} className="font-heavy uppercase">{v || 'ACTIVE'}</Tag> },
        {
            title: 'Action Protocol',
            key: 'act',
            render: (_, r) => (
                <Space>
                    <Button type="text" icon={<EditOutlined className="text-blue-500" />} onClick={() => { setSelectedClient(r); form.setFieldsValue(r); setModalOpen(true); }} />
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
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Client Ecosystem</h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-widest leading-loose">Management of third-party logistics partners, B2B enterprise clients, and fiscal account configurations</p>
                    </div>
                    <Button type="primary" icon={<PlusOutlined />} size="large" className="h-14 px-8 rounded-2xl bg-slate-900 border-slate-900 shadow-2xl shadow-indigo-100 font-bold" onClick={() => { setSelectedClient(null); form.resetFields(); setModalOpen(true); }}>
                        Establish Partnership
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-slate-400 uppercase mb-1">Total Partnerships</div><div className="text-3xl font-black">{clients.length}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-indigo-500 uppercase mb-1">Enterprise (B2B)</div><div className="text-3xl font-black">{clients.filter(c => c.type === 'B2B').length}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-emerald-500 uppercase mb-1">Direct (B2C)</div><div className="text-3xl font-black">{clients.filter(c => c.type === 'B2C').length}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-amber-500 uppercase mb-1">Premium Accounts</div><div className="text-3xl font-black">{clients.filter(c => c.tier === 'Premium').length}</div></Card>
                </div>

                <Card className="rounded-[2.5rem] shadow-sm border-gray-100 overflow-hidden">
                    <div className="p-8">
                        <div className="mb-8 flex items-center justify-between">
                            <Search placeholder="Identity Search (Name, Code, Liaison)..." className="max-w-md h-12 shadow-sm rounded-xl" prefix={<SearchOutlined />} />
                            <Button icon={<ReloadOutlined />} onClick={fetchClients} />
                        </div>
                        <Table columns={columns} dataSource={clients} rowKey="id" loading={loading} />
                    </div>
                </Card>

                <Modal title={selectedClient ? "Sync Portfolio Parameters" : "Synchronize New Partner Protocol"} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} width={700} className="client-modal">
                    <Form form={form} layout="vertical" onFinish={handleSubmit} className="pt-6">
                        <Row gutter={16}>
                            <Col span={12}><Form.Item label="Partner Namespace" name="name" rules={[{ required: true }]}><Input placeholder="Global Logistics Corp" className="h-11 rounded-xl" /></Form.Item></Col>
                            <Col span={12}><Form.Item label="Account Registry Code" name="code" rules={[{ required: true }]}><Input placeholder="GLC-2024" className="h-11 rounded-xl" /></Form.Item></Col>
                        </Row>
                        <div className="grid grid-cols-3 gap-4">
                            <Form.Item label="Operational Model" name="type" initialValue="B2B"><Select className="h-11 rounded-xl"><Option value="B2B">Enterprise (B2B)</Option><Option value="B2C">Individual (B2C)</Option></Select></Form.Item>
                            <Form.Item label="Fiscal Tier" name="tier"><Select className="h-11 rounded-xl"><Option value="Premium">Premium Account</Option><Option value="Gold">Gold Partner</Option><Option value="Silver">Standard</Option></Select></Form.Item>
                            <Form.Item label="System State" name="status" initialValue="ACTIVE"><Select className="h-11 rounded-xl"><Option value="ACTIVE">Market Ready</Option><Option value="SUSPENDED">Suspended</Option></Select></Form.Item>
                        </div>
                        <Divider><div className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Contact Topology</div></Divider>
                        <Row gutter={16}>
                            <Col span={8}><Form.Item label="Primary Liaison" name="contactName"><Input className="h-11 rounded-xl" /></Form.Item></Col>
                            <Col span={8}><Form.Item label="Digital Node (Email)" name="email"><Input className="h-11 rounded-xl" /></Form.Item></Col>
                            <Col span={8}><Form.Item label="Voice Node (Phone)" name="phone"><Input className="h-11 rounded-xl" /></Form.Item></Col>
                        </Row>
                        <Form.Item label="Corporate Headquarters" name="address"><Input.TextArea rows={2} className="rounded-xl" /></Form.Item>
                    </Form>
                </Modal>
            </div>
        </MainLayout>
    );
}
