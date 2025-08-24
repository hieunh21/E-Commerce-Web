// import { Button, Space } from 'antd';
// import React from 'react';
// import { WrapperHeader } from './style';
// import TableComponent from '../TableComponent/TableComponent';
// import InputComponent from '../InputComponent/InputComponent';
// import { convertPrice } from '../../utils';
// import { useSelector } from 'react-redux';
// import { orderContant } from '../../contant';
// import { SearchOutlined } from '@ant-design/icons';

// const OrderAdmin = () => {
//   const user = useSelector((state) => state?.user);

//   const sampleOrders = [
//     {
//       _id: '1',
//       shippingAddress: {
//         fullName: 'Nguyen Van A',
//         phone: '0123456789',
//         address: '567 Hanoi',
//       },
//       paymentMethod: 'later_money',
//       isPaid: false,
//       isDelivered: false,
//       totalPrice: 1650,
//     },
//     {
//       _id: '2',
//       shippingAddress: {
//         fullName: 'Nguyen Van B',
//         phone: '0123494594',
//         address: '123 Hanoi',
//       },
//       paymentMethod: 'later_money',
//       isPaid: false,
//       isDelivered: false,
//       totalPrice: 2879,
//     },
//   ];

//   const getColumnSearchProps = (dataIndex) => ({
//     filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
//       <div
//         style={{
//           padding: 8,
//         }}
//         onKeyDown={(e) => e.stopPropagation()}
//       >
//         <InputComponent
//           placeholder={`Search ${dataIndex}`}
//           value={selectedKeys[0]}
//           onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
//           style={{
//             marginBottom: 8,
//             display: 'block',
//           }}
//         />
//         <Space>
//           <Button
//             type="primary"
//             icon={<SearchOutlined />}
//             size="small"
//             style={{
//               width: 90,
//             }}
//           >
//             Search
//           </Button>
//           <Button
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
//       }
//     },
//   });

//   const columns = [
//     {
//       title: 'User name',
//       dataIndex: 'userName',
//       sorter: (a, b) => a.userName.length - b.userName.length,
//       ...getColumnSearchProps('userName'),
//     },
//     {
//       title: 'Phone',
//       dataIndex: 'phone',
//       sorter: (a, b) => a.phone.length - b.phone.length,
//       ...getColumnSearchProps('phone'),
//     },
//     {
//       title: 'Address',
//       dataIndex: 'address',
//       sorter: (a, b) => a.address.length - b.address.length,
//       ...getColumnSearchProps('address'),
//     },
//     {
//       title: 'Paided',
//       dataIndex: 'isPaid',
//       sorter: (a, b) => a.isPaid.length - b.isPaid.length,
//       ...getColumnSearchProps('isPaid'),
//     },
//     {
//       title: 'Shipped',
//       dataIndex: 'isDelivered',
//       sorter: (a, b) => a.isDelivered.length - b.isDelivered.length,
//       ...getColumnSearchProps('isDelivered'),
//     },
//     {
//       title: 'Payment method',
//       dataIndex: 'paymentMethod',
//       sorter: (a, b) => a.paymentMethod.length - b.paymentMethod.length,
//       ...getColumnSearchProps('paymentMethod'),
//     },
//     {
//       title: 'Total price',
//       dataIndex: 'totalPrice',
//       sorter: (a, b) => a.totalPrice.length - b.totalPrice.length,
//       ...getColumnSearchProps('totalPrice'),
//     },
//   ];

//   const dataTable = sampleOrders.map((order) => {
//     return {
//       ...order,
//       key: order._id,
//       userName: order?.shippingAddress?.fullName,
//       phone: order?.shippingAddress?.phone,
//       address: order?.shippingAddress?.address,
//       paymentMethod: orderContant.payment[order?.paymentMethod],
//       isPaid: order?.isPaid ? 'TRUE' : 'FALSE',
//       isDelivered: order?.isDelivered ? 'TRUE' : 'FALSE',
//       totalPrice: convertPrice(order?.totalPrice),
//     };
//   });

//   const handleExportExcel = () => {
//     console.log('Export Excel');
//   };

//   return (
//     <div>
//       <WrapperHeader>Quản lý đơn hàng</WrapperHeader>
//       <div style={{ marginTop: '20px' }}>
//         <Button type="primary" onClick={handleExportExcel} style={{ marginBottom: '20px' }}>
//           Export Excel
//         </Button>
//         <TableComponent columns={columns} isLoading={false} data={dataTable} />
//       </div>
//     </div>
//   );
// };

// export default OrderAdmin;