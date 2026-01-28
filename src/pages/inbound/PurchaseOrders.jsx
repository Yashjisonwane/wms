import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Input, Select, Tag, Space, Card, Modal, Form, DatePicker, InputNumber, message, Tabs, Popconfirm, Drawer, List, Empty, Divider, Typography } from 'antd';
import {
    PlusOutlined,
    SearchOutlined,
    FilterOutlined,
    EyeOutlined,
    EditOutlined,
    DeleteOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    FileTextOutlined,
    ClockCircleOutlined,
    CheckOutlined,
    InboxOutlined,
    ReloadOutlined,
    ShoppingCartOutlined,
    MinusCircleOutlined,
    PrinterOutlined,
} from '@ant-design/icons';
import { formatCurrency, formatDate, getStatusColor } from '../../lib/utils';
import { useAuthStore } from '../../store/authStore';
import { MainLayout } from '../../components/layout/MainLayout';
import { API_BASE_URL } from '../../lib/constants';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;
const { Text } = Typography;

export default function PurchaseOrders() {
    const { token } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [purchaseOrders, setPurchaseOrders] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [products, setProducts] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [detailDrawerOpen, setDetailDrawerOpen] = useState(false);
    const [selectedPO, setSelectedPO] = useState(null);
    const [selectedItems, setSelectedItems] = useState([]);
    const [activeTab, setActiveTab] = useState('all');
    const [form] = Form.useForm();
    const [editForm] = Form.useForm();

    const fetchData = useCallback(async (endpoint, setter) => {
        if (!token) return;
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setter(Array.isArray(data) ? data : []);
            }
        } catch (err) {
            console.error(`Failed to fetch ${endpoint}:`, err);
        }
    }, [token]);

    const fetchPurchaseOrders = useCallback(() => {
        setLoading(true);
        fetchData('/purchase-orders', setPurchaseOrders).finally(() => setLoading(false));
    }, [fetchData]);

    useEffect(() => {
        fetchPurchaseOrders();
        fetchData('/suppliers', setSuppliers);
        fetchData('/products', setProducts);
    }, [fetchPurchaseOrders, fetchData]);

    const addItem = (product) => {
        const existingItem = selectedItems.find(item => item.productId === product.id);
        if (existingItem) {
            setSelectedItems(selectedItems.map(item =>
                item.productId === product.id
                    ? { ...item, quantity: item.quantity + 1, totalPrice: (item.quantity + 1) * item.unitPrice }
                    : item
            ));
        } else {
            setSelectedItems([...selectedItems, {
                productId: product.id,
                productName: product.name,
                productSku: product.sku,
                quantity: 1,
                unitPrice: product.costPrice || 0,
                totalPrice: product.costPrice || 0,
                isBundle: product.type === 'BUNDLE'
            }]);
        }
    };

    const removeItem = (productId) => {
        setSelectedItems(selectedItems.filter(item => item.productId !== productId));
    };

    const updateItemQuantity = (productId, quantity) => {
        setSelectedItems(selectedItems.map(item =>
            item.productId === productId
                ? { ...item, quantity, totalPrice: quantity * item.unitPrice }
                : item
        ));
    };

    const calculateTotal = () => {
        return selectedItems.reduce((sum, item) => sum + item.totalPrice, 0);
    };

    const handleSubmit = async (values) => {
        try {
            const payload = {
                supplierId: values.supplierId,
                expectedDelivery: values.expectedDelivery?.toISOString(),
                notes: values.notes,
                items: selectedItems.map(item => ({
                    productId: item.productId,
                    productName: item.productName,
                    productSku: item.productSku,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice,
                    isBundle: item.isBundle
                })),
                totalAmount: calculateTotal()
            };

            const response = await fetch(`${API_BASE_URL}/purchase-orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error('Failed to create PO');

            message.success('Purchase order created successfully!');
            setModalOpen(false);
            form.resetFields();
            setSelectedItems([]);
            fetchPurchaseOrders();
        } catch (err) {
            message.error(err.message);
        }
    };

    const handleEdit = async (record) => {
        try {
            const response = await fetch(`${API_BASE_URL}/purchase-orders/${record.id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const poDetail = await response.json();
                setSelectedPO(poDetail);
                setSelectedItems(Array.isArray(poDetail.items) ? poDetail.items : []);
                editForm.setFieldsValue({
                    supplierId: poDetail.supplierId,
                    expectedDelivery: poDetail.expectedDelivery ? dayjs(poDetail.expectedDelivery) : null,
                    notes: poDetail.notes
                });
                setEditModalOpen(true);
            }
        } catch (err) {
            message.error('Failed to load details');
        }
    };

    const handleEditSubmit = async (values) => {
        try {
            const payload = {
                supplierId: values.supplierId,
                expectedDelivery: values.expectedDelivery?.toISOString(),
                notes: values.notes,
                items: selectedItems.map(item => ({
                    productId: item.productId,
                    productName: item.productName,
                    productSku: item.productSku,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice,
                    isBundle: item.isBundle
                }))
            };

            const response = await fetch(`${API_BASE_URL}/purchase-orders/${selectedPO.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error('Failed to update PO');

            message.success('Purchase order updated!');
            setEditModalOpen(false);
            fetchPurchaseOrders();
        } catch (err) {
            message.error(err.message);
        }
    };

    const handleAction = async (id, action) => {
        try {
            const response = await fetch(`${API_BASE_URL}/purchase-orders/${id}/${action}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                message.success(`PO ${action} successful!`);
                fetchPurchaseOrders();
            } else {
                throw new Error(`Failed to ${action}`);
            }
        } catch (err) {
            message.error(err.message);
        }
    };

    const columns = [
        { title: 'PO Number', dataIndex: 'poNumber', key: 'poNumber', render: (v) => <span className="font-bold text-blue-600">{v}</span> },
        { title: 'Supplier', dataIndex: 'supplier', key: 'supplier' },
        { title: 'Status', dataIndex: 'status', key: 'status', render: (s) => <Tag color={getStatusColor(s)} className="uppercase font-bold">{s}</Tag> },
        { title: 'Total', dataIndex: 'totalAmount', key: 'totalAmount', render: (v) => <span className="font-medium">{formatCurrency(v)}</span> },
        { title: 'Date', dataIndex: 'orderDate', key: 'orderDate', render: (v) => formatDate(v) },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <Space>
                    <Button type="text" icon={<EyeOutlined />} onClick={async () => {
                        const res = await fetch(`${API_BASE_URL}/purchase-orders/${record.id}`, { headers: { 'Authorization': `Bearer ${token}` } });
                        if (res.ok) { setSelectedPO(await res.json()); setDetailDrawerOpen(true); }
                    }} />
                    {(record.status === 'pending' || record.status === 'draft') && (
                        <>
                            <Button type="text" icon={<EditOutlined className="text-blue-500" />} onClick={() => handleEdit(record)} />
                            <Popconfirm title="Approve PO?" onConfirm={() => handleAction(record.id, 'approve')}><Button type="text" icon={<CheckCircleOutlined className="text-green-500" />} /></Popconfirm>
                        </>
                    )}
                    <Button type="text" danger icon={<DeleteOutlined />} onClick={() => { }} />
                </Space>
            )
        }
    ];

    const ItemSelector = () => (
        <div className="border border-dashed border-gray-300 rounded-2xl p-6 bg-slate-50/50">
            <h4 className="font-bold mb-4 flex items-center gap-2 text-slate-700">
                <ShoppingCartOutlined /> Select Procurement Items
            </h4>
            <Select
                showSearch
                placeholder="Type product name or SKU..."
                className="w-full mb-6 h-10"
                onChange={(val) => { const p = products.find(x => x.id === val); if (p) addItem(p); }}
                options={products.map(p => ({ value: p.id, label: `${p.name} (${p.sku})` }))}
            />

            {selectedItems.length > 0 ? (
                <List
                    dataSource={selectedItems}
                    renderItem={(item) => (
                        <List.Item className="border-b-0 px-0">
                            <div className="flex items-center gap-4 w-full bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                                <div className="flex-1">
                                    <div className="font-bold text-slate-800">{item.productName}</div>
                                    <div className="text-xs text-gray-400 font-mono">{item.productSku}</div>
                                </div>
                                <InputNumber min={1} value={item.quantity} onChange={(v) => updateItemQuantity(item.productId, v || 1)} className="rounded-lg" />
                                <div className="w-24 text-right font-bold text-blue-600">{formatCurrency(item.totalPrice)}</div>
                                <Button type="text" danger icon={<MinusCircleOutlined />} onClick={() => removeItem(item.productId)} />
                            </div>
                        </List.Item>
                    )}
                />
            ) : <Empty description="Add items to create order" className="py-4" />}

            {selectedItems.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center px-2">
                    <span className="text-gray-500 font-medium">Grand Total Cost</span>
                    <span className="text-2xl font-black text-slate-800">{formatCurrency(calculateTotal())}</span>
                </div>
            )}
        </div>
    );

    return (
        <MainLayout>
            <div className="space-y-6 animate-in fade-in duration-500">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">
                            Purchase Records
                        </h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-widest leading-loose">Supply chain procurement and stock acquisition history</p>
                    </div>
                    <Button type="primary" icon={<PlusOutlined />} size="large" className="h-12 rounded-xl shadow-lg ring-4 ring-blue-50" onClick={() => { setModalOpen(true); form.resetFields(); setSelectedItems([]); }}>
                        Initiate Purchase
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="rounded-2xl border-none shadow-sm"><div className="text-gray-400 font-bold text-[10px] uppercase">Total Logs</div><div className="text-2xl font-black">{purchaseOrders.length}</div></Card>
                    <Card className="rounded-2xl border-none shadow-sm"><div className="text-orange-500 font-bold text-[10px] uppercase">Awaiting Auth</div><div className="text-2xl font-black">{purchaseOrders.filter(x => x.status === 'pending').length}</div></Card>
                    <Card className="rounded-2xl border-none shadow-sm"><div className="text-green-500 font-bold text-[10px] uppercase">Finalized</div><div className="text-2xl font-black">{purchaseOrders.filter(x => x.status === 'approved').length}</div></Card>
                    <Card className="rounded-2xl border-none shadow-sm"><div className="text-blue-500 font-bold text-[10px] uppercase">Total Value</div><div className="text-2xl font-black">{formatCurrency(purchaseOrders.reduce((s, x) => s + x.totalAmount, 0))}</div></Card>
                </div>

                <Card className="rounded-2xl shadow-sm border-gray-100 overflow-hidden">
                    <div className="mb-6 flex gap-4">
                        <Search placeholder="PO# or Supplier..." className="max-w-md" onChange={e => { }} prefix={<SearchOutlined />} />
                        <Button icon={<ReloadOutlined />} onClick={fetchPurchaseOrders}>Live Update</Button>
                    </div>
                    <Table columns={columns} dataSource={purchaseOrders} rowKey="id" loading={loading} />
                </Card>

                {/* Create PO Modal */}
                <Modal title="Procurement Order Request" open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} width={800} className="rounded-2xl overflow-hidden">
                    <Form form={form} layout="vertical" onFinish={handleSubmit} className="pt-4">
                        <div className="grid grid-cols-2 gap-4">
                            <Form.Item label="Target Supplier" name="supplierId" rules={[{ required: true }]}><Select placeholder="Select vendor" className="h-10 rounded-lg shadow-sm">{suppliers.map(s => <Option key={s.id} value={s.id}>{s.name}</Option>)}</Select></Form.Item>
                            <Form.Item label="Expected Arrival" name="expectedDelivery"><DatePicker className="w-full h-10 rounded-lg shadow-sm" /></Form.Item>
                        </div>
                        <ItemSelector />
                        <Form.Item label="Order Memo" name="notes" className="mt-4"><Input.TextArea rows={2} className="rounded-xl" /></Form.Item>
                    </Form>
                </Modal>

                {/* Detail Drawer */}
                <Drawer title={`PO Details: ${selectedPO?.poNumber}`} width={600} open={detailDrawerOpen} onClose={() => setDetailDrawerOpen(false)} className="rounded-l-3xl">
                    {selectedPO && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center"><Tag color={getStatusColor(selectedPO.status)} className="px-4 py-1 rounded-full font-bold uppercase">{selectedPO.status}</Tag><span className="font-mono text-gray-400">{formatDate(selectedPO.orderDate)}</span></div>
                            <div className="bg-slate-50 p-6 rounded-2xl border border-gray-100">
                                <div className="text-gray-400 text-xs font-bold uppercase mb-2">Supplier Info</div>
                                <div className="text-xl font-bold text-slate-800">{selectedPO.supplier}</div>
                            </div>
                            <List dataSource={selectedPO.items || []} renderItem={item => (
                                <List.Item className="px-0 flex justify-between">
                                    <div><div className="font-bold">{item.productName}</div><div className="text-xs text-gray-400">Qty: {item.quantity} x {formatCurrency(item.unitPrice)}</div></div>
                                    <div className="font-black text-blue-600">{formatCurrency(item.totalPrice)}</div>
                                </List.Item>
                            )} />
                            <Divider />
                            <div className="flex justify-between items-center"><span className="text-lg font-bold text-slate-600">Total Purchase Value</span><span className="text-2xl font-black text-slate-900">{formatCurrency(selectedPO.totalAmount)}</span></div>
                        </div>
                    )}
                </Drawer>
            </div>
        </MainLayout>
    );
}
