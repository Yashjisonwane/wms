import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Input, Select, Tag, Card, Modal, Form, message, Drawer, Descriptions, Space, InputNumber, DatePicker, Progress, Popconfirm, Badge, Tabs, Divider, Typography } from 'antd';
import { PlusOutlined, SearchOutlined, InboxOutlined, ReloadOutlined, EyeOutlined, EditOutlined, DeleteOutlined, CheckCircleOutlined, CloseCircleOutlined, FileTextOutlined } from '@ant-design/icons';
import { formatDate, getStatusColor } from '../../lib/utils';
import { useAuthStore } from '../../store/authStore';
import { MainLayout } from '../../components/layout/MainLayout';
import { API_BASE_URL } from '../../lib/constants';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;

export default function GoodsReceiving() {
    const { token } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [receipts, setReceipts] = useState([]);
    const [approvedPOs, setApprovedPOs] = useState([]);
    const [selectedPO, setSelectedPO] = useState(null);
    const [selectedReceipt, setSelectedReceipt] = useState(null);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [receiveModalOpen, setReceiveModalOpen] = useState(false);
    const [viewDrawerOpen, setViewDrawerOpen] = useState(false);
    const [form] = Form.useForm();
    const [receiveForm] = Form.useForm();

    const fetchReceipts = useCallback(async () => {
        if (!token) return;
        try {
            setLoading(true);
            const res = await fetch(`${API_BASE_URL}/goods-receiving`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setReceipts(await res.json());
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [token]);

    const fetchApprovedPOs = useCallback(async () => {
        if (!token) return;
        try {
            const res = await fetch(`${API_BASE_URL}/goods-receiving/purchase-orders/approved`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setApprovedPOs(await res.json());
        } catch (err) {
            console.error(err);
        }
    }, [token]);

    useEffect(() => {
        fetchReceipts();
    }, [fetchReceipts]);

    const handleCreate = async (values) => {
        try {
            const res = await fetch(`${API_BASE_URL}/goods-receiving`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(values)
            });
            if (res.ok) {
                message.success('GRN initialized!');
                setCreateModalOpen(false);
                fetchReceipts();
            }
        } catch (err) {
            message.error('Failed to create receipt');
        }
    };

    const handleOpenReceive = async (record) => {
        const res = await fetch(`${API_BASE_URL}/goods-receiving/${record.id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            const details = await res.json();
            setSelectedReceipt(details);
            const initialItems = details.items.map(item => ({
                id: item.id,
                productName: item.productName,
                productSku: item.productSku,
                expectedQty: item.expectedQty,
                receivedQty: item.receivedQty || item.expectedQty,
                qualityStatus: 'GOOD'
            }));
            receiveForm.setFieldsValue({ items: initialItems });
            setReceiveModalOpen(true);
        }
    };

    const handleReceiveItems = async (values) => {
        try {
            const res = await fetch(`${API_BASE_URL}/goods-receiving/${selectedReceipt.id}/receive-items`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ items: values.items })
            });
            if (res.ok) {
                message.success('Stock received and updated!');
                setReceiveModalOpen(false);
                fetchReceipts();
            }
        } catch (err) {
            message.error('Receipt failed');
        }
    };

    const columns = [
        { title: 'GRN#', dataIndex: 'grNumber', key: 'grNumber', render: (v) => <span className="font-bold text-blue-600">{v}</span> },
        { title: 'Reference PO', dataIndex: 'poNumber', key: 'poNumber' },
        { title: 'Vendor', dataIndex: 'supplier', key: 'supplier' },
        {
            title: 'Completion', dataIndex: 'totalReceived', key: 'progress', render: (v, r) => (
                <div className="w-32">
                    <Progress percent={Math.round((v / r.totalExpected) * 100)} size="small" status={v >= r.totalExpected ? 'success' : 'active'} />
                </div>
            )
        },
        { title: 'Status', dataIndex: 'status', key: 'status', render: (s) => <Tag color={getStatusColor(s)} className="font-bold uppercase">{s}</Tag> },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <Space>
                    <Button type="text" icon={<EyeOutlined />} onClick={async () => {
                        const res = await fetch(`${API_BASE_URL}/goods-receiving/${record.id}`, { headers: { 'Authorization': `Bearer ${token}` } });
                        if (res.ok) { setSelectedReceipt(await res.json()); setViewDrawerOpen(true); }
                    }} />
                    {record.status !== 'completed' && (
                        <Button type="text" icon={<InboxOutlined className="text-blue-500" />} onClick={() => handleOpenReceive(record)} />
                    )}
                    <Button type="text" danger icon={<DeleteOutlined />} />
                </Space>
            )
        }
    ];

    return (
        <MainLayout>
            <div className="space-y-6 animate-in fade-in duration-500">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Inbound Dock</h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-widest leading-loose">Verify and commit incoming shipments to warehouse inventory</p>
                    </div>
                    <Button type="primary" icon={<InboxOutlined />} size="large" className="h-12 rounded-xl bg-emerald-600 border-emerald-600 shadow-lg shadow-emerald-100" onClick={() => { fetchApprovedPOs(); setCreateModalOpen(true); }}>
                        Receive Log
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="rounded-2xl border-none shadow-sm"><div className="text-[10px] font-bold text-gray-400 uppercase mb-1">Queue</div><div className="text-2xl font-black">{receipts.filter(x => x.status === 'pending').length}</div></Card>
                    <Card className="rounded-2xl border-none shadow-sm"><div className="text-[10px] font-bold text-blue-500 uppercase mb-1">Processing</div><div className="text-2xl font-black">{receipts.filter(x => x.status === 'in_progress').length}</div></Card>
                    <Card className="rounded-2xl border-none shadow-sm"><div className="text-[10px] font-bold text-green-500 uppercase mb-1">Stocked</div><div className="text-2xl font-black">{receipts.filter(x => x.status === 'completed').length}</div></Card>
                    <Card className="rounded-2xl border-none shadow-sm"><div className="text-[10px] font-bold text-purple-500 uppercase mb-1">Total Items</div><div className="text-2xl font-black">{receipts.reduce((s, r) => s + r.totalReceived, 0)}</div></Card>
                </div>

                <Card className="rounded-2xl shadow-sm border-gray-100 overflow-hidden">
                    <div className="mb-6 flex gap-4">
                        <Search placeholder="GRN or PO Search..." className="max-w-md" onChange={() => { }} prefix={<SearchOutlined />} />
                        <Button icon={<ReloadOutlined />} onClick={fetchReceipts}>Dock Refresh</Button>
                    </div>
                    <Table columns={columns} dataSource={receipts} rowKey="id" loading={loading} />
                </Card>

                {/* Create GRN Modal */}
                <Modal title="Unload Assignment" open={createModalOpen} onCancel={() => setCreateModalOpen(false)} onOk={() => form.submit()} width={600} className="dock-modal">
                    <Form form={form} layout="vertical" onFinish={handleCreate} className="pt-4">
                        <Form.Item label="Authorized Purchase Order" name="purchaseOrderId" rules={[{ required: true }]}>
                            <Select placeholder="Select approved PO to unload" className="h-11 rounded-xl shadow-sm">
                                {approvedPOs.map(po => <Option key={po.id} value={po.id}>{po.poNumber} - {po.supplier.name}</Option>)}
                            </Select>
                        </Form.Item>
                        <Form.Item label="Dock Notes" name="notes"><Input.TextArea rows={3} className="rounded-xl" /></Form.Item>
                    </Form>
                </Modal>

                {/* Receive Items Modal */}
                <Modal title={`Verifying Stock: ${selectedReceipt?.grNumber}`} open={receiveModalOpen} onCancel={() => setReceiveModalOpen(false)} onOk={() => receiveForm.submit()} width={900} className="dock-modal overflow-hidden">
                    <Form form={receiveForm} layout="vertical" onFinish={handleReceiveItems} className="pt-4">
                        <Form.List name="items">
                            {(fields) => (
                                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                                    {fields.map(({ key, name, ...restField }) => (
                                        <div key={key} className="bg-slate-50 p-4 rounded-2xl border border-gray-100 flex items-center justify-between gap-6">
                                            <div className="flex-1">
                                                <div className="font-bold text-slate-800">{receiveForm.getFieldValue(['items', name, 'productName'])}</div>
                                                <div className="text-xs text-gray-400 font-mono italic">{receiveForm.getFieldValue(['items', name, 'productSku'])}</div>
                                            </div>
                                            <div className="flex items-center gap-8">
                                                <div className="text-center"><div className="text-[10px] text-gray-400 font-bold">EXPECTED</div><div className="text-slate-500 font-heavy">{receiveForm.getFieldValue(['items', name, 'expectedQty'])}</div></div>
                                                <div className="text-center">
                                                    <div className="text-[10px] text-blue-500 font-bold uppercase">Actual Count</div>
                                                    <Form.Item {...restField} name={[name, 'receivedQty']} className="mb-0"><InputNumber min={0} className="w-24 rounded-lg shadow-sm border-blue-200" /></Form.Item>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-[10px] text-indigo-500 font-bold uppercase">Condition</div>
                                                    <Form.Item {...restField} name={[name, 'qualityStatus']} className="mb-0"><Select className="w-32 rounded-lg shadow-sm"><Option value="GOOD">Pristine</Option><Option value="DAMAGED">Damaged</Option></Select></Form.Item>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Form.List>
                    </Form>
                </Modal>

                {/* Info Drawer */}
                <Drawer title={`Transaction History: ${selectedReceipt?.grNumber}`} width={600} open={viewDrawerOpen} onClose={() => setViewDrawerOpen(false)} className="rounded-l-3xl">
                    {selectedReceipt && (
                        <div className="space-y-8">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-slate-50 p-4 rounded-2xl"><div className="text-[10px] font-bold text-gray-400">REFERENCE PO</div><div className="font-bold text-slate-800">{selectedReceipt.poNumber}</div></div>
                                <div className="bg-slate-50 p-4 rounded-2xl"><div className="text-[10px] font-bold text-gray-400">UNLOAD STATUS</div><Tag color={getStatusColor(selectedReceipt.status)}>{selectedReceipt.status}</Tag></div>
                            </div>
                            <Divider className="my-0" />
                            <Title level={5}>Inventory Commit Detail</Title>
                            <Table dataSource={selectedReceipt.items} size="small" pagination={false} columns={[
                                { title: 'Item', dataIndex: 'productName' },
                                { title: 'Exp', dataIndex: 'expectedQty' },
                                { title: 'Rcv', dataIndex: 'receivedQty', render: (v, r) => <span className={v < r.expectedQty ? 'text-red-500 font-bold' : 'text-green-600 font-bold'}>{v}</span> }
                            ]} />
                        </div>
                    )}
                </Drawer>
            </div>
        </MainLayout>
    );
}
