// import { Button, Form, Select, Space, Input, Upload } from 'antd';
// import { PlusOutlined, DeleteOutlined, EditOutlined, SearchOutlined } from '@ant-design/icons';
// import React, { useRef, useState } from 'react';
// import { WrapperHeader, WrapperUploadFile } from './style';
// import TableComponent from '../TableComponent/TableComponent';
// import Loading from '../../components/LoadingComponent/Loading';
// import DrawerComponent from '../Drawer/DrawerComponent';
// import ModalComponent from '../ModalComponent/ModalComponent';

// const AdminProduct = () => {
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [rowSelected, setRowSelected] = useState('');
//   const [isOpenDrawer, setIsOpenDrawer] = useState(false);
//   const [isLoadingUpdate, setIsLoadingUpdate] = useState(false);
//   const [isModalOpenDelete, setIsModalOpenDelete] = useState(false);
//   const searchInput = useRef(null);

//   const inittial = () => ({
//     name: '',
//     price: '',
//     description: '',
//     rating: '',
//     image: '',
//     type: '',
//     countInStock: '',
//     newType: '',
//     discount: '',
//   });

//   const [stateProduct, setStateProduct] = useState(inittial());
//   const [stateProductDetails, setStateProductDetails] = useState(inittial());
//   const [form] = Form.useForm();

//   const sampleProducts = [
//     {
//       _id: '1',
//       name: 'Iphone 15',
//       price: 900,
//       rating: 4.5,
//       type: 'Electronics',
//       countInStock: 10,
//       discount: 10,
//     },
//     {
//       _id: '2',
//       name: 'Samsung Galaxy S21',
//       price: 750,
//       rating: 4.0,
//       type: 'Electronics',
//       countInStock: 5,
//       discount: 5,
//     },
//   ];

//   const handleDetailsProduct = () => {
//     setIsOpenDrawer(true);
//   };

//   const handleDelteManyProducts = (ids) => {
//     console.log('Delete many products:', ids);
//   };

//   const handleCancelDelete = () => {
//     setIsModalOpenDelete(false);
//   };

//   const handleDeleteProduct = () => {
//     console.log('Delete product:', rowSelected);
//   };

//   const handleCancel = () => {
//     setIsModalOpen(false);
//     setStateProduct(inittial());
//     form.resetFields();
//   };

//   const onFinish = () => {
//     console.log('Submit product:', stateProduct);
//   };

//   const handleOnchange = (e) => {
//     setStateProduct({
//       ...stateProduct,
//       [e.target.name]: e.target.value,
//     });
//   };

//   const handleOnchangeDetails = (e) => {
//     setStateProductDetails({
//       ...stateProductDetails,
//       [e.target.name]: e.target.value,
//     });
//   };

//   const getBase64 = (file) => {
//     return new Promise((resolve, reject) => {
//       const reader = new FileReader();
//       reader.readAsDataURL(file);
//       reader.onload = () => resolve(reader.result);
//       reader.onerror = (error) => reject(error);
//     });
//   };

//   const handleOnchangeAvatar = async ({ fileList }) => {
//     const file = fileList[0];
//     if (!file.url && !file.preview) {
//       file.preview = await getBase64(file.originFileObj);
//     }
//     setStateProduct({
//       ...stateProduct,
//       image: file.preview,
//     });
//   };

//   const handleOnchangeAvatarDetails = async ({ fileList }) => {
//     const file = fileList[0];
//     if (!file.url && !file.preview) {
//       file.preview = await getBase64(file.originFileObj);
//     }
//     setStateProductDetails({
//       ...stateProductDetails,
//       image: file.preview,
//     });
//   };

//   const handleChangeSelect = (value) => {
//     setStateProduct({
//       ...stateProduct,
//       type: value,
//     });
//   };

