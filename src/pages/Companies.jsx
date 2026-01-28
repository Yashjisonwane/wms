import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Tag, Card, Modal, Form, message, Spin, Space, Popconfirm, Row, Col } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, EyeOutlined, ShopOutlined, TeamOutlined, HomeOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { MainLayout } from '../components/layout/MainLayout';
import { API_BASE_URL } from '../lib/constants';
import { mockCompanies } from '../lib/mockData';

const { Search } = Input;

export default function Companies() {
    const [companies, setCompanies] = useState([
        { id: '1', name: 'Global Logistics Ltd', code: 'GL-001', address: 'London, UK', email: 'contact@global.com', _count: { warehouses: 2, products: 450, users: 4 } },
        { id: '2', name: 'Acme Distribution', code: 'AC-002', address: 'Dublin, Ireland', email: 'ops@acme.com', _count: { warehouses: 1, products: 210, users: 3 } },
        { id: '3', name: 'FastTrack WMS', code: 'FT-003', address: 'Berlin, Germany', email: 'hello@fasttrack.de', _count: { warehouses: 3, products: 890, users: 8 } },
    ]);
    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingCompany, setEditingCompany] = useState(null);
    const [searchText, setSearchText] = useState('');
    const [form] = Form.useForm();
    const { token } = useAuthStore();

    // FRONTEND-ONLY MODE: Using mock data
    const fetchCompanies = async () => {
        /* API call commented out - uncomment when backend is ready
        if (!token) return;
        try {
            setLoading(true);
            const response = await fetch(`${API_BASE_URL}/companies`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setCompanies(Array.isArray(data) ? data : (data.companies || []));
            }
        } catch (error) {
            console.error('Error fetching companies:', error);
        } finally {
            setLoading(false);
        }
        */


        // Instant loading - no delay
        setCompanies(mockCompanies);
        setLoading(false);
    };

    useEffect(() => {
        fetchCompanies();
    }, [token]);

    const handleSubmit = async (values) => {
        try {
            const url = editingCompany
                ? `${API_BASE_URL}/companies/${editingCompany.id}`
                : `${API_BASE_URL}/companies`;
            const method = editingCompany ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(values)
            });

            if (!response.ok) throw new Error('Failed to save company');

            message.success(editingCompany ? 'Company updated!' : 'Company created!');
            setModalOpen(false);
            fetchCompanies();
        } catch (error) {
            message.error(error.message);
        }
    };

    const columns = [
        {
            title: 'Company Name',
            dataIndex: 'name',
            key: 'name',
            render: (text, record) => (
                <Link to={`/companies/${record.id}`} className="font-bold text-blue-600 hover:text-blue-800">
                    {text}
                </Link>
            )
        },
        { title: 'Code', dataIndex: 'code', key: 'code', render: (val) => <Tag className="font-mono">{val}</Tag> },
        {
            title: 'Warehouses',
            align: 'center',
            render: (_, record) => <Tag color="blue" className="rounded-full px-3">{record._count?.warehouses || 0}</Tag>
        },
        {
            title: 'Products',
            align: 'center',
            render: (_, record) => <Tag color="green" className="rounded-full px-3">{record._count?.products || 0}</Tag>
        },
        {
            title: 'Users',
            align: 'center',
            render: (_, record) => <Tag color="purple" className="rounded-full px-3">{record._count?.users || 0}</Tag>
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <Space>
                    <Button type="text" icon={<EditOutlined className="text-blue-500" />} onClick={() => {
                        setEditingCompany(record);
                        form.setFieldsValue(record);
                        setModalOpen(true);
                    }} />
                    <Popconfirm title="Delete company?" onConfirm={() => { }}>
                        <Button type="text" danger icon={<DeleteOutlined />} />
                    </Popconfirm>
                </Space>
            )
        }
    ];

    return (
        <MainLayout>
            <div className="space-y-6 animate-in fade-in duration-500">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Institutional Entities</h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-widest leading-loose">Comprehensive management of multi-tenant corporate identity and facility hierarchies</p>
                    </div>
                    <Button type="primary" icon={<PlusOutlined />} size="large" onClick={() => {
                        setEditingCompany(null);
                        form.resetFields();
                        setModalOpen(true);
                    }} className="rounded-xl shadow-md h-12 px-6 bg-blue-600">
                        Add Company
                    </Button>
                </div>

                <Row gutter={[16, 16]}>
                    <Col xs={24} sm={8}>
                        <Card className="hover:shadow-md transition-all rounded-xl border-gray-100">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 text-xl">
                                    <ShopOutlined />
                                </div>
                                <div>
                                    <div className="text-gray-400 text-xs font-bold uppercase">Total Companies</div>
                                    <div className="text-2xl font-bold text-gray-800">{companies.length}</div>
                                </div>
                            </div>
                        </Card>
                    </Col>
                    <Col xs={24} sm={8}>
                        <Card className="hover:shadow-md transition-all rounded-xl border-gray-100">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 text-xl">
                                    <TeamOutlined />
                                </div>
                                <div>
                                    <div className="text-gray-400 text-xs font-bold uppercase">Multi-Tenant Users</div>
                                    <div className="text-2xl font-bold text-gray-800">
                                        {companies.reduce((sum, c) => sum + (c._count?.users || 0), 0)}
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </Col>
                    <Col xs={24} sm={8}>
                        <Card className="hover:shadow-md transition-all rounded-xl border-gray-100">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600 text-xl">
                                    <HomeOutlined />
                                </div>
                                <div>
                                    <div className="text-gray-400 text-xs font-bold uppercase">Active Warehouses</div>
                                    <div className="text-2xl font-bold text-gray-800">
                                        {companies.reduce((sum, c) => sum + (c._count?.warehouses || 0), 0)}
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </Col>
                </Row>

                <Card className="shadow-sm rounded-xl border-gray-100">
                    <div className="mb-4 flex justify-between items-center">
                        <Search
                            placeholder="Search by name or code..."
                            allowClear
                            className="max-w-md rounded-lg"
                            prefix={<SearchOutlined />}
                            onChange={e => setSearchText(e.target.value)}
                        />
                    </div>
                    <Table
                        columns={columns}
                        dataSource={companies.filter(c => c.name.toLowerCase().includes(searchText.toLowerCase()) || c.code.toLowerCase().includes(searchText.toLowerCase()))}
                        rowKey="id"
                        loading={loading}
                        pagination={{ pageSize: 10, className: "rounded-lg" }}
                    />
                </Card>

                <Modal
                    title={editingCompany ? 'Edit Company' : 'Add New Company'}
                    open={modalOpen}
                    onCancel={() => setModalOpen(false)}
                    onOk={() => form.submit()}
                    width={600}
                    className="rounded-xl"
                >
                    <Form form={form} layout="vertical" onFinish={handleSubmit}>
                        <Form.Item label="Company Name" name="name" rules={[{ required: true }]}>
                            <Input placeholder="Enter company name" className="rounded-lg" />
                        </Form.Item>
                        <Form.Item label="Company Code" name="code" rules={[{ required: true }]}>
                            <Input placeholder="Unique code e.g. Acme-01" className="rounded-lg" />
                        </Form.Item>
                        <Form.Item label="Address" name="address">
                            <Input.TextArea rows={2} className="rounded-lg" />
                        </Form.Item>
                        <Form.Item label="Email" name="email">
                            <Input type="email" className="rounded-lg" />
                        </Form.Item>
                    </Form>
                </Modal>
            </div>
        </MainLayout>
    );
}
