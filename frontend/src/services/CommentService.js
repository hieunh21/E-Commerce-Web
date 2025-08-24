import axios from 'axios';

export const getCommentsByProduct = async (productId) => {
    try {
        const response = await axios.get(`http://localhost:3001/api/comments/product/${productId}`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const createComment = async (data, token) => {
    try {
        if (!token) {
            throw new Error('Bạn cần đăng nhập để thêm bình luận');
        }
        
        const response = await axios.post('http://localhost:3001/api/comments', data, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const updateComment = async (commentId, data, token) => {
    try {
        if (!token) {
            throw new Error('Bạn cần đăng nhập để cập nhật bình luận');
        }
        
        const response = await axios.put(`http://localhost:3001/api/comments/${commentId}`, data, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const deleteComment = async (commentId, token) => {
    try {
        if (!token) {
            throw new Error('Bạn cần đăng nhập để xóa bình luận');
        }
        
        const response = await axios.delete(`http://localhost:3001/api/comments/${commentId}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        throw error;
    }
};

// Admin functions for comment management

export const getAllComments = async (token, page = 1, limit = 10) => {
    try {
        if (!token) {
            throw new Error('Bạn cần đăng nhập với quyền admin để xem tất cả bình luận');
        }
        
        const response = await axios.get(`http://localhost:3001/api/admin/comments`, {
            params: {
                page,
                limit
            },
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const searchComments = async (token, searchParams) => {
    try {
        if (!token) {
            throw new Error('Bạn cần đăng nhập với quyền admin để tìm kiếm bình luận');
        }
        
        const { keyword, productId, userId, startDate, endDate, page = 1, limit = 10 } = searchParams;
        
        // Make sure dates are correctly formatted as strings
        const params = {
            keyword,
            productId,
            userId,
            startDate: startDate ? String(startDate) : undefined,
            endDate: endDate ? String(endDate) : undefined,
            page,
            limit
        };
        
        const response = await axios.get(`http://localhost:3001/api/admin/comments/search`, {
            params,
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const adminDeleteComment = async (commentId, token) => {
    try {
        if (!token) {
            throw new Error('Bạn cần đăng nhập với quyền admin để xóa bình luận');
        }
        
        // Đảm bảo commentId là số nếu đang là chuỗi số
        const numericId = /^\d+$/.test(commentId) ? Number(commentId) : commentId;
        
        const response = await axios.delete(`http://localhost:3001/api/admin/comments/${numericId}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        return response.data;
    } catch (error) {
        // Trường hợp đặc biệt: Nếu lỗi 404 nhưng comment có thể đã bị xóa
        if (error.response?.status === 404) {
            // Trả về một đối tượng thành công giả để frontend hiển thị thông báo phù hợp
            return {
                status: 'OK',
                message: 'Comment đã được xóa'
            };
        }
        
        throw error;
    }
}; 