import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Input, Select, Tag, Card, Modal, Form, Row, Col, Typography, Space, Badge, Avatar, Divider, Tooltip, message } from 'antd';
import { PlusOutlined, SearchOutlined, UserOutlined, TeamOutlined, SafetyOutlined, LockOutlined, EditOutlined, DeleteOutlined, ReloadOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { MainLayout } from '../components/layout/MainLayout';
import { useAuthStore } from '../store/authStore';
import { API_BASE_URL } from '../lib/constants';
import { mockUsers, mockRoles, mockWarehouses } from '../lib/mockData';

const { Search } = Input;
const { Option } = Select;

export default function Users() {
    const { token } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [form] = Form.useForm();

    const fetchUsers = useCallback(async () => {
        /* API call commented - using mock data
        try {
            setLoading(true);
            const res = await fetch(`${API_BASE_URL}/users`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setUsers(Array.isArray(data) ? data : (data.users || []));
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
        */
        // Instant loading
        setUsers(mockUsers);
        setLoading(false);
    }, [token]);

    const fetchDependencies = useCallback(async () => {
        /* API call commented - using mock data
        try {
            const [rRes, wRes] = await Promise.all([
                fetch(`${API_BASE_URL}/roles`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_BASE_URL}/warehouses`, { headers: { 'Authorization': `Bearer ${token}` } })
            ]);
            if (rRes.ok) {
                const data = await rRes.json();
                setRoles(Array.isArray(data) ? data : (data.roles || []));
            }
            if (wRes.ok) {
                const data = await wRes.json();
                setWarehouses(Array.isArray(data) ? data : (data.warehouses || []));
            }
        } catch (err) {
            console.error(err);
        }
        */
        setRoles(mockRoles);
        setWarehouses(mockWarehouses);
    }, [token]);

    useEffect(() => {
        if (token) {
            fetchUsers();
            fetchDependencies();
        }
    }, [token, fetchUsers, fetchDependencies]);

    const handleSubmit = async (values) => {
        try {
            const url = selectedUser ? `${API_BASE_URL}/users/${selectedUser.id}` : `${API_BASE_URL}/users/register`;
            const method = selectedUser ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(values)
            });

            if (res.ok) {
                message.success(selectedUser ? 'Operator credentials updated' : 'New operator initialized');
                setModalOpen(false);
                fetchUsers();
            } else {
                const err = await res.json();
                message.error(err.message || 'Identity synchronization failed');
            }
        } catch (err) {
            message.error('Security protocol failure');
        }
    };

    const columns = [
        {
            title: 'Operator Identity',
            key: 'user',
            render: (_, r) => (
                <div className="flex items-center gap-3">
                    <Avatar src={r.avatar} icon={<UserOutlined />} className="bg-slate-100 text-slate-400 border-none shadow-sm" />
                    <div>
                        <div className="font-black text-slate-800 uppercase italic tracking-tighter">{r.name}</div>
                        <div className="text-[10px] text-gray-400 font-mono italic">{r.email}</div>
                    </div>
                </div>
            )
        },
        {
            title: 'Clearance Level',
            dataIndex: 'role',
            key: 'role',
            render: (role) => <Tag color={role.includes('ADMIN') ? 'red' : 'blue'} className="font-black border-none text-[10px] uppercase italic tracking-widest">{role}</Tag>
        },
        {
            title: 'Assigned Node',
            dataIndex: ['warehouse', 'name'],
            key: 'wh',
            render: (v) => <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{v || 'Global Access'}</span>
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (v) => <Tag color={v === 'ACTIVE' ? 'green' : 'orange'} className="font-black uppercase text-[9px]">{v || 'ACTIVE'}</Tag>
        },
        {
            title: 'Action Protocol',
            key: 'act',
            render: (_, r) => (
                <Space>
                    <Button type="text" icon={<EditOutlined className="text-blue-500" />} onClick={() => { setSelectedUser(r); form.setFieldsValue(r); setModalOpen(true); }} />
                    <Button type="text" icon={<SafetyOutlined className="text-amber-500" />} />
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
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Neural Network Operators</h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-widest leading-loose">Credential management, role-based access control, and operator activity auditing</p>
                    </div>
                    <div className="flex gap-4">
                        <Button icon={<SafetyCertificateOutlined />} size="large" className="h-14 px-6 rounded-2xl font-bold uppercase text-[11px] border-slate-200">IAM Protocols</Button>
                        <Button type="primary" icon={<PlusOutlined />} size="large" className="h-14 px-8 rounded-2xl bg-indigo-600 border-indigo-600 shadow-2xl shadow-indigo-100 font-bold" onClick={() => { setSelectedUser(null); form.resetFields(); setModalOpen(true); }}>
                            Recruit Operator
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-slate-400 uppercase mb-1">Total Operators</div><div className="text-3xl font-black">{users.length}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-green-500 uppercase mb-1">Online Now</div><div className="text-3xl font-black">12</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-blue-500 uppercase mb-1">Privileged Access</div><div className="text-3xl font-black">{users.filter(u => u.role?.includes('ADMIN')).length}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm text-red-500"><div className="text-[10px] font-black uppercase mb-1">Security Flags</div><div className="text-3xl font-black">0</div></Card>
                </div>

                <Card className="rounded-[2.5rem] shadow-sm border-gray-100 overflow-hidden">
                    <div className="p-8">
                        <div className="mb-8 flex items-center justify-between">
                            <Search placeholder="Bio-Search (Name, Email, Registry)..." className="max-w-md h-12 shadow-sm rounded-xl" prefix={<SearchOutlined />} />
                            <Button icon={<ReloadOutlined />} onClick={fetchUsers} />
                        </div>
                        <Table columns={columns} dataSource={users} rowKey="id" loading={loading} />
                    </div>
                </Card>

                <Modal title={selectedUser ? "Uplink Parameter Sync" : "New Operator Initialization Sequence"} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} width={700} className="user-modal">
                    <Form form={form} layout="vertical" onFinish={handleSubmit} className="pt-6">
                        <Row gutter={16}>
                            <Col span={12}><Form.Item label="Identity (Full Name)" name="name" rules={[{ required: true }]}><Input placeholder="John Vector Doe" className="h-11 rounded-xl" /></Form.Item></Col>
                            <Col span={12}><Form.Item label="Primary Node (Email)" name="email" rules={[{ required: true, type: 'email' }]}><Input placeholder="john@nebula-wms.com" className="h-11 rounded-xl" /></Form.Item></Col>
                        </Row>
                        <div className="grid grid-cols-2 gap-4">
                            <Form.Item label="Clearance Level" name="role" rules={[{ required: true }]}>
                                <Select className="h-11 rounded-xl">
                                    {roles.map(r => <Option key={r.id} value={r.roleKey || r.name}>{r.name}</Option>)}
                                </Select>
                            </Form.Item>
                            <Form.Item label="Home Node Assignment" name="warehouseId">
                                <Select className="h-11 rounded-xl" allowClear placeholder="Global Roaming">
                                    {warehouses.map(w => <Option key={w.id} value={w.id}>{w.name}</Option>)}
                                </Select>
                            </Form.Item>
                        </div>
                        {!selectedUser && (
                            <Form.Item label="Initial Authentication (Password)" name="password" rules={[{ required: true, min: 6 }]}><Input.Password className="h-11 rounded-xl" /></Form.Item>
                        )}
                        <Form.Item label="Locus State" name="status" initialValue="ACTIVE"><Select className="h-11 rounded-xl"><Option value="ACTIVE">System Active</Option><Option value="SUSPENDED">Access Revoked</Option></Select></Form.Item>
                    </Form>
                </Modal>
            </div>
        </MainLayout>
    );
}
