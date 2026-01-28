import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Input, Select, Tag, Space, Card, Form, Drawer, Modal, App, message } from 'antd';
import {
    PlusOutlined,
    SearchOutlined,
    EditOutlined,
    DeleteOutlined,
    EyeOutlined,
    ContactsOutlined,
    MailOutlined,
    PhoneOutlined,
    ReloadOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { MainLayout } from '../components/layout/MainLayout';
import { API_BASE_URL } from '../lib/constants';

const { Search } = Input;

export default function Suppliers() {
    const navigate = useNavigate();
    const { token, user } = useAuthStore();
    const [loading, setLoading] = useState(true);
    const [suppliers, setSuppliers] = useState([]);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const [searchText, setSearchText] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form] = Form.useForm();

    const fetchSuppliers = useCallback(async () => {
        if (!token) return;
        try {
            setLoading(true);
            const response = await fetch(`${API_BASE_URL}/suppliers`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setSuppliers(Array.isArray(data) ? data : (data.suppliers || []));
            }
        } catch (err) {
            console.error('Failed to fetch suppliers:', err);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchSuppliers();
    }, [fetchSuppliers]);

    const filteredSuppliers = suppliers.filter((s) => {
        const matchesSearch = !searchText ||
            s.name?.toLowerCase().includes(searchText.toLowerCase()) ||
            s.email?.toLowerCase().includes(searchText.toLowerCase()) ||
            s.code?.toLowerCase().includes(searchText.toLowerCase());
        return matchesSearch;
    });

    const handleSubmit = async (values) => {
        try {
            setSaving(true);
            const method = editMode ? 'PUT' : 'POST';
            const url = editMode ? `${API_BASE_URL}/suppliers/${selectedSupplier.id}` : `${API_BASE_URL}/suppliers`;

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(values)
            });

            if (!response.ok) throw new Error('Failed to save');

            message.success(editMode ? 'Supplier updated!' : 'Supplier created!');
            setModalOpen(false);
            fetchSuppliers();
        } catch (error) {
            message.error(error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (record) => {
        setSelectedSupplier(record);
        form.setFieldsValue(record);
        setEditMode(true);
        setModalOpen(true);
    };

    const columns = [
        {
            title: 'Code',
            dataIndex: 'code',
            key: 'code',
            width: 120,
            render: (text) => <Tag className="font-mono bg-blue-50 text-blue-700 border-blue-100">{text}</Tag>,
        },
        {
            title: 'Supplier Name',
            dataIndex: 'name',
            key: 'name',
            render: (text, record) => (
                <div className="flex items-center gap-2 cursor-pointer font-bold text-slate-800 hover:text-blue-600">
                    <ContactsOutlined className="text-blue-500" /> {text}
                </div>
            ),
        },
        {
            title: 'Email',
            dataIndex: 'email',
            key: 'email',
            render: (email) => <span className="text-gray-500 italic"><MailOutlined className="mr-1" /> {email || '-'}</span>,
        },
        {
            title: 'Phone',
            dataIndex: 'phone',
            key: 'phone',
            render: (phone) => <span><PhoneOutlined className="mr-1" /> {phone || '-'}</span>,
        },
        {
            title: 'Actions',
            key: 'actions',
            width: 150,
            render: (_, record) => (
                <Space>
                    <Button type="text" icon={<EditOutlined className="text-blue-500" />} onClick={() => handleEdit(record)} />
                    <Button type="text" danger icon={<DeleteOutlined />} onClick={() => { }} />
                </Space>
            ),
        },
    ];

    return (
        <MainLayout>
            <div className="space-y-6 animate-in fade-in duration-500">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Suppliers Directory</h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-widest leading-loose">Manage active vendor partnerships and logistics contacts</p>
                    </div>
                    <Button type="primary" icon={<PlusOutlined />} size="large" className="h-12 rounded-xl shadow-lg shadow-blue-200" onClick={() => { setEditMode(false); form.resetFields(); setModalOpen(true); }}>
                        Register Supplier
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="rounded-2xl border-none shadow-sm bg-blue-50/50">
                        <div className="text-blue-600 font-bold text-xs uppercase tracking-widest mb-1">Total Vendors</div>
                        <div className="text-3xl font-black text-slate-800">{suppliers.length}</div>
                    </Card>
                    <Card className="rounded-2xl border-none shadow-sm bg-green-50/50">
                        <div className="text-green-600 font-bold text-xs uppercase tracking-widest mb-1">Active Deals</div>
                        <div className="text-3xl font-black text-slate-800">{suppliers.length}</div>
                    </Card>
                    <Card className="rounded-2xl border-none shadow-sm bg-purple-50/50">
                        <div className="text-purple-600 font-bold text-xs uppercase tracking-widest mb-1">Integrations</div>
                        <div className="text-3xl font-black text-slate-800">4</div>
                    </Card>
                </div>

                <Card className="rounded-2xl shadow-sm border-gray-100 overflow-hidden">
                    <div className="mb-6 flex gap-4">
                        <Search placeholder="Search suppliers..." className="max-w-md h-10" onChange={e => setSearchText(e.target.value)} prefix={<SearchOutlined />} />
                        <Button icon={<ReloadOutlined />} onClick={fetchSuppliers} className="h-10 rounded-lg">Live Sync</Button>
                    </div>
                    <Table columns={columns} dataSource={filteredSuppliers} rowKey="id" loading={loading} />
                </Card>

                <Modal
                    title={editMode ? 'Update Partner' : 'New Vendor Registration'}
                    open={modalOpen}
                    onCancel={() => setModalOpen(false)}
                    onOk={() => form.submit()}
                    confirmLoading={saving}
                    className="rounded-2xl"
                >
                    <Form form={form} layout="vertical" onFinish={handleSubmit} className="pt-4">
                        <Form.Item label="Supplier Code" name="code" rules={[{ required: true }]}>
                            <Input placeholder="e.g. SUP-GLOBAL" disabled={editMode} className="h-10 rounded-lg" />
                        </Form.Item>
                        <Form.Item label="Partner Name" name="name" rules={[{ required: true }]}>
                            <Input placeholder="Company name" className="h-10 rounded-lg" />
                        </Form.Item>
                        <Form.Item label="Contact Email" name="email">
                            <Input className="h-10 rounded-lg" />
                        </Form.Item>
                        <Form.Item label="Support Phone" name="phone">
                            <Input className="h-10 rounded-lg" />
                        </Form.Item>
                    </Form>
                </Modal>
            </div>
        </MainLayout>
    );
}
