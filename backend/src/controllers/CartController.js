const db = require('../config/db');
const mysql = require('mysql2/promise');

// Lấy giỏ hàng của người dùng
const getUserCart = async (req, res) => {
    const userId = req.user.id; // Lấy user_id từ JWT token

    try {
        // Lấy tất cả các item trong giỏ hàng của user
        const [cartItems] = await db.query(`
            SELECT c.*, p.name, p.price, p.image, p.discount, p.count_in_stock 
            FROM carts c
            JOIN products p ON c.product_id = p.id
            WHERE c.user_id = ?
        `, [userId]);

        // Tính tổng giá
        const totalPrice = cartItems.reduce((sum, item) => {
            // Tính giá sau khi giảm giá nếu có
            const price = item.discount > 0 
                ? item.price - (item.price * item.discount / 100) 
                : item.price;
            return sum + (price * item.amount);
        }, 0);

        return res.status(200).json({
            status: 'OK',
            data: {
                items: cartItems,
                totalPrice: totalPrice
            }
        });
    } catch (error) {
        return res.status(500).json({
            status: 'ERR',
            message: 'Lỗi khi lấy thông tin giỏ hàng'
        });
    }
};

// Thêm sản phẩm vào giỏ hàng
const addToCart = async (req, res) => {
    const userId = req.user.id; // Lấy user_id từ JWT token
    const { product_id, amount, price } = req.body;

    if (!product_id || !amount || amount <= 0) {
        return res.status(400).json({
            status: 'ERR',
            message: 'Dữ liệu không hợp lệ'
        });
    }

    try {
        // Kiểm tra xem sản phẩm đã tồn tại trong giỏ hàng chưa
        const [existingProduct] = await db.query(
            'SELECT * FROM carts WHERE user_id = ? AND product_id = ?',
            [userId, product_id]
        );

        let result;
        if (existingProduct.length > 0) {
            // Nếu sản phẩm đã tồn tại, cập nhật số lượng
            const newAmount = existingProduct[0].amount + amount;
            result = await db.query(
                'UPDATE carts SET amount = ? WHERE user_id = ? AND product_id = ?',
                [newAmount, userId, product_id]
            );
        } else {
            // Nếu chưa tồn tại, thêm mới vào giỏ hàng
            result = await db.query(
                'INSERT INTO carts (user_id, product_id, amount, price) VALUES (?, ?, ?, ?)',
                [userId, product_id, amount, price]
            );
        }

        return res.status(200).json({
            status: 'OK',
            message: 'Đã thêm sản phẩm vào giỏ hàng'
        });
    } catch (error) {
        return res.status(500).json({
            status: 'ERR',
            message: 'Lỗi khi thêm sản phẩm vào giỏ hàng'
        });
    }
};

// Cập nhật số lượng sản phẩm trong giỏ hàng
const updateCartItem = async (req, res) => {
    const userId = req.user.id; // Lấy user_id từ JWT token
    const { product_id, amount } = req.body;

    if (!product_id || amount < 0) {
        return res.status(400).json({
            status: 'ERR',
            message: 'Dữ liệu không hợp lệ'
        });
    }

    try {
        if (amount === 0) {
            // Nếu số lượng = 0, xóa sản phẩm khỏi giỏ hàng
            await db.query(
                'DELETE FROM carts WHERE user_id = ? AND product_id = ?',
                [userId, product_id]
            );
        } else {
            // Cập nhật số lượng sản phẩm
            await db.query(
                'UPDATE carts SET amount = ? WHERE user_id = ? AND product_id = ?',
                [amount, userId, product_id]
            );
        }

        return res.status(200).json({
            status: 'OK',
            message: 'Đã cập nhật giỏ hàng'
        });
    } catch (error) {
        return res.status(500).json({
            status: 'ERR',
            message: 'Lỗi khi cập nhật giỏ hàng'
        });
    }
};

// Xóa một sản phẩm khỏi giỏ hàng
const removeCartItem = async (req, res) => {
    const userId = req.user.id; // Lấy user_id từ JWT token
    const { product_id } = req.params;

    try {
        await db.query(
            'DELETE FROM carts WHERE user_id = ? AND product_id = ?',
            [userId, product_id]
        );

        return res.status(200).json({
            status: 'OK',
            message: 'Đã xóa sản phẩm khỏi giỏ hàng'
        });
    } catch (error) {
        return res.status(500).json({
            status: 'ERR',
            message: 'Lỗi khi xóa sản phẩm khỏi giỏ hàng'
        });
    }
};

// Xóa toàn bộ giỏ hàng
const clearCart = async (req, res) => {
    const userId = req.user.id; // Lấy user_id từ JWT token

    try {
        await db.query('DELETE FROM carts WHERE user_id = ?', [userId]);

        return res.status(200).json({
            status: 'OK',
            message: 'Đã xóa toàn bộ giỏ hàng'
        });
    } catch (error) {
        return res.status(500).json({
            status: 'ERR',
            message: 'Lỗi khi xóa giỏ hàng'
        });
    }
};

module.exports = {
    getUserCart,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart
}; 