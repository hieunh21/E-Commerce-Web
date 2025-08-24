// import React from "react";
// import { useNavigate } from "react-router-dom";

// const TypeProduct = ({name, active = false}) => {
//   const navigate = useNavigate();
//   // Chuẩn hóa tên hiển thị 
//   const displayName = name === "Iphone" ? "iPhone" : name;
  
//   const handleTypeClick = () => {
//     if (name === "Iphone") {
//       navigate(`/type/iPhone`);
//     } else {
//       navigate(`/type/${name}`);
//     }
//   };
  
//   return (
//     <div 
//       style={{
//         padding: '0 10px',
//         fontWeight: active ? 'bold' : 'normal',
//         color: active ? '#1890ff' : 'inherit',
//         cursor: 'pointer'
//       }}
//       onClick={handleTypeClick}
//     >
//       {displayName}
//     </div>
//   );
// }

// export default TypeProduct;