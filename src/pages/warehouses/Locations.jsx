import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Input, InputNumber, Select, Tag, Space, Card, Form, Drawer, Modal, message, Badge } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, EyeOutlined, EnvironmentOutlined, HomeOutlined, ReloadOutlined } from '@ant-design/icons';
import { MainLayout } from '../../components/layout/MainLayout';
import { useAuthStore } from '../../store/authStore';
import { API_BASE_URL } from '../../lib/constants';

const { Search } = Input;
const { Option } = Select;

export default function WarehouseLocations() {
    const { token } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [locations, setLocations] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [selectedLocation, setSelectedLocation] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [form] = Form.useForm();

    const fetchLocations = useCallback(async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_BASE_URL}/locations`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setLocations(Array.isArray(data) ? data : (data.locations || []));
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [token]);

    const fetchWarehouses = useCallback(async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/warehouses`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setWarehouses(Array.isArray(data) ? data : (data.warehouses || []));
            }
        } catch (err) {
            console.error(err);
        }
    }, [token]);

    useEffect(() => {
        if (token) {
            fetchLocations();
            fetchWarehouses();
        }
    }, [token, fetchLocations, fetchWarehouses]);

    const handleSubmit = async (values) => {
        try {
            const url = selectedLocation ? `${API_BASE_URL}/locations/${selectedLocation.id}` : `${API_BASE_URL}/locations`;
            const method = selectedLocation ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(values)
            });
            if (res.ok) {
                message.success(selectedLocation ? 'Storage node recalibrated' : 'New storage node initialized');
                setModalOpen(false);
                fetchLocations();
            }
        } catch (err) {
            message.error('Registry update failure');
        }
    };

    const columns = [
        { title: 'Identity', dataIndex: 'code', key: 'code', render: (v) => <Tag color="blue" className="font-black border-none text-[10px] uppercase font-mono">{v}</Tag> },
        { title: 'Nomenclature', dataIndex: 'name', key: 'name', render: (v) => <span className="font-bold text-slate-800">{v}</span> },
        { title: 'Parent Cell', dataIndex: 'warehouse', key: 'wh', render: (w) => w?.name || '-' },
        { title: 'Topology', key: 'coord', render: (_, r) => <div className="text-[10px] font-bold text-gray-400">A:{r.aisle || '-'} R:{r.rack || '-'} S:{r.shelf || '-'} B:{r.bin || '-'}</div> },
        { title: 'Class', dataIndex: 'locationType', key: 'type', render: (t) => <Tag color={t === 'PICK' ? 'green' : 'orange'} bordered={false} className="font-heavy">{t || 'PICK'}</Tag> },
        { title: 'Pick Weight', dataIndex: 'pickSequence', key: 'seq', render: (v) => <Badge count={v} showZero color="#6366f1" /> },
        {
            title: 'Protocol',
            key: 'act',
            render: (_, r) => (
                <Space>
                    <Button type="text" icon={<EyeOutlined />} onClick={() => { setSelectedLocation(r); setDrawerOpen(true); }} />
                    <Button type="text" icon={<EditOutlined className="text-blue-500" />} onClick={() => { setSelectedLocation(r); form.setFieldsValue(r); setModalOpen(true); }} />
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
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Physical Nodes</h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-widest leading-loose">Granular inventory coordinate management and storage node configuration</p>
                    </div>
                    <Button type="primary" icon={<PlusOutlined />} size="large" className="h-14 px-8 rounded-2xl bg-emerald-600 border-emerald-600 shadow-2xl shadow-emerald-100 font-bold" onClick={() => { setSelectedLocation(null); form.resetFields(); setModalOpen(true); }}>
                        Initialize Node
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-slate-400 uppercase mb-1">Total Coordinates</div><div className="text-3xl font-black">{locations.length}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-green-500 uppercase mb-1">Picking Nodes</div><div className="text-3xl font-black">{locations.filter(l => l.locationType === 'PICK').length}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-blue-500 uppercase mb-1">Bulk Reserves</div><div className="text-3xl font-black">{locations.filter(l => l.locationType === 'BULK').length}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-indigo-500 uppercase mb-1">Mapped Facilities</div><div className="text-3xl font-black">{new Set(locations.map(l => l.warehouseId)).size}</div></Card>
                </div>

                <Card className="rounded-[2.5rem] shadow-sm border-gray-100 overflow-hidden">
                    <div className="p-8">
                        <div className="mb-8 flex items-center justify-between">
                            <Search placeholder="Coordinate Search (Code, Name, Facility)..." className="max-w-md h-12 shadow-sm rounded-xl" prefix={<SearchOutlined />} />
                            <Button icon={<ReloadOutlined />} onClick={fetchLocations} />
                        </div>
                        <Table columns={columns} dataSource={locations} rowKey="id" loading={loading} />
                    </div>
                </Card>

                <Modal title={selectedLocation ? "Reconfigure Coordinate" : "Initialize New Coordinate"} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} width={600} className="node-modal">
                    <Form form={form} layout="vertical" onFinish={handleSubmit} className="pt-6">
                        <Form.Item label="Coordinate Nomenclature" name="name" rules={[{ required: true }]}><Input placeholder="Bin A1-R2-S3" className="h-12 rounded-xl" /></Form.Item>
                        <Form.Item label="Host Facility" name="warehouseId" rules={[{ required: true }]}>
                            <Select className="h-12 rounded-xl">
                                {warehouses.map(wh => <Option key={wh.id} value={wh.id}>{wh.name}</Option>)}
                            </Select>
                        </Form.Item>
                        <div className="grid grid-cols-4 gap-3">
                            <Form.Item label="Aisle" name="aisle"><Input className="rounded-lg h-11" /></Form.Item>
                            <Form.Item label="Rack" name="rack"><Input className="rounded-lg h-11" /></Form.Item>
                            <Form.Item label="Shelf" name="shelf"><Input className="rounded-lg h-11" /></Form.Item>
                            <Form.Item label="Bin" name="bin"><Input className="rounded-lg h-11" /></Form.Item>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <Form.Item label="Operational Class" name="locationType" initialValue="PICK">
                                <Select className="h-12 rounded-xl">
                                    <Option value="PICK">Active Picking</Option>
                                    <Option value="BULK">Bulk Reserve</Option>
                                    <Option value="QUARANTINE">Quarantine Lock</Option>
                                </Select>
                            </Form.Item>
                            <Form.Item label="Routing Priority" name="pickSequence"><InputNumber className="w-full h-12 rounded-xl" placeholder="Pick order index" /></Form.Item>
                        </div>
                    </Form>
                </Modal>

                <Drawer title={`Spatial Audit: ${selectedLocation?.name}`} width={500} open={drawerOpen} onClose={() => setDrawerOpen(false)} className="rounded-l-3xl">
                    {selectedLocation && (
                        <div className="space-y-6">
                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                                <Title level={5} className="uppercase text-[10px] tracking-widest text-slate-400 mb-4">Coordinate Metadata</Title>
                                <div className="space-y-4">
                                    <div className="flex justify-between"><span>Physical State</span><Tag color="green">OPERATIONAL</Tag></div>
                                    <div className="flex justify-between"><span>Thermal Context</span><span>NORMAL</span></div>
                                    <div className="flex justify-between"><span>Occupancy</span><span>32% (Current)</span></div>
                                </div>
                            </div>
                        </div>
                    )}
                </Drawer>
            </div>
        </MainLayout>
    );
}
