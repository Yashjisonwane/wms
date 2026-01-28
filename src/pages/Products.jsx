import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Input, Select, Tag, Space, Card, Form, Drawer, Modal, message, Spin, Alert, InputNumber } from 'antd';
import {
    PlusOutlined,
    SearchOutlined,
    EditOutlined,
    DeleteOutlined,
    EyeOutlined,
    BarcodeOutlined,
    InboxOutlined,
    ReloadOutlined,
    DollarOutlined,
    TagOutlined,
    BoxPlotOutlined,
    MinusCircleOutlined,
    ShoppingCartOutlined,
} from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { MainLayout } from '../components/layout/MainLayout';
import { API_BASE_URL } from '../lib/constants';
import { formatCurrency, getStatusColor } from '../lib/utils';

const { Search } = Input;
const { Option } = Select;

export default function Products() {
    const navigate = useNavigate();
    const { token } = useAuthStore();
    const [loading, setLoading] = useState(true);
    const [products, setProducts] = useState([]);
    const [brands, setBrands] = useState([]);
    const [searchText, setSearchText] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [saving, setSaving] = useState(false);
    const [form] = Form.useForm();

    const fetchProducts = useCallback(async () => {
        if (!token) return;
        try {
            setLoading(true);
            const res = await fetch(`${API_BASE_URL}/products`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setProducts(Array.isArray(data) ? data : (data.products || []));
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [token]);

    const fetchBrands = useCallback(async () => {
        if (!token) return;
        try {
            const res = await fetch(`${API_BASE_URL}/brands`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setBrands(Array.isArray(data) ? data : (data.brands || []));
            }
        } catch (err) {
            console.error(err);
        }
    }, [token]);

    useEffect(() => {
        fetchProducts();
        fetchBrands();
    }, [fetchProducts, fetchBrands]);

    const handleSubmit = async (values) => {
        try {
            setSaving(true);
            const url = editMode ? `${API_BASE_URL}/products/${selectedProduct.id}` : `${API_BASE_URL}/products`;
            const res = await fetch(url, {
                method: editMode ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(values)
            });
            if (res.ok) {
                message.success(editMode ? 'Sku data updated' : 'Sku registered');
                setModalOpen(false);
                fetchProducts();
            }
        } catch (err) {
            message.error('Data error');
        } finally {
            setSaving(false);
        }
    };

    const columns = [
        { title: 'MASTER SKU', dataIndex: 'sku', key: 'sku', render: (v, r) => <Link to={`/products/${r.id}`} className="font-black text-indigo-600 tracking-tighter hover:underline">{v}</Link> },
        { title: 'PRODUCT IDENTITY', dataIndex: 'name', key: 'name', render: (v) => <span className="font-heavy text-slate-800 tracking-tight">{v}</span> },
        { title: 'BARCODE', dataIndex: 'barcode', key: 'barcode', render: (v) => <span className="text-gray-400 font-mono text-[10px]"><BarcodeOutlined /> {v || '---'}</span> },
        { title: 'INV STOCK', key: 'stock', align: 'right', render: (_, r) => <Tag color="blue" bordered={false} className="font-bold">{(r.inventory || [])?.reduce((s, i) => s + (i.quantity || 0), 0) || 0}</Tag> },
        { title: 'UNIT PRICE', dataIndex: 'sellingPrice', key: 'price', align: 'right', render: (v) => <span className="font-bold text-slate-900">{formatCurrency(v)}</span> },
        { title: 'STATUS', dataIndex: 'status', key: 'status', render: (s) => <Tag color={getStatusColor(s)} className="uppercase font-extrabold text-[10px]">{s || 'ACTIVE'}</Tag> },
        {
            title: 'ACT',
            key: 'act',
            render: (_, r) => (
                <Space>
                    <Button type="text" icon={<EditOutlined className="text-blue-500" />} onClick={() => { setSelectedProduct(r); form.setFieldsValue(r); setEditMode(true); setModalOpen(true); }} />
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
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Global Catalog</h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-widest">Master record of all sellable entities and digital twins</p>
                    </div>
                    <Button type="primary" icon={<PlusOutlined />} size="large" className="h-14 px-8 rounded-2xl bg-slate-900 border-slate-900 shadow-2xl shadow-slate-200" onClick={() => { setEditMode(false); form.resetFields(); setModalOpen(true); }}>
                        Add Product
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-slate-400 uppercase mb-1">Total SKU Count</div><div className="text-3xl font-black">{products.length}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-green-500 uppercase mb-1">Active Listing</div><div className="text-3xl font-black">{products.filter(x => x.status === 'ACTIVE').length}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-blue-500 uppercase mb-1">Available Units</div><div className="text-3xl font-black">{products.reduce((s, p) => s + (p.inventory?.reduce((ss, i) => ss + (i.quantity || 0), 0) || 0), 0)}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-indigo-500 uppercase mb-1">Portfolio GTV</div><div className="text-3xl font-black">{formatCurrency(products.reduce((s, p) => s + ((p.sellingPrice || 0) * (p.inventory?.reduce((ss, i) => ss + (i.quantity || 0), 0) || 0)), 0))}</div></Card>
                </div>

                <Card className="rounded-[2.5rem] shadow-sm border-gray-100 overflow-hidden">
                    <div className="p-8">
                        <div className="mb-8 flex items-center justify-between">
                            <div className="flex gap-4">
                                <Search placeholder="Product ID / Identity Search..." className="w-80 h-12 shadow-sm" onChange={e => setSearchText(e.target.value)} prefix={<SearchOutlined />} />
                                <Select placeholder="Filter Class" className="w-48 h-12 rounded-xl" allowClear>
                                    {brands.map(b => <Option key={b.id} value={b.id}>{b.name}</Option>)}
                                </Select>
                            </div>
                            <Button icon={<ReloadOutlined />} onClick={fetchProducts} />
                        </div>
                        <Table columns={columns} dataSource={products.filter(p => !searchText || p.name.toLowerCase().includes(searchText.toLowerCase()) || p.sku.toLowerCase().includes(searchText.toLowerCase()))} rowKey="id" loading={loading} />
                    </div>
                </Card>

                <Modal title={editMode ? 'Entity Modification' : 'New Product Provision'} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} confirmLoading={saving} width={800} className="product-modal">
                    <Form form={form} layout="vertical" onFinish={handleSubmit} className="pt-6">
                        <div className="grid grid-cols-2 gap-6">
                            <Form.Item label="Master SKU Designation" name="sku" rules={[{ required: true }]}><Input placeholder="SKU-CORP-001" className="h-11 rounded-xl shadow-inner" disabled={editMode} /></Form.Item>
                            <Form.Item label="Identity Title" name="name" rules={[{ required: true }]}><Input placeholder="Premium Matte Display" className="h-11 rounded-xl shadow-inner" /></Form.Item>
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            <Form.Item label="EAN/UPC Code" name="barcode"><Input placeholder="501234567890" className="h-11 rounded-xl shadow-inner" /></Form.Item>
                            <Form.Item label="Entity Class (Brand/Category)" name="brandId"><Select className="h-11 rounded-xl">{brands.map(b => <Option key={b.id} value={b.id}>{b.name}</Option>)}</Select></Form.Item>
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            <Form.Item label="Acquisition Cost" name="costPrice"><InputNumber className="w-full h-11 rounded-xl flex items-center" prefix={<DollarOutlined />} /></Form.Item>
                            <Form.Item label="Market Listing Price" name="sellingPrice" rules={[{ required: true }]}><InputNumber className="w-full h-11 rounded-xl flex items-center" prefix={<DollarOutlined />} /></Form.Item>
                        </div>
                        <Form.Item label="Extended Description" name="description"><Input.TextArea rows={4} className="rounded-2xl shadow-inner" /></Form.Item>
                        <Form.Item label="Inventory Logic" name="type" initialValue="SIMPLE"><Select className="h-11 rounded-xl"><Option value="SIMPLE">Discrete Item</Option><Option value="BUNDLE">Bundle Aggregate</Option><Option value="VIRTUAL">Virtual Entitlement</Option></Select></Form.Item>
                    </Form>
                </Modal>
            </div>
        </MainLayout>
    );
}
