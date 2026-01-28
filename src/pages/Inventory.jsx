import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Tag, Tabs, Card, Input, InputNumber, Spin, Alert, Space, Modal, Form, Select, DatePicker, Drawer } from 'antd';
import {
    PlusOutlined, InboxOutlined, CheckCircleOutlined, WarningOutlined, StopOutlined,
    SearchOutlined, ExportOutlined, EditOutlined, DeleteOutlined, EyeOutlined, ReloadOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useAuthStore } from '../store/authStore';
import { MainLayout } from '../components/layout/MainLayout';
import { API_BASE_URL } from '../lib/constants';
import { formatNumber } from '../lib/utils';

const { Search } = Input;

export default function Inventory() {
    const { token } = useAuthStore();
    const [inventory, setInventory] = useState([]);
    const [products, setProducts] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('all');
    const [searchText, setSearchText] = useState('');
    const [selectedInventory, setSelectedInventory] = useState(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form] = Form.useForm();

    const fetchInventory = useCallback(async () => {
        if (!token) return;
        try {
            setLoading(true);
            setError(null);
            const response = await fetch(`${API_BASE_URL}/inventory`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch inventory');
            const data = await response.json();
            setInventory(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [token]);

    const fetchDependencies = useCallback(async () => {
        if (!token) return;
        const fetchRes = async (url) => {
            const res = await fetch(`${API_BASE_URL}${url}`, { headers: { 'Authorization': `Bearer ${token}` } });
            return res.ok ? await res.json() : [];
        };
        try {
            const [prodData, whData, locData] = await Promise.all([
                fetchRes('/products'),
                fetchRes('/warehouses'),
                fetchRes('/locations')
            ]);
            setProducts(Array.isArray(prodData) ? prodData : (prodData.products || []));
            setWarehouses(Array.isArray(whData) ? whData : (whData.warehouses || []));
            setLocations(Array.isArray(locData) ? locData : (locData.locations || []));

        } catch (e) {
            console.error('Failed to load dependencies', e);
        }
    }, [token]);

    useEffect(() => {
        fetchInventory();
        fetchDependencies();
    }, [fetchInventory, fetchDependencies]);

    const filteredInventory = inventory.filter((item) => {
        const matchesSearch = !searchText ||
            item.product?.name?.toLowerCase().includes(searchText.toLowerCase()) ||
            item.product?.sku?.toLowerCase().includes(searchText.toLowerCase()) ||
            item.lotNumber?.toLowerCase().includes(searchText.toLowerCase());

        if (!matchesSearch) return false;

        if (activeTab === 'in_stock') return (item.quantity || 0) > 50;
        if (activeTab === 'low_stock') return (item.quantity || 0) > 0 && (item.quantity || 0) <= 50;
        if (activeTab === 'out_of_stock') return (item.quantity || 0) === 0;
        return true;
    });

    const handleSubmit = async (values) => {
        try {
            setSaving(true);
            const method = selectedInventory ? 'PUT' : 'POST';
            const url = selectedInventory ? `${API_BASE_URL}/inventory/${selectedInventory.id}` : `${API_BASE_URL}/inventory`;

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(values)
            });

            if (!response.ok) throw new Error('Failed to save');

            setModalOpen(false);
            fetchInventory();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const inventoryColumns = [
        { title: 'SKU', dataIndex: ['product', 'sku'], key: 'sku', width: 120 },
        { title: 'Product', dataIndex: ['product', 'name'], key: 'name', width: 250 },
        { title: 'Warehouse', dataIndex: ['warehouse', 'name'], key: 'warehouse', width: 150 },
        { title: 'Qty', dataIndex: 'quantity', key: 'quantity', align: 'right', render: (q) => <b>{formatNumber(q)}</b> },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => <Tag color={status === 'AVAILABLE' ? 'green' : 'orange'}>{status}</Tag>
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <Space>
                    <Button type="text" icon={<EyeOutlined />} onClick={() => { setSelectedInventory(record); setDrawerOpen(true); }} />
                    <Button type="text" icon={<EditOutlined />} onClick={() => {
                        setSelectedInventory(record);
                        form.setFieldsValue({ ...record, bestBeforeDate: record.bestBeforeDate ? dayjs(record.bestBeforeDate) : null });
                        setModalOpen(true);
                    }} />
                </Space>
            )
        }
    ];

    return (
        <MainLayout>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Inventory Ledger</h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-widest leading-loose">Real-time stock levels, asset distribution, and warehouse node telemetry</p>
                    </div>
                    <Space>
                        <Button icon={<ReloadOutlined />} onClick={fetchInventory}>Refresh</Button>
                        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setSelectedInventory(null); form.resetFields(); setModalOpen(true); }}>
                            Direct Adjustment
                        </Button>
                    </Space>
                </div>

                <Tabs
                    activeKey={activeTab}
                    onChange={setActiveTab}
                    items={[
                        { key: 'all', label: 'All Stock' },
                        { key: 'in_stock', label: 'Healthy Levels' },
                        { key: 'low_stock', label: 'Reorder Needed' },
                        { key: 'out_of_stock', label: 'Stockouts' },
                    ]}
                />

                <Card className="rounded-xl shadow-sm border-gray-100">
                    <Search placeholder="Search SKU or Product Name..." className="mb-4 max-w-md" onChange={e => setSearchText(e.target.value)} />
                    <Table dataSource={filteredInventory} columns={inventoryColumns} rowKey="id" loading={loading} />
                </Card>

                {/* Drawer for details */}
                <Drawer title="Inventory Details" open={drawerOpen} onClose={() => setDrawerOpen(false)} width={500}>
                    {selectedInventory && (
                        <div className="space-y-4">
                            <h2 className="text-xl font-bold">{selectedInventory.product?.name}</h2>
                            <Tag color="blue">{selectedInventory.product?.sku}</Tag>
                            <div className="grid grid-cols-2 gap-4 mt-6">
                                <div className="bg-gray-50 p-4 rounded-lg text-center">
                                    <div className="text-gray-400 text-xs uppercase font-bold">Total Qty</div>
                                    <div className="text-xl font-bold">{selectedInventory.quantity}</div>
                                </div>
                                <div className="bg-gray-50 p-4 rounded-lg text-center">
                                    <div className="text-gray-400 text-xs uppercase font-bold">Location</div>
                                    <div className="text-xl font-bold">{selectedInventory.location?.code || '-'}</div>
                                </div>
                            </div>
                        </div>
                    )}
                </Drawer>

                {/* Edit Modal */}
                <Modal title={selectedInventory ? 'Edit record' : 'Add record'} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()}>
                    <Form form={form} layout="vertical" onFinish={handleSubmit}>
                        <Form.Item label="Product" name="productId" rules={[{ required: true }]}>
                            <Select options={products.map(p => ({ label: p.name, value: p.id }))} />
                        </Form.Item>
                        <Form.Item label="Warehouse" name="warehouseId" rules={[{ required: true }]}>
                            <Select options={warehouses.map(w => ({ label: w.name, value: w.id }))} />
                        </Form.Item>
                        <Form.Item label="Quantity" name="quantity" rules={[{ required: true }]}>
                            <InputNumber className="w-full" />
                        </Form.Item>
                        <Form.Item label="Status" name="status"><Select options={[{ label: 'Available', value: 'AVAILABLE' }, { label: 'Damage', value: 'DAMAGED' }]} /></Form.Item>
                    </Form>
                </Modal>
            </div>
        </MainLayout>
    );
}
