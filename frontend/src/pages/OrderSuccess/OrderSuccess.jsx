// import React from 'react';
// import { Lable, WrapperInfo, WrapperContainer, WrapperValue, WrapperItemOrder, WrapperItemOrderInfo } from './style';
// import Loading from '../../components/LoadingComponent/Loading';
// import { useLocation, useNavigate } from 'react-router-dom';
// import { orderContant } from '../../contant';
// import imag from '../../assets/images/ip16plus.webp';
// import { Button } from 'antd';

// const OrderSuccess = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { state } = location;

//   const convertPrice = (price) => {
//     if (price === undefined || price === null) {
//       return '0 VND';
//     }
//     return `${price.toLocaleString()} VND`;
//   };

//   // const sampleOrder = {
//   //   delivery: 'fast',
//   //   payment: 'later_money',
//   //   orders: [
//   //     {
//   //       name: 'Iphone 15',
//   //       price: 900,
//   //       amount: 2,
//   //       image: imag,
//   //     },
//   //     {
//   //       name: 'Samsung Galaxy S21',
//   //       price: 750,
//   //       amount: 1,
//   //       image: imag,
//   //     },
//   //   ],
//   //   totalPriceMemo: 2400,
//   // };

//   const orderData = state || sampleOrder;

//   const handleNavigateToMyOrder = () => {
//     navigate('/my-order');
//   };

//   return (
//     <div style={{ background: '#f5f5fa', width: '100%', height: '100vh' }}>
//       <Loading isLoading={false}>
//         <div style={{ height: '100%', width: '1270px', margin: '0 auto' }}>
//           <h3>Đơn hàng đặt thành công</h3>
//           <div style={{ display: 'flex', justifyContent: 'center' }}>
//             <WrapperContainer>
//               <WrapperInfo>
//                 <div>
//                   <Lable>Phương thức giao hàng</Lable>
//                   <WrapperValue>
//                     <span style={{ color: '#ea8500', fontWeight: 'bold' }}>
//                       {orderContant.delivery[orderData.delivery]}
//                     </span>{' '}
//                     Giao hàng tiết kiệm
//                   </WrapperValue>
//                 </div>
//               </WrapperInfo>
//               <WrapperInfo>
//                 <div>
//                   <Lable>Phương thức thanh toán</Lable>
//                   <WrapperValue>{orderContant.payment[orderData.payment]}</WrapperValue>
//                 </div>
//               </WrapperInfo>
//               <WrapperItemOrderInfo>
//                 {orderData.orders.map((order) => (
//                   <WrapperItemOrder key={order.name}>
//                     <div style={{ width: '500px', display: 'flex', alignItems: 'center', gap: 4 }}>
//                       <img
//                         src={order.image}
//                         alt={order.name}
//                         style={{ width: '77px', height: '79px', objectFit: 'cover' }}
//                       />
//                       <div
//                         style={{
//                           width: 260,
//                           overflow: 'hidden',
//                           textOverflow: 'ellipsis',
//                           whiteSpace: 'nowrap',
//                           fontSize: '17px',
//                         }}
//                       >
//                         {order.name}
//                       </div>
//                     </div>
//                     <div
//                       style={{
//                         flex: 1,
//                         display: 'flex',
//                         flexDirection: 'column',
//                         alignItems: 'center',
//                         gap: '10px',
//                       }}
//                     >
//                       <span>
//                         <span style={{ fontSize: '17px', color: '#242424' }}>Giá tiền: {convertPrice(order.price)}</span>
//                       </span>
//                       <span>
//                         <span style={{ fontSize: '17px', color: '#242424' }}>Số lượng: {order.amount}</span>
//                       </span>
//                     </div>
//                   </WrapperItemOrder>
//                 ))}
//               </WrapperItemOrderInfo>
//               <div
//                 style={{
//                   display: 'flex',
//                   flexDirection: 'column',
//                   alignItems: 'center',
//                   width: '100%',
//                   marginTop: '10px',
//                 }}
//               >
//                 <div style={{ fontSize: '22px', color: 'red' }}>
//                   Tổng tiền: {convertPrice(orderData.totalPriceMemo)}
//                 </div>
//                 <Button type="primary" onClick={handleNavigateToMyOrder} style={{ marginTop: '20px' }}>
//                   Đơn hàng của tôi
//                 </Button>
//               </div>
//             </WrapperContainer>
//           </div>
//         </div>
//       </Loading>
//     </div>
//   );
// };

// export default OrderSuccess;