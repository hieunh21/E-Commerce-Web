// import { Button, Form, Select, Space, Input, Upload } from 'antd';
// import { PlusOutlined, DeleteOutlined, EditOutlined, SearchOutlined } from '@ant-design/icons';
// import React, { useRef, useState } from 'react';
// import { WrapperHeader, WrapperUploadFile } from './style';
// import TableComponent from '../TableComponent/TableComponent';
// import Loading from '../../components/LoadingComponent/Loading';
// import DrawerComponent from '../Drawer/DrawerComponent';
// import ModalComponent from '../ModalComponent/ModalComponent';

// const AdminUser = () => {
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [rowSelected, setRowSelected] = useState('');
//   const [isOpenDrawer, setIsOpenDrawer] = useState(false);
//   const [isLoadingUpdate, setIsLoadingUpdate] = useState(false);
//   const [isModalOpenDelete, setIsModalOpenDelete] = useState(false);
//   const searchInput = useRef(null);
//   const [form] = Form.useForm();

//   const inittial = () => ({
//     name: '',
//     email: '',
//     phone: '',
//     isAdmin: true,
//     address: '',
//     avatar: '',
//   });

//   const [stateUser, setStateUser] = useState(inittial());
//   const [stateUserDetails, setStateUserDetails] = useState(inittial());

//   // const sampleUsers = [
//   //   {
//   //     _id: '1',
//   //     name: 'Nguyen Van A',
//   //     email: 'nguyenvana@example.com',
//   //     phone: '0123456789',
//   //     isAdmin: true,
//   //     address: '123 Main St, Hanoi',
//   //     avatar: 'https://via.placeholder.com/70',
//   //   },
//   //   {
//   //     _id: '2',
//   //     name: 'Tran Thi B',
//   //     email: 'tranthib@example.com',
//   //     phone: '0987654321',
//   //     isAdmin: false,
//   //     address: '456 Another St, Hanoi',
//   //     avatar: 'https://via.placeholder.com/70',
//   //   },
//   // ];

//   const handleDetailsUser = () => {
//     setIsOpenDrawer(true);
//   };

//   const handleDeleteManyUsers = (ids) => {
//     console.log('Delete many users:', ids);
//   };

//   const handleCancelDelete = () => {
//     setIsModalOpenDelete(false);
//   };

//   const handleDeleteUser = () => {
//     console.log('Delete user:', rowSelected);
//   };

//   const handleCancel = () => {
//     setIsModalOpen(false);
//     setStateUser(inittial());
//     form.resetFields();
//   };

//   const onFinish = () => {
//     console.log('Submit user:', stateUser);
//   };

//   const handleOnchange = (e) => {
//     setStateUser({
//       ...stateUser,
//       [e.target.name]: e.target.value,
//     });
//   };

//   const handleOnchangeDetails = (e) => {
//     setStateUserDetails({
//       ...stateUserDetails,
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
//     setStateUser({
//       ...stateUser,
//       avatar: file.preview,
//     });
//   };

//   const handleOnchangeAvatarDetails = async ({ fileList }) => {
//     const file = fileList[0];
//     if (!file.url && !file.preview) {
//       file.preview = await getBase64(file.originFileObj);
//     }
//     setStateUserDetails({
//       ...stateUserDetails,
//       avatar: file.preview,
//     });
//   };

//   const renderAction = () => {
//     return (
//       <div style={{ display: 'flex', flexDirection: 'row' }}>
//         <div style={{ marginLeft: '0px' }}>
//           <EditOutlined style={{ color: 'black', fontSize: '20px', cursor: 'pointer' }} onClick={handleDetailsUser} />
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
//       title: 'Email',
//       dataIndex: 'email',
//       sorter: (a, b) => a.email.length - b.email.length,
//       ...getColumnSearchProps('email'),
//     },
//     {
//       title: 'Address',
//       dataIndex: 'address',
//       sorter: (a, b) => a.address.length - b.address.length,
//       ...getColumnSearchProps('address'),
//     },
//     {
//       title: 'Admin',
//       dataIndex: 'isAdmin',
//       filters: [
//         {
//           text: 'True',
//           value: true,
//         },
//         {
//           text: 'False',
//           value: false,
//         },
//       ],
//     },
//     {
//       title: 'Phone',
//       dataIndex: 'phone',
//       sorter: (a, b) => a.phone - b.phone,
//       ...getColumnSearchProps('phone'),
//     },
//     {
//       title: 'Action',
//       dataIndex: 'action',
//       render: renderAction,
//     },
//   ];

