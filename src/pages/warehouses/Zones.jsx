import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Tag, Card, Space, Modal, Form, Input, Select, Drawer, App as AntApp, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, EnvironmentOutlined, HomeOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { MainLayout } from '../../components/layout/MainLayout';
import { useAuthStore } from '../../store/authStore';
import { API_BASE_URL } from '../../lib/constants';

const { Option } = Select;
const { Search } = Input;

export default function Zones() {
    const { token } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [zones, setZones] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [selectedZone, setSelectedZone] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [detailOpen, setDetailOpen] = useState(false);
    const [form] = Form.useForm();

    const fetchZones = useCallback(async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_BASE_URL}/zones`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setZones(Array.isArray(data) ? data : (data.zones || []));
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
            fetchZones();
            fetchWarehouses();
        }
    }, [token, fetchZones, fetchWarehouses]);

    const handleSubmit = async (values) => {
        try {
            const url = selectedZone ? `${API_BASE_URL}/zones/${selectedZone.id}` : `${API_BASE_URL}/zones`;
            const method = selectedZone ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(values)
            });
            if (res.ok) {
                message.success(selectedZone ? 'Zone infrastructure updated' : 'New operational zone deployed');
                setModalOpen(false);
                fetchZones();
            }
        } catch (err) {
            message.error('Registry update failed');
        }
    };

    const columns = [
        { title: 'Zone Code', dataIndex: 'code', key: 'code', render: (v) => <Tag color="blue" className="font-black border-none uppercase text-[10px]">{v}</Tag> },
        { title: 'Nomenclature', dataIndex: 'name', key: 'name', render: (v) => <span className="font-bold text-slate-700">{v}</span> },
        { title: 'Parent Facility', dataIndex: 'warehouse', key: 'wh', render: (w) => w?.name || 'Global' },
        { title: 'Internal State', dataIndex: 'zoneType', key: 'type', render: (t) => <Tag color={t === 'COLD' ? 'cyan' : 'blue'} bordered={false} className="font-heavy">{t}</Tag> },
        { title: 'Asset Capacity', key: 'locs', render: (_, r) => <Badge count={r.locations?.length || 0} showZero color="#6366f1" /> },
        {
            title: 'Protocol',
            key: 'act',
            render: (_, r) => (
                <Space>
                    <Button type="text" icon={<EyeOutlined />} onClick={() => { setSelectedZone(r); setDetailOpen(true); }} />
                    <Button type="text" icon={<EditOutlined className="text-blue-500" />} onClick={() => { setSelectedZone(r); form.setFieldsValue(r); setModalOpen(true); }} />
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
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Facility Segmentation</h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-widest leading-loose">Internal warehouse zoning and climate-controlled environment management</p>
                    </div>
                    <Button type="primary" icon={<PlusOutlined />} size="large" className="h-14 px-8 rounded-2xl bg-slate-900 border-slate-900 shadow-2xl shadow-slate-100 font-bold" onClick={() => { setSelectedZone(null); form.resetFields(); setModalOpen(true); }}>
                        Establish Zone
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-slate-400 uppercase mb-1">Active Clusters</div><div className="text-3xl font-black">{zones.length}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-blue-500 uppercase mb-1">Standard Storage</div><div className="text-3xl font-black">{zones.filter(z => z.zoneType === 'STANDARD').length}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-cyan-500 uppercase mb-1">Cold Chain</div><div className="text-3xl font-black">{zones.filter(z => z.zoneType === 'COLD').length}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-red-500 uppercase mb-1">Hazmat Critical</div><div className="text-3xl font-black">{zones.filter(z => z.zoneType === 'HAZMAT').length}</div></Card>
                </div>

                <Card className="rounded-[2.5rem] shadow-sm border-gray-100 overflow-hidden">
                    <div className="p-8">
                        <div className="mb-8 flex items-center justify-between">
                            <Search placeholder="Identity Search (Code, Name, Warehouse)..." className="max-w-md h-12 shadow-sm rounded-xl" prefix={<SearchOutlined />} />
                            <Button icon={<ReloadOutlined />} onClick={fetchZones} />
                        </div>
                        <Table columns={columns} dataSource={zones} rowKey="id" loading={loading} />
                    </div>
                </Card>

                <Modal title={selectedZone ? "Calibrate Physical Zone" : "Establish New Logistics Zone"} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} width={600} className="node-modal">
                    <Form form={form} layout="vertical" onFinish={handleSubmit} className="pt-6">
                        {!selectedZone && <Form.Item label="Unique Partition Code" name="code" rules={[{ required: true }]}><Input placeholder="Z-MAIN-01" className="h-12 rounded-xl" /></Form.Item>}
                        <Form.Item label="Zone Nomenclature" name="name" rules={[{ required: true }]}><Input placeholder="High-Value Storage Wing" className="h-12 rounded-xl" /></Form.Item>
                        <div className="grid grid-cols-2 gap-4">
                            <Form.Item label="Host Facility" name="warehouseId" rules={[{ required: true }]}>
                                <Select className="h-12 rounded-xl">
                                    {warehouses.map(wh => <Option key={wh.id} value={wh.id}>{wh.name}</Option>)}
                                </Select>
                            </Form.Item>
                            <Form.Item label="Environmental Class" name="zoneType" initialValue="STANDARD">
                                <Select className="h-12 rounded-xl">
                                    <Option value="STANDARD">Standard Ambience</Option>
                                    <Option value="COLD">Cold Chain (2-8°C)</Option>
                                    <Option value="FROZEN">Frozen (-18°C)</Option>
                                    <Option value="HAZMAT">Hazmat Protocol</Option>
                                </Select>
                            </Form.Item>
                        </div>
                    </Form>
                </Modal>

                <Drawer title={`Spatial Audit: ${selectedZone?.name}`} width={500} open={detailOpen} onClose={() => setDetailOpen(false)} className="rounded-l-3xl">
                    {selectedZone && (
                        <div className="space-y-6">
                            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                                <Title level={5} className="uppercase text-[10px] tracking-widest text-slate-400 mb-4">Functional Capacity</Title>
                                <div className="grid grid-cols-2 gap-4">
                                    <div><div className="text-xs text-gray-400">Total Nodes</div><div className="text-xl font-black">{selectedZone.locations?.length || 0}</div></div>
                                    <div><div className="text-xs text-gray-400">Utilization</div><div className="text-xl font-black text-blue-600">84%</div></div>
                                </div>
                            </div>
                        </div>
                    )}
                </Drawer>
            </div>
        </MainLayout>
    );
}