//   const renderAction = () => {
//     return (
//       <div style={{ display: 'flex', flexDirection: 'row' }}>
//         <div style={{ marginLeft: '0px' }}>
//           <EditOutlined style={{ color: 'black', fontSize: '20px', cursor: 'pointer' }} onClick={handleDetailsProduct} />
//         </div>
//         <div style={{ marginLeft: '15px' }}>
//           <DeleteOutlined style={{ color: 'red', fontSize: '20px', cursor: 'pointer' }} onClick={() => setIsModalOpenDelete(true)} />
//         </div>
//       </div>
//     );
//   };

//   const handleSearch = (selectedKeys, confirm, dataIndex) => {
//     confirm();
//   };

//   const handleReset = (clearFilters) => {
//     clearFilters();
//   };

//   const getColumnSearchProps = (dataIndex) => ({
//     filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
//       <div
//         style={{
//           padding: 8,
//         }}
//         onKeyDown={(e) => e.stopPropagation()}
//       >
//         <Input
//           ref={searchInput}
//           placeholder={`Search ${dataIndex}`}
//           value={selectedKeys[0]}
//           onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
//           onPressEnter={() => handleSearch(selectedKeys, confirm, dataIndex)}
//           style={{
//             marginBottom: 8,
//             display: 'block',
//           }}
//         />
//         <Space>
//           <Button
//             type="primary"
//             onClick={() => handleSearch(selectedKeys, confirm, dataIndex)}
//             icon={<SearchOutlined />}
//             size="small"
//             style={{
//               width: 90,
//             }}
//           >
//             Search
//           </Button>
//           <Button
//             onClick={() => clearFilters && handleReset(clearFilters)}
//             size="small"
//             style={{
//               width: 90,
//             }}
//           >
//             Reset
//           </Button>
//         </Space>
//       </div>
//     ),
//     filterIcon: (filtered) => (
//       <SearchOutlined
//         style={{
//           color: filtered ? '#1890ff' : undefined,
//         }}
//       />
//     ),
//     onFilter: (value, record) =>
//       record[dataIndex].toString().toLowerCase().includes(value.toLowerCase()),
//     onFilterDropdownOpenChange: (visible) => {
//       if (visible) {
//         setTimeout(() => searchInput.current?.select(), 100);
//       }
//     },
//   });

//   const columns = [
//     {
//       title: 'Name',
//       dataIndex: 'name',
//       sorter: (a, b) => a.name.length - b.name.length,
//       ...getColumnSearchProps('name'),
//     },
//     {
//       title: 'Price',
//       dataIndex: 'price',
//       sorter: (a, b) => a.price - b.price,
//       filters: [
//         {
//           text: '>= 50',
//           value: '>=',
//         },
//         {
//           text: '<= 50',
//           value: '<=',
//         },
//       ],
//       onFilter: (value, record) => {
//         if (value === '>=') {
//           return record.price >= 50;
//         }
//         return record.price <= 50;
//       },
//     },
//     {
//       title: 'Rating',
//       dataIndex: 'rating',
//       sorter: (a, b) => a.rating - b.rating,
//       filters: [
//         {
//           text: '>= 3',
//           value: '>=',
//         },
//         {
//           text: '<= 3',
//           value: '<=',
//         },
//       ],
//       onFilter: (value, record) => {
//         if (value === '>=') {
//           return Number(record.rating) >= 3;
//         }
//         return Number(record.rating) <= 3;
//       },
//     },
//     {
//       title: 'Type',
//       dataIndex: 'type',
//     },
//     {
//       title: 'Action',
//       dataIndex: 'action',
//       render: renderAction,
//     },
//   ];

//   const dataTable = sampleProducts.map((product) => {
//     return { ...product, key: product._id };
//   });