//   const dataTable = sampleUsers.map((user) => {
//     return { ...user, key: user._id, isAdmin: user.isAdmin ? 'TRUE' : 'FALSE' };
//   });

//   return (
//     <div>
//       <WrapperHeader> Quản lý người dùng </WrapperHeader>
//       {/* <div style={{ marginTop: '10px' }}>
//         <Button style={{ height: '130px', width: '130px', borderRadius: '6px', borderStyle: 'dashed' }} onClick={() => setIsModalOpen(true)}>
//           <PlusOutlined style={{ fontSize: '50px' }} />
//         </Button>
//       </div> */}
//       <div style={{ marginTop: '20px' }}>
//         <TableComponent
//           handleDelteMany={handleDeleteManyUsers}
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
//       {/* <ModalComponent forceRender title="Tạo người dùng" open={isModalOpen} onCancel={handleCancel} footer={null}>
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
//               rules={[{ required: true, message: 'Please input name!' }]}
//             >
//               <Input value={stateUser['name']} onChange={handleOnchange} name="name" />
//             </Form.Item>

//             <Form.Item
//               label="Email"
//               name="email"
//               rules={[{ required: true, message: 'Please input your email!' }]}
//             >
//               <Input value={stateUser['email']} onChange={handleOnchange} name="email" />
//             </Form.Item>

//             <Form.Item
//               label="Phone"
//               name="phone"
//               rules={[{ required: true, message: 'Please input your phone!' }]}
//             >
//               <Input value={stateUser['phone']} onChange={handleOnchange} name="phone" />
//             </Form.Item>

//             <Form.Item
//               label="Address"
//               name="address"
//               rules={[{ required: true, message: 'Please input your address!' }]}
//             >
//               <Input value={stateUser['address']} onChange={handleOnchange} name="address" />
//             </Form.Item>

//             <Form.Item
//               label="Image"
//               name="image"
//               rules={[{ required: true, message: 'Please input your image!' }]}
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
//                     {stateUser?.avatar && (
//                       <img
//                         src={stateUser?.avatar}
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
//       </ModalComponent> */}
//       <DrawerComponent title="Chi tiết người dùng" isOpen={isOpenDrawer} onClose={() => setIsOpenDrawer(false)} width="30%">
//         <Loading isLoading={isLoadingUpdate}>
//           <Form
//             name="basic"
//             labelCol={{ span: 6 }}
//             wrapperCol={{ span: 16 }}
//             onFinish={() => console.log('Update user:', stateUserDetails)}
//             autoComplete="on"
//             form={form}
//           >
//             <Form.Item
//               label="Name"
//               name="name"
//               rules={[{ required: true, message: 'Please input your name!' }]}
//             >
//               <Input value={stateUserDetails['name']} onChange={handleOnchangeDetails} name="name" />
//             </Form.Item>

//             <Form.Item
//               label="Email"
//               name="email"
//               rules={[{ required: true, message: 'Please input your email!' }]}
//             >
//               <Input value={stateUserDetails['email']} onChange={handleOnchangeDetails} name="email" />
//             </Form.Item>

//             <Form.Item
//               label="Phone"
//               name="phone"
//               rules={[{ required: true, message: 'Please input your phone!' }]}
//             >
//               <Input value={stateUserDetails['phone']} onChange={handleOnchangeDetails} name="phone" />
//             </Form.Item>

//             <Form.Item
//               label="Address"
//               name="address"
//               rules={[{ required: true, message: 'Please input your address!' }]}
//             >
//               <Input value={stateUserDetails['address']} onChange={handleOnchangeDetails} name="address" />
//             </Form.Item>

//             <Form.Item
//               label="Avatar"
//               name="avatar"
//               rules={[{ required: true, message: 'Please input your avatar!' }]}
//             >
//               <WrapperUploadFile onChange={handleOnchangeAvatarDetails} maxCount={1}>
//                 <Button>Select File</Button>
//                 {stateUserDetails?.avatar && (
//                   <img
//                     src={stateUserDetails?.avatar}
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
//       <ModalComponent title="Xóa người dùng" open={isModalOpenDelete} onCancel={handleCancelDelete} onOk={handleDeleteUser}>
//         <Loading isLoading={false}>
//           <div>Bạn có chắc xóa người dùng này không?</div>
//         </Loading>
//       </ModalComponent>
//     </div>
//   );
// };

// export default AdminUser;