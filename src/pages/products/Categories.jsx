import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Input, Card, Modal, Form, Space, Tag, message, Typography } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, AppstoreOutlined, ReloadOutlined, SettingOutlined } from '@ant-design/icons';
import { MainLayout } from '../../components/layout/MainLayout';
import { useAuthStore } from '../../store/authStore';
import { API_BASE_URL } from '../../lib/constants';

const { Search } = Input;
const { Title, Text } = Typography;

export default function Categories() {
    const { token } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [form] = Form.useForm();

    const fetchCategories = useCallback(async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_BASE_URL}/brands`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCategories(Array.isArray(data) ? data : (data.brands || []));
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (token) fetchCategories();
    }, [token, fetchCategories]);

    const handleSubmit = async (values) => {
        try {
            const url = selectedCategory ? `${API_BASE_URL}/brands/${selectedCategory.id}` : `${API_BASE_URL}/brands`;
            const method = selectedCategory ? 'PUT' : 'POST';
            const payload = selectedCategory ? values : { ...values, code: values.name.substring(0, 3).toUpperCase() + '-' + Date.now().toString().slice(-4) };

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                message.success(selectedCategory ? 'Category taxonomy updated' : 'New product category established');
                setModalOpen(false);
                fetchCategories();
            }
        } catch (err) {
            message.error('Taxonomy update failed');
        }
    };

    const columns = [
        { title: 'Taxon Code', dataIndex: 'code', key: 'code', render: (v) => <Tag color="purple" className="font-black border-none text-[10px] uppercase">{v}</Tag> },
        { title: 'Nomenclature', dataIndex: 'name', key: 'name', render: (v) => <span className="font-bold text-slate-800">{v}</span> },
        { title: 'Description', dataIndex: 'description', key: 'desc', ellipsis: true },
        { title: 'Asset Count', dataIndex: ['_count', 'products'], key: 'count', render: (v) => <Tag color={v > 0 ? 'green' : 'default'} className="rounded-full">{v || 0} ITEMS</Tag> },
        {
            title: 'Action',
            key: 'act',
            render: (_, r) => (
                <Space>
                    <Button type="text" icon={<EditOutlined className="text-purple-500" />} onClick={() => { setSelectedCategory(r); form.setFieldsValue(r); setModalOpen(true); }} />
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
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Asset Taxonomy</h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-widest leading-loose">Hierarchical classification and categorization of warehouse inventory</p>
                    </div>
                    <Button type="primary" icon={<PlusOutlined />} size="large" className="h-14 px-8 rounded-2xl bg-purple-600 border-purple-600 shadow-2xl shadow-purple-100 font-bold" onClick={() => { setSelectedCategory(null); form.resetFields(); setModalOpen(true); }}>
                        Assign Category
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-slate-400 uppercase mb-1">Taxon Groups</div><div className="text-3xl font-black">{categories.length}</div></Card>
                    <Card className="rounded-3xl border-none shadow-sm"><div className="text-[10px] font-black text-purple-500 uppercase mb-1">Active Assets</div><div className="text-3xl font-black">{categories.reduce((s, c) => s + (c._count?.products || 0), 0)}</div></Card>
                </div>

                <Card className="rounded-[2.5rem] shadow-sm border-gray-100 overflow-hidden">
                    <div className="p-8">
                        <div className="mb-8 flex items-center justify-between">
                            <Search placeholder="Identity Search (Code, Namespace)..." className="max-w-md h-12 shadow-sm rounded-xl" prefix={<SearchOutlined />} />
                            <Button icon={<ReloadOutlined />} onClick={fetchCategories} />
                        </div>
                        <Table columns={columns} dataSource={categories} rowKey="id" loading={loading} />
                    </div>
                </Card>

                <Modal title={selectedCategory ? "Calibrate Category" : "Establish New Category"} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} width={500} className="cat-modal">
                    <Form form={form} layout="vertical" onFinish={handleSubmit} className="pt-6">
                        <Form.Item label="Category Nomenclature" name="name" rules={[{ required: true }]}><Input placeholder="Electronics & Peripherals" className="h-12 rounded-xl" /></Form.Item>
                        <Form.Item label="Operational Description" name="description"><Input.TextArea rows={4} placeholder="Definition of assets within this taxon..." className="rounded-2xl" /></Form.Item>
                    </Form>
                </Modal>
            </div>
        </MainLayout>
    );
}
