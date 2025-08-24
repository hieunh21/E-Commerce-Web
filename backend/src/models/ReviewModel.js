const db = require('../config/db');

class Review {
    static async create(reviewData) {
        const { productId, userId, userName, content, rating } = reviewData;
        const sql = `
            INSERT INTO reviews (product_id, user_id, user_name, content, rating, created_at)
            VALUES (?, ?, ?, ?, ?, NOW())
        `;
        const [result] = await db.execute(sql, [productId, userId, userName, content, rating]);
        return result.insertId;
    }

    static async getByProductId(productId) {
        const sql = `
            SELECT r.*, u.avatar 
            FROM reviews r
            LEFT JOIN users u ON r.user_id = u.id
            WHERE r.product_id = ?
            ORDER BY r.created_at DESC
        `;
        const [reviews] = await db.execute(sql, [productId]);
        return reviews;
    }

    static async update(reviewId, reviewData) {
        const { content, rating } = reviewData;
        const sql = `
            UPDATE reviews 
            SET content = ?, rating = ?, updated_at = NOW()
            WHERE id = ?
        `;
        await db.execute(sql, [content, rating, reviewId]);
    }

    static async delete(reviewId) {
        const sql = 'DELETE FROM reviews WHERE id = ?';
        await db.execute(sql, [reviewId]);
    }

    static async getAverageRating(productId) {
        const sql = `
            SELECT AVG(rating) as averageRating, COUNT(*) as totalReviews
            FROM reviews
            WHERE product_id = ?
        `;
        const [result] = await db.execute(sql, [productId]);
        return result[0];
    }
}

module.exports = Review;