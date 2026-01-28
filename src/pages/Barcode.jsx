import React, { useState, useEffect, useCallback } from 'react';
import { Card, Table, Button, Modal, Form, Input, Select, message, Tabs, Statistic, Row, Col, Tag, Space, Divider, Typography, Empty, Badge, Tooltip, InputNumber } from 'antd';
import { BarcodeOutlined, QrcodeOutlined, PrinterOutlined, SearchOutlined, PlusOutlined, FileTextOutlined, ScanOutlined, DownloadOutlined, ReloadOutlined } from '@ant-design/icons';
import { MainLayout } from '../components/layout/MainLayout';
import { useAuthStore } from '../store/authStore';
import { API_BASE_URL } from '../lib/constants';
import { formatDate } from '../lib/utils';
import Barcode from 'react-barcode';
import { QRCodeSVG } from 'qrcode.react';

const { Title, Text } = Typography;
const { Option } = Select;

export default function BarcodePage() {
    const { token } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [statistics, setStatistics] = useState(null);
    const [generatedBarcodes, setGeneratedBarcodes] = useState([]);
    const [generatedQRCodes, setGeneratedQRCodes] = useState([]);
    const [lookupResult, setLookupResult] = useState(null);
    const [products, setProducts] = useState([]);
    const [locations, setLocations] = useState([]);

    const [generateModalVisible, setGenerateModalVisible] = useState(false);
    const [batchModalVisible, setBatchModalVisible] = useState(false);
    const [qrModalVisible, setQrModalVisible] = useState(false);
    const [lookupModalVisible, setLookupModalVisible] = useState(false);

    const [generateForm] = Form.useForm();
    const [batchForm] = Form.useForm();
    const [qrForm] = Form.useForm();
    const [lookupForm] = Form.useForm();

    const fetchStatistics = useCallback(async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/barcode/statistics`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setStatistics(data);
            }
        } catch (error) {
            console.error(error);
        }
    }, [token]);

    const fetchProducts = useCallback(async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/products`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setProducts(Array.isArray(data) ? data : (data.products || []));
            }
        } catch (error) {
            console.error(error);
        }
    }, [token]);

    const fetchLocations = useCallback(async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/locations`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setLocations(Array.isArray(data) ? data : (data.locations || []));
            }
        } catch (error) {
            console.error(error);
        }
    }, [token]);

    useEffect(() => {
        if (token) {
            fetchStatistics();
            fetchProducts();
            fetchLocations();
        }
    }, [token, fetchStatistics, fetchProducts, fetchLocations]);

    const handleGenerateBarcode = async (values) => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/barcode/generate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(values),
            });
            if (response.ok) {
                const data = await response.json();
                setGeneratedBarcodes([data, ...generatedBarcodes]);
                message.success('Barcode generated');
                setGenerateModalVisible(false);
                generateForm.resetFields();
            }
        } catch (error) {
            message.error('Generation failed');
        } finally {
            setLoading(false);
        }
    };

    const handleLookup = async (values) => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/barcode/lookup/${values.barcode}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                setLookupResult(await response.json());
                message.success('Product identified');
            } else {
                message.error('Barcode not recognized');
            }
        } catch (error) {
            message.error('Lookup system offline');
        } finally {
            setLoading(false);
        }
    };

    const barcodeColumns = [
        { title: 'Identity', dataIndex: 'productName', key: 'name', render: (v, r) => <div><div className="font-bold">{v}</div><div className="text-xs text-gray-400 font-mono">{r.sku}</div></div> },
        {
            title: 'Optical Token',
            dataIndex: 'barcode',
            key: 'barcode',
            width: 300,
            render: (v) => <div className="p-2 bg-white rounded-lg border border-slate-100 flex justify-center"><Barcode value={v} width={1} height={40} fontSize={10} /></div>
        },
        { title: 'Standard', dataIndex: 'format', key: 'fmt', render: (v) => <Tag color="blue" className="font-bold border-none">{v}</Tag> },
        {
            title: 'Action',
            key: 'act',
            render: () => <Button size="small" icon={<DownloadOutlined />} />
        }
    ];

    return (
        <MainLayout>
            <div className="space-y-6 animate-in fade-in duration-700 pb-12">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Optical Identification</h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-widest leading-loose">Matrix and linear symbology management for inventory nodes</p>
                    </div>
                    <Space>
                        <Button icon={<ReloadOutlined />} onClick={fetchStatistics} />
                        <Button type="primary" icon={<PlusOutlined />} size="large" className="h-14 px-8 rounded-2xl bg-indigo-600 border-indigo-600 shadow-2xl shadow-indigo-100 font-bold" onClick={() => setGenerateModalVisible(true)}>
                            Issue New Token
                        </Button>
                    </Space>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-slate-400 uppercase mb-1">Total SKU Index</div><div className="text-3xl font-black">{statistics?.totalProducts || 0}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-green-500 uppercase mb-1">Coded Assets</div><div className="text-3xl font-black">{statistics?.productsWithBarcode || 0}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-orange-500 uppercase mb-1">Legacy Items</div><div className="text-3xl font-black">{statistics?.productsWithoutBarcode || 0}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-indigo-500 uppercase mb-1">Node QR Count</div><div className="text-3xl font-black">{statistics?.totalLocations || 0}</div></Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card className="lg:col-span-2 rounded-[2.5rem] shadow-sm border-gray-100 overflow-hidden">
                        <Tabs className="px-8 pt-4 pb-8" defaultActiveKey="linear" items={[
                            { key: 'linear', label: 'LINEAR BARCODES', children: <Table columns={barcodeColumns} dataSource={generatedBarcodes} rowKey="productId" pagination={{ pageSize: 5 }} /> },
                            { key: 'matrix', label: 'MATRIX QR CODES', children: <Empty description="Generate location QR codes in settings" /> }
                        ]} />
                    </Card>

                    <div className="space-y-6">
                        <Card className="rounded-3xl shadow-sm border-none bg-indigo-900 text-white p-4">
                            <Title level={4} className="text-white mb-6 uppercase tracking-widest text-sm font-black">Fast Lookup</Title>
                            <Form form={lookupForm} layout="vertical" onFinish={handleLookup}>
                                <Form.Item name="barcode" rules={[{ required: true }]}>
                                    <Input prefix={<ScanOutlined />} placeholder="Scan or Type SKU/Barcode" className="h-14 rounded-2xl border-none bg-indigo-800 text-white placeholder:text-indigo-300" />
                                </Form.Item>
                                <Button type="primary" htmlType="submit" block size="large" className="h-14 rounded-2xl bg-white text-indigo-900 border-none font-bold hover:bg-slate-50">EXECUTE SEARCH</Button>
                            </Form>

                            {lookupResult && (
                                <div className="mt-8 p-6 bg-indigo-800 rounded-2xl animate-in slide-in-from-top-4 duration-500 text-left">
                                    <div className="text-xs font-black text-indigo-400 uppercase mb-1">Result Identified</div>
                                    <div className="text-xl font-black mb-4">{lookupResult.name}</div>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-xs"><span className="text-indigo-400">STATE</span><Tag color="green">IN STOCK</Tag></div>
                                        <div className="flex justify-between text-xs"><span className="text-indigo-400">ON HAND</span><span className="font-bold">{lookupResult.totalAvailable} units</span></div>
                                        <div className="flex justify-between text-xs"><span className="text-indigo-400">LOCATIONS</span><span className="font-bold">{lookupResult.locations?.length || 0} racks</span></div>
                                    </div>
                                </div>
                            )}
                        </Card>

                        <Card className="rounded-3xl shadow-sm border-slate-100">
                            <div className="text-center py-6">
                                <PrinterOutlined className="text-4xl text-slate-200 mb-4" />
                                <Title level={5} className="mt-0">Label Terminal</Title>
                                <p className="text-gray-400 text-xs px-6 font-medium">Connect industrial Zebra or Brother printers via the Local Agent for thermal dispatch printing.</p>
                                <Button ghost type="primary" disabled className="mt-4 rounded-xl">Terminal Offline</Button>
                            </div>
                        </Card>
                    </div>
                </div>

                <Modal title="Generate Optical ID" open={generateModalVisible} onCancel={() => setGenerateModalVisible(false)} onOk={() => generateForm.submit()} width={500} className="barcode-modal">
                    <Form form={generateForm} layout="vertical" onFinish={handleGenerateBarcode} className="pt-6">
                        <Form.Item name="productId" label="Select Product Asset" rules={[{ required: true }]}>
                            <Select showSearch placeholder="Search Catalog" className="h-12 rounded-xl">
                                {products.map(p => <Option key={p.id} value={p.id}>{p.name} ({p.sku})</Option>)}
                            </Select>
                        </Form.Item>
                        <div className="grid grid-cols-2 gap-4">
                            <Form.Item name="format" label="Symbology" initialValue="CODE128"><Select className="h-11 rounded-xl"><Option value="CODE128">CODE 128</Option><Option value="EAN13">EAN-13</Option><Option value="UPC">UPC-A</Option></Select></Form.Item>
                            <Form.Item name="width" label="Pixel Width" initialValue={2}><InputNumber className="w-full h-11 rounded-xl" min={1} max={5} /></Form.Item>
                        </div>
                    </Form>
                </Modal>
            </div>
        </MainLayout>
    );
}