//   return (
//     <div>
//       <WrapperHeader> Quản lý sản phẩm </WrapperHeader>
//       <div style={{ marginTop: '10px' }}>
//         <Button style={{ height: '130px', width: '130px', borderRadius: '6px', borderStyle: 'dashed' }} onClick={() => setIsModalOpen(true)}>
//           <PlusOutlined style={{ fontSize: '50px' }} />
//         </Button>
//       </div>
//       <div style={{ marginTop: '20px' }}>
//         <TableComponent
//           handleDelteMany={handleDelteManyProducts}
//           columns={columns}
//           isLoading={false}
//           data={dataTable}
//           onRow={(record, rowIndex) => {
//             return {
//               onClick: (event) => {
//                 setRowSelected(record._id);
//               },
//             };
//           }}
//         />
//       </div>
//       <ModalComponent forceRender title="Tạo sản phẩm" open={isModalOpen} onCancel={handleCancel} footer={null}>
//         <Loading isLoading={false}>
//           <Form
//             name="basic"
//             labelCol={{ span: 6 }}
//             wrapperCol={{ span: 18 }}
//             onFinish={onFinish}
//             autoComplete="on"
//             form={form}
//           >
//             <Form.Item
//               label="Name"
//               name="name"
//               rules={[{ required: true, message: 'Please input your name!' }]}
//             >
//               <Input value={stateProduct['name']} onChange={handleOnchange} name="name" />
//             </Form.Item>

//             <Form.Item
//               label="Type"
//               name="type"
//               rules={[{ required: true, message: 'Please input your type!' }]}
//             >
//               <Select
//                 name="type"
//                 value={stateProduct.type}
//                 onChange={handleChangeSelect}
//                 options={[
//                   { value: 'Electronics', label: 'Electronics' },
//                   { value: 'Clothing', label: 'Clothing' },
//                   { value: 'add_type', label: 'Add new type' },
//                 ]}
//               />
//             </Form.Item>
//             {stateProduct.type === 'add_type' && (
//               <Form.Item
//                 label="New type"
//                 name="newType"
//                 rules={[{ required: true, message: 'Please input your type!' }]}
//               >
//                 <Input value={stateProduct.newType} onChange={handleOnchange} name="newType" />
//               </Form.Item>
//             )}
//             <Form.Item
//               label="Count inStock"
//               name="countInStock"
//               rules={[{ required: true, message: 'Please input your count inStock!' }]}
//             >
//               <Input value={stateProduct.countInStock} onChange={handleOnchange} name="countInStock" />
//             </Form.Item>
//             <Form.Item
//               label="Price"
//               name="price"
//               rules={[{ required: true, message: 'Please input your count price!' }]}
//             >
//               <Input value={stateProduct.price} onChange={handleOnchange} name="price" />
//             </Form.Item>
//             <Form.Item
//               label="Description"
//               name="description"
//               rules={[{ required: true, message: 'Please input your count description!' }]}
//             >
//               <Input value={stateProduct.description} onChange={handleOnchange} name="description" />
//             </Form.Item>
//             <Form.Item
//               label="Rating"
//               name="rating"
//               rules={[{ required: true, message: 'Please input your count rating!' }]}
//             >
//               <Input value={stateProduct.rating} onChange={handleOnchange} name="rating" />
//             </Form.Item>
//             <Form.Item
//               label="Discount"
//               name="discount"
//               rules={[{ required: true, message: 'Please input your discount of product!' }]}
//             >
//               <Input value={stateProduct.discount} onChange={handleOnchange} name="discount" />
//             </Form.Item>
//             <Form.Item
//               label="Image"
//               name="image"
//               rules={[{ required: true, message: 'Please input your count image!' }]}
//             >
//               <WrapperUploadFile onChange={handleOnchangeAvatar} maxCount={1}>
//                 <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
//                   <Button style={{ alignSelf: 'flex-start' }}>Select File</Button>
//                   <div
//                     style={{
//                       margin: '0px 0px 0px 30px',
//                       height: '100px',
//                       width: '100px',
//                       borderRadius: '50%',
//                       borderStyle: 'dashed',
//                       borderWidth: '1px',
//                       boxShadow: '1px 3px 2px 2px #ccc',
//                     }}
//                   >
//                     {stateProduct?.image && (
//                       <img
//                         src={stateProduct?.image}
//                         style={{
//                           height: '90px',
//                           width: '90px',
//                           borderRadius: '50%',
//                           objectFit: 'cover',
//                           marginLeft: '5px',
//                           marginTop: '5px',
//                         }}
//                         alt="avatar"
//                       />
//                     )}
//                   </div>
//                 </div>
//               </WrapperUploadFile>
//             </Form.Item>
//             <Form.Item wrapperCol={{ offset: 19, span: 16 }}>
//               <Button type="primary" htmlType="submit">
//                 Submit
//               </Button>
//             </Form.Item>
//           </Form>
//         </Loading>
//       </ModalComponent>
//       <DrawerComponent title="Chi tiết sản phẩm" isOpen={isOpenDrawer} onClose={() => setIsOpenDrawer(false)} width="30%">
//         <Loading isLoading={isLoadingUpdate}>
//           <Form
//             name="basic"
//             labelCol={{ span: 6 }}
//             wrapperCol={{ span: 16 }}
//             onFinish={() => console.log('Update product:', stateProductDetails)}
//             autoComplete="on"
//             form={form}
//           >
//             <Form.Item
//               label="Name"
//               name="name"
//               rules={[{ required: true, message: 'Please input your name!' }]}
//             >
//               <Input value={stateProductDetails['name']} onChange={handleOnchangeDetails} name="name" />
//             </Form.Item>

