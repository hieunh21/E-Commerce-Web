import { orderContant } from "./contant";
import axios from 'axios';
import { jwtDecode } from "jwt-decode";

export const isJsonString = (data) => {
    try{
        JSON.parse(data)
    }catch (error) {
        return false
    }
    return true
}

// Tạo axios instance với token JWT
export const createAxiosJwtInstance = (accessToken) => {
  const axiosJWT = axios.create();
  
  axiosJWT.interceptors.request.use(
    async (config) => {
      let currentDate = new Date();
      const decodedToken = jwtDecode(accessToken);
      
      // Kiểm tra xem token đã hết hạn chưa
      if (decodedToken.exp * 1000 < currentDate.getTime()) {
        // Nếu token hết hạn, có thể thực hiện refresh token ở đây
        // Hiện tại chỉ đặt header với token hiện có
        console.warn("Token has expired, should refresh");
      }
      
      // Đặt Authorization header với token
      config.headers["Authorization"] = `Bearer ${accessToken}`;
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );
  
  return axiosJWT;
};

export const getBase64 = (file) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = (error) => reject(error);
    });


export function getItem(label, key, icon, children, type) {
    return {
        key,
        icon,
        children,
        label,
        type,
    };
}

export const renderOptions = (arr) => {
    let results = []
    if(arr) {
        results = arr?.map((opt) => {
            return {
                value: opt,
                label: opt
            }
        })
    }
    results.push({
        label: 'Thêm type',
        value: 'add_type'
    })
    return results
}

export const convertPrice = (price) => {
    try {
        // Use Intl.NumberFormat with vi-VN locale to add dots between thousands
        const formatter = new Intl.NumberFormat('vi-VN');
        const result = formatter.format(price);
        return `${result} VNĐ`;
    } catch (error) {
        return '0 VNĐ';
    }
}

export const initFacebookSDK = () => {
    if (window.FB) {
      window.FB.XFBML.parse();
    }
    let locale = "vi_VN";
    window.fbAsyncInit = function () {
      window.FB.init({
        appId: process.env.REACT_APP_FB_ID,// You App ID
        cookie: true, // enable cookies to allow the server to access
        // the session
        xfbml: true, // parse social plugins on this page
        version: "v2.1" // use version 2.1
      });
    };
    // Load the SDK asynchronously
    (function (d, s, id) {
      var js,
        fjs = d.getElementsByTagName(s)[0];
      if (d.getElementById(id)) return;
      js = d.createElement(s);
      js.id = id;
      js.src = `//connect.facebook.net/${locale}/sdk.js`;
      fjs.parentNode.insertBefore(js, fjs);
    })(document, "script", "facebook-jssdk");
  };

  export const convertDataChart = (data, type) => {
    try {
        const object = {}
        Array.isArray(data) && data.forEach((opt) => {
            if(!object[opt[type]]) {
                object[opt[type]] = 1
            } else {
                object[opt[type]]+=1
                console.log('c;getBase64', object[opt[type]], typeof(object[opt[type]]))
            }
        })
        const results = Array.isArray(Object.keys(object)) && Object.keys(object).map((item) => {
            return {
                name: orderContant.payment[item],
                value: object[item]
            }
        })
        return results
    }catch(e) {
        return []
    }
  }

/**
 * Định dạng URL hình ảnh để hiển thị đúng
 * @param {string} imageUrl - URL của hình ảnh
 * @returns {string} URL đã định dạng
 */
export const formatImageUrl = (imageUrl) => {
  if (!imageUrl) return 'https://via.placeholder.com/300x300?text=No+Image';
  
  // Nếu là URL Cloudinary
  if (imageUrl && imageUrl.includes('cloudinary.com')) {
    return imageUrl;
  }
  
  // Nếu đã có đường dẫn đầy đủ http/https
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }
  
  // Nếu là đường dẫn backend API
  if (imageUrl.startsWith('/api/')) {
    return `${process.env.REACT_APP_API_URL || 'http://localhost:3001'}${imageUrl}`;
  }
  
  // Nếu chỉ là tên file
  return `${process.env.REACT_APP_API_URL || 'http://localhost:3001'}/api/images/${imageUrl}`;
};