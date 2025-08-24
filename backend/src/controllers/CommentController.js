const Review = require('../models/ReviewModel');
const db = require('../config/db');

const CommentController = {
    async getCommentsByProduct(req, res) {
        try {
            const { productId } = req.params;
            
            if (!productId) {
                return res.status(400).json({
                    status: 'ERR',
                    message: 'Product ID is required'
                });
            }
            
            const comments = await Review.getByProductId(productId);
            
            // Chuyển đổi id thành _id để tương thích với frontend
            const formattedComments = comments.map(comment => ({
                _id: comment.id,
                productId: comment.product_id,
                userId: comment.user_id,
                userName: comment.user_name,
                content: comment.content,
                rating: comment.rating,
                createdAt: comment.created_at,
                updatedAt: comment.updated_at,
                avatar: comment.avatar
            }));
            
            return res.status(200).json({
                status: 'OK',
                data: formattedComments
            });
        } catch (error) {
            return res.status(500).json({
                status: 'ERR',
                message: error.message
            });
        }
    },
    
    // Cập nhật rating của sản phẩm dựa trên tất cả các đánh giá
    async updateProductRating(productId) {
        try {
            // Lấy rating trung bình từ tất cả các đánh giá của sản phẩm
            const ratingData = await Review.getAverageRating(productId);
            const averageRating = ratingData.averageRating || 0;
            
            // Làm tròn đến 1 chữ số thập phân
            const roundedRating = Math.round(averageRating * 10) / 10;
            
            // Cập nhật rating của sản phẩm
            await db.execute(
                'UPDATE products SET rating = ?, updated_at = NOW() WHERE id = ?',
                [roundedRating, productId]
            );
            
            return roundedRating;
        } catch (error) {
            throw error;
        }
    },
    
    async createComment(req, res) {
        try {
            const { productId, content, rating = 5 } = req.body;
            
            if (!req.user || !req.user.id || !req.user.name) {
                return res.status(401).json({
                    status: 'ERR',
                    message: 'User information is missing or invalid'
                });
            }
            
            const userId = req.user.id;
            const userName = req.user.name;

            if (!productId || !content) {
                return res.status(400).json({
                    status: 'ERR',
                    message: 'Product ID and content are required'
                });
            }
            
            // Kiểm tra xem sản phẩm có tồn tại không
            try {
                const [products] = await db.execute(
                    'SELECT * FROM products WHERE id = ?',
                    [productId]
                );
                
                if (!products || products.length === 0) {
                    return res.status(404).json({
                        status: 'ERR',
                        message: 'Product not found'
                    });
                }
            } catch (dbError) {
                return res.status(500).json({
                    status: 'ERR',
                    message: 'Failed to verify product: ' + dbError.message
                });
            }

            const commentId = await Review.create({
                productId,
                userId,
                userName,
                content,
                rating
            });
            
            // Cập nhật rating của sản phẩm
            const newRating = await this.updateProductRating(productId);

            // Tạo đối tượng phản hồi với _id thay vì id
            const newComment = {
                _id: commentId,
                productId,
                userId,
                userName,
                content,
                rating,
                createdAt: new Date()
            };

            return res.status(201).json({
                status: 'OK',
                data: newComment,
                message: 'Comment created successfully',
                newProductRating: newRating
            });
        } catch (error) {
            return res.status(500).json({
                status: 'ERR',
                message: error.message
            });
        }
    },
    
    async updateComment(req, res) {
        try {
            const { commentId } = req.params;
            const { content, rating } = req.body;
            const userId = req.user.id;
            
            if (!commentId || !content) {
                return res.status(400).json({
                    status: 'ERR',
                    message: 'Comment ID and content are required'
                });
            }
            
            // Lấy thông tin comment để kiểm tra quyền
            const [comments] = await db.execute(
                'SELECT * FROM reviews WHERE id = ?',
                [commentId]
            );
            
            if (!comments || comments.length === 0) {
                return res.status(404).json({
                    status: 'ERR',
                    message: 'Comment not found'
                });
            }
            
            const comment = comments[0];
            
            // Verify the comment belongs to the user
            if (comment.user_id.toString() !== userId.toString()) {
                return res.status(403).json({
                    status: 'ERR',
                    message: 'You do not have permission to edit this comment'
                });
            }
            
            // Lấy productId từ comment hiện tại
            const productId = comment.product_id;
            
            // Sử dụng rating mới nếu được cung cấp, ngược lại giữ nguyên rating cũ
            const newRating = rating !== undefined ? rating : comment.rating;
            
            await Review.update(commentId, {
                content,
                rating: newRating
            });
            
            // Cập nhật rating của sản phẩm
            const updatedRating = await this.updateProductRating(productId);
            
            return res.status(200).json({
                status: 'OK',
                message: 'Comment updated successfully',
                newProductRating: updatedRating
            });
        } catch (error) {
            return res.status(500).json({
                status: 'ERR',
                message: error.message
            });
        }
    },
    
    async deleteComment(req, res) {
        try {
            const { commentId } = req.params;
            const userId = req.user.id;
            
            if (!commentId) {
                return res.status(400).json({
                    status: 'ERR',
                    message: 'Comment ID is required'
                });
            }
            
            // Lấy thông tin comment để kiểm tra quyền
            const [comments] = await db.execute(
                'SELECT * FROM reviews WHERE id = ?',
                [commentId]
            );
            
            if (!comments || comments.length === 0) {
                return res.status(404).json({
                    status: 'ERR',
                    message: 'Comment not found'
                });
            }
            
            const comment = comments[0];
            const productId = comment.product_id;
            
            // Verify the comment belongs to the user or the user is an admin
            if (comment.user_id.toString() !== userId.toString() && !req.user.isAdmin) {
                return res.status(403).json({
                    status: 'ERR',
                    message: 'You do not have permission to delete this comment'
                });
            }
            
            await Review.delete(commentId);
            
            // Cập nhật rating của sản phẩm
            const updatedRating = await this.updateProductRating(productId);
            
            return res.status(200).json({
                status: 'OK',
                message: 'Comment deleted successfully',
                newProductRating: updatedRating
            });
        } catch (error) {
            return res.status(500).json({
                status: 'ERR',
                message: error.message
            });
        }
    },

    // Admin methods for comment management
    async getAllComments(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const offset = (page - 1) * limit;
            
            // Kiểm tra req.user trước khi truy cập thuộc tính
            if (!req.user) {
                return res.status(401).json({
                    status: 'ERR',
                    message: 'Không có thông tin người dùng'
                });
            }
            
            // Kiểm tra quyền admin với nhiều dạng dữ liệu
            const isAdmin = req.user.isAdmin === true || 
                          req.user.isAdmin === 1 || 
                          req.user.isAdmin === '1';
            
            if (!isAdmin) {
                return res.status(403).json({
                    status: 'ERR',
                    message: 'Yêu cầu quyền quản trị viên'
                });
            }
            
            // Lấy tổng số bình luận
            try {
            const [countResult] = await db.execute('SELECT COUNT(*) as total FROM reviews');
                if (!countResult || !countResult[0] || countResult[0].total === undefined) {
                    return res.status(500).json({
                        status: 'ERR',
                        message: 'Failed to count total comments'
                    });
                }
                const total = parseInt(countResult[0].total) || 0;
            } catch (countError) {
                // Thử cách khác
                try {
                    const [countResult] = await db.query('SELECT COUNT(*) as total FROM reviews');
                    if (!countResult || !countResult[0] || countResult[0].total === undefined) {
                        return res.status(500).json({
                            status: 'ERR',
                            message: 'Failed to count total comments'
                        });
                    }
                    var total = parseInt(countResult[0].total) || 0;
                } catch (secondError) {
                    return res.status(500).json({
                        status: 'ERR',
                        message: 'Database error: Failed to count total comments'
                    });
                }
            }
            
            try {
            // Query lấy tất cả bình luận với thông tin sản phẩm và người dùng
            const sql = `
                    SELECT r.*, 
                           p.name as product_name, 
                           u.name as user_name_from_user, 
                           r.user_name as user_name_from_review, 
                           u.avatar, 
                           u.email as user_email
                FROM reviews r
                LEFT JOIN products p ON r.product_id = p.id
                LEFT JOIN users u ON r.user_id = u.id
                ORDER BY r.created_at DESC
                LIMIT ?, ?
            `;
            
                // Ensure offset and limit are numbers
                const numOffset = Number(offset);
                const numLimit = Number(limit);
                
                let comments;
                try {
                    const [result] = await db.execute(sql, [numOffset, numLimit]);
                    comments = result;
                } catch (dbError) {
                    // Thử một cách khác nếu cách đầu tiên thất bại
                    const [result] = await db.query(sql, [numOffset, numLimit]);
                    comments = result;
                }
                
                if (!comments || !Array.isArray(comments)) {
                    throw new Error('Failed to retrieve comments');
                }
            
            // Format dữ liệu để phù hợp với frontend
            const formattedComments = comments.map(comment => ({
                _id: comment.id,
                productId: comment.product_id,
                    productName: comment.product_name || 'Unknown Product',
                userId: comment.user_id,
                    userName: comment.user_name_from_user || comment.user_name_from_review || 'Unknown User',
                    userEmail: comment.user_email || '',
                    content: comment.content || '',
                    rating: comment.rating || 0,
                createdAt: comment.created_at,
                updatedAt: comment.updated_at,
                    avatar: comment.avatar || ''
            }));
            
            return res.status(200).json({
                status: 'OK',
                data: formattedComments,
                pagination: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit)
                }
            });
            } catch (sqlError) {
                return res.status(500).json({
                    status: 'ERR',
                    message: 'Database error: ' + sqlError.message
                });
            }
        } catch (error) {
            return res.status(500).json({
                status: 'ERR',
                message: error.message
            });
        }
    },
    
    async searchComments(req, res) {
        try {
            const { keyword, productId, userId, startDate, endDate } = req.query;
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const offset = (page - 1) * limit;
            
            // Kiểm tra req.user trước khi truy cập thuộc tính
            if (!req.user) {
                return res.status(401).json({
                    status: 'ERR',
                    message: 'Không có thông tin người dùng'
                });
            }
            
            // Kiểm tra quyền admin với nhiều dạng dữ liệu
            const isAdmin = req.user.isAdmin === true || 
                          req.user.isAdmin === 1 || 
                          req.user.isAdmin === '1';
            
            if (!isAdmin) {
                return res.status(403).json({
                    status: 'ERR',
                    message: 'Yêu cầu quyền quản trị viên'
                });
            }
            
            let conditions = [];
            let params = [];
            
            // Thêm điều kiện tìm kiếm
            if (keyword) {
                conditions.push('(r.content LIKE ? OR p.name LIKE ? OR u.name LIKE ?)');
                const searchTerm = `%${keyword}%`;
                params.push(searchTerm, searchTerm, searchTerm);
            }
            
            if (productId) {
                conditions.push('r.product_id = ?');
                params.push(productId);
            }
            
            if (userId) {
                conditions.push('r.user_id = ?');
                params.push(userId);
            }
            
            if (startDate && endDate) {
                // Create a single date range condition for better performance and accuracy
                
                // Add time component to make sure we cover the entire day
                const formattedStartDate = `${startDate} 00:00:00`;
                const formattedEndDate = `${endDate} 23:59:59`;
                
                // Use BETWEEN for inclusive date range
                conditions.push('r.created_at BETWEEN ? AND ?');
                params.push(formattedStartDate, formattedEndDate);
            } else {
                // Handle single date filters (if needed)
                if (startDate) {
                    const formattedStartDate = `${startDate} 00:00:00`;
                    conditions.push('r.created_at >= ?');
                    params.push(formattedStartDate);
                }
                
                if (endDate) {
                    const formattedEndDate = `${endDate} 23:59:59`;
                    conditions.push('r.created_at <= ?');
                    params.push(formattedEndDate);
                }
            }
            
            // Tạo WHERE clause nếu có điều kiện
            const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
            
            try {
            // Query đếm tổng số bản ghi
            const countSql = `
                SELECT COUNT(*) as total 
                FROM reviews r
                LEFT JOIN products p ON r.product_id = p.id
                LEFT JOIN users u ON r.user_id = u.id
                ${whereClause}
            `;
            
                let total;
                try {
            const [countResult] = await db.execute(countSql, params);
                    if (!countResult || !countResult[0] || countResult[0].total === undefined) {
                        throw new Error('Failed to count total comments');
                    }
                    total = parseInt(countResult[0].total) || 0;
                } catch (countError) {
                    // Thử cách khác
                    try {
                        const [countResult] = await db.query(countSql, params);
                        if (!countResult || !countResult[0] || countResult[0].total === undefined) {
                            throw new Error('Failed to count total comments');
                        }
                        total = parseInt(countResult[0].total) || 0;
                    } catch (secondError) {
                        throw new Error('Database error: Failed to count total comments');
                    }
                }
            
            // Query lấy dữ liệu với phân trang
            const sql = `
                    SELECT r.*, 
                           p.name as product_name, 
                           u.name as user_name_from_user, 
                           r.user_name as user_name_from_review, 
                           u.avatar, 
                           u.email as user_email
                FROM reviews r
                LEFT JOIN products p ON r.product_id = p.id
                LEFT JOIN users u ON r.user_id = u.id
                ${whereClause}
                ORDER BY r.created_at DESC
                LIMIT ?, ?
            `;
            
            // Thêm tham số phân trang vào cuối mảng params
                // Ensure offset and limit are numbers
                const numOffset = Number(offset);
                const numLimit = Number(limit);
                
                const searchParams = [...params, numOffset, numLimit];
                
                let comments;
                try {
                    const [result] = await db.execute(sql, searchParams);
                    comments = result;
                } catch (dbError) {
                    // Thử một cách khác nếu cách đầu tiên thất bại
                    const [result] = await db.query(sql, searchParams);
                    comments = result;
                }
                
                if (!comments || !Array.isArray(comments)) {
                    throw new Error('Failed to retrieve search results');
                }
            
            // Format dữ liệu để phù hợp với frontend
            const formattedComments = comments.map(comment => ({
                _id: comment.id,
                productId: comment.product_id,
                    productName: comment.product_name || 'Unknown Product',
                userId: comment.user_id,
                    userName: comment.user_name_from_user || comment.user_name_from_review || 'Unknown User',
                    userEmail: comment.user_email || '',
                    content: comment.content || '',
                    rating: comment.rating || 0,
                createdAt: comment.created_at,
                updatedAt: comment.updated_at,
                    avatar: comment.avatar || ''
            }));
            
            return res.status(200).json({
                status: 'OK',
                data: formattedComments,
                pagination: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit)
                }
            });
            } catch (sqlError) {
                return res.status(500).json({
                    status: 'ERR',
                    message: 'Database error: ' + sqlError.message
                });
            }
        } catch (error) {
            return res.status(500).json({
                status: 'ERR',
                message: error.message
            });
        }
    },
    
    async adminDeleteComment(req, res) {
        try {
            const { commentId } = req.params;
            
            // Kiểm tra quyền admin - mặc dù middleware đã kiểm tra
            if (!req.user.isAdmin) {
                return res.status(403).json({
                    status: 'ERR',
                    message: 'Yêu cầu quyền quản trị viên'
                });
            }
            
            if (!commentId) {
                return res.status(400).json({
                    status: 'ERR',
                    message: 'Comment ID is required'
                });
            }
            
            // Lấy thông tin comment
            const [comments] = await db.execute(
                'SELECT * FROM reviews WHERE id = ?',
                [commentId]
            );
            
            if (!comments || comments.length === 0) {
                return res.status(404).json({
                    status: 'ERR',
                    message: 'Comment not found'
                });
            }
            
            const comment = comments[0];
            const productId = comment.product_id;
            
            // Xóa comment
            await Review.delete(commentId);
            
            // Cập nhật rating của sản phẩm - định nghĩa trực tiếp logic tính rating ở đây
            // thay vì gọi this.updateProductRating để tránh lỗi
            const ratingData = await Review.getAverageRating(productId);
            const averageRating = ratingData.averageRating || 0;
            
            // Làm tròn đến 1 chữ số thập phân
            const roundedRating = Math.round(averageRating * 10) / 10;
            
            // Cập nhật rating của sản phẩm
            await db.execute(
                'UPDATE products SET rating = ?, updated_at = NOW() WHERE id = ?',
                [roundedRating, productId]
            );
            
            return res.status(200).json({
                status: 'OK',
                message: 'Xóa bình luận thành công',
                newProductRating: roundedRating
            });
        } catch (error) {
            return res.status(500).json({
                status: 'ERR',
                message: error.message
            });
        }
    }
};

module.exports = CommentController; 