//             <Form.Item
//               label="Type"
//               name="type"
//               rules={[{ required: true, message: 'Please input your type!' }]}
//             >
//               <Input value={stateProductDetails['type']} onChange={handleOnchangeDetails} name="type" />
//             </Form.Item>
//             <Form.Item
//               label="CountInStock"
//               name="countInStock"
//               rules={[{ required: true, message: 'Please input your count inStock!' }]}
//             >
//               <Input value={stateProductDetails.countInStock} onChange={handleOnchangeDetails} name="countInStock" />
//             </Form.Item>
//             <Form.Item
//               label="Price"
//               name="price"
//               rules={[{ required: true, message: 'Please input your count price!' }]}
//             >
//               <Input value={stateProductDetails.price} onChange={handleOnchangeDetails} name="price" />
//             </Form.Item>
//             <Form.Item
//               label="Description"
//               name="description"
//               rules={[{ required: true, message: 'Please input your count description!' }]}
//             >
//               <Input value={stateProductDetails.description} onChange={handleOnchangeDetails} name="description" />
//             </Form.Item>
//             <Form.Item
//               label="Rating"
//               name="rating"
//               rules={[{ required: true, message: 'Please input your count rating!' }]}
//             >
//               <Input value={stateProductDetails.rating} onChange={handleOnchangeDetails} name="rating" />
//             </Form.Item>
//             <Form.Item
//               label="Discount"
//               name="discount"
//               rules={[{ required: true, message: 'Please input your discount of product!' }]}
//             >
//               <Input value={stateProductDetails.discount} onChange={handleOnchangeDetails} name="discount" />
//             </Form.Item>
//             <Form.Item
//               label="Image"
//               name="image"
//               rules={[{ required: true, message: 'Please input your count image!' }]}
//             >
//               <WrapperUploadFile onChange={handleOnchangeAvatarDetails} maxCount={1}>
//                 <Button>Select File</Button>
//                 {stateProductDetails?.image && (
//                   <img
//                     src={stateProductDetails?.image}
//                     style={{
//                       height: '60px',
//                       width: '60px',
//                       borderRadius: '50%',
//                       objectFit: 'cover',
//                       marginLeft: '10px',
//                     }}
//                     alt="avatar"
//                   />
//                 )}
//               </WrapperUploadFile>
//             </Form.Item>
//             <Form.Item wrapperCol={{ offset: 20, span: 16 }}>
//               <Button type="primary" htmlType="submit">
//                 Apply
//               </Button>
//             </Form.Item>
//           </Form>
//         </Loading>
//       </DrawerComponent>
//       <ModalComponent title="Xóa sản phẩm" open={isModalOpenDelete} onCancel={handleCancelDelete} onOk={handleDeleteProduct}>
//         <Loading isLoading={false}>
//           <div>Bạn có chắc xóa sản phẩm này không?</div>
//         </Loading>
//       </ModalComponent>
//     </div>
//   );
// };

// export default AdminProduct;