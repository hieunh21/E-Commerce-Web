const db = require('../config/db');

const AdminController = {
  async getTotalRevenue(req, res) {
    try {
      const [results] = await db.query(`
        SELECT SUM(total_price) as total_revenue
        FROM orders
        WHERE (is_paid = true OR payment_method = 'banking') 
        AND is_cancelled = false
        AND status = 'completed'
      `);
      
      const totalRevenue = results[0]?.total_revenue || 0;
      
      res.json({
        status: 'OK',
        data: totalRevenue
      });
    } catch (error) {
      res.status(500).json({
        status: 'ERR',
        message: 'Không thể lấy tổng doanh thu'
      });
    }
  },

  async getTotalOrders(req, res) {
    try {
      const [results] = await db.query(`
        SELECT COUNT(*) as total_orders
        FROM orders
      `);
      
      const totalOrders = results[0]?.total_orders || 0;
      
      res.json({
        status: 'OK',
        data: totalOrders
      });
    } catch (error) {
      res.status(500).json({
        status: 'ERR',
        message: 'Không thể lấy tổng số đơn hàng'
      });
    }
  },

  async getTotalUsers(req, res) {
    try {
      const [results] = await db.query(`
        SELECT COUNT(*) as total_users
        FROM users
      `);
      
      const totalUsers = results[0]?.total_users || 0;
      
      res.json({
        status: 'OK',
        data: totalUsers
      });
    } catch (error) {
      res.status(500).json({
        status: 'ERR',
        message: 'Không thể lấy tổng số người dùng'
      });
    }
  },

  async getTotalProducts(req, res) {
    try {
      const [results] = await db.query(`
        SELECT COUNT(*) as total_products
        FROM products
      `);
      
      const totalProducts = results[0]?.total_products || 0;
      
      res.json({
        status: 'OK',
        data: totalProducts
      });
    } catch (error) {
      res.status(500).json({
        status: 'ERR',
        message: 'Không thể lấy tổng số sản phẩm'
      });
    }
  },

  async getDailySalesStats(req, res) {
    try {
      const { startDate, endDate } = req.query;
      
      // Xác thực dữ liệu đầu vào
      if (!startDate || !endDate) {
        return res.status(400).json({
          status: 'ERR',
          message: 'Vui lòng cung cấp startDate và endDate'
        });
      }
      
      // Query 1: Lấy doanh thu và số đơn hàng theo ngày (chỉ tính đơn đã thanh toán)
      const [orderStats] = await db.query(`
        SELECT 
          DATE(created_at) as date,
          COUNT(*) as order_count,
          SUM(total_price) as revenue
        FROM orders 
        WHERE 
          DATE(created_at) BETWEEN ? AND ? 
          AND is_cancelled = false
          AND (is_paid = true OR payment_method = 'banking')
        GROUP BY DATE(created_at)
        ORDER BY date ASC
      `, [startDate, endDate]);
      
      // Query 2: Lấy số lượng sản phẩm bán được theo ngày (chỉ tính đơn đã thanh toán)
      const [productStats] = await db.query(`
        SELECT 
          DATE(o.created_at) as date,
          SUM(od.amount) as product_count
        FROM orders o
        JOIN order_details od ON o.id = od.order_id
        WHERE 
          DATE(o.created_at) BETWEEN ? AND ? 
          AND o.is_cancelled = false
          AND (o.is_paid = true OR o.payment_method = 'banking')
        GROUP BY DATE(o.created_at)
        ORDER BY date ASC
      `, [startDate, endDate]);
      
      // Kết hợp kết quả từ 2 query
      const productStatsMap = {};
      productStats.forEach(item => {
        productStatsMap[item.date] = item.product_count;
      });
      
      const results = orderStats.map(item => ({
        date: item.date,
        order_count: item.order_count,
        product_count: productStatsMap[item.date] || 0,
        revenue: item.revenue
      }));
      
      // Nếu không có dữ liệu thực, trả về thông báo
      if (!results || results.length === 0) {
        // Kiểm tra xem có đơn hàng nào trong database không
        const [totalOrdersCheck] = await db.query('SELECT COUNT(*) as count FROM orders');
        const totalOrders = totalOrdersCheck[0]?.count || 0;
        
        return res.json({
          status: 'OK',
          data: [],
          message: totalOrders === 0 
            ? 'Chưa có đơn hàng nào trong hệ thống' 
            : `Không có đơn hàng nào trong khoảng thời gian từ ${startDate} đến ${endDate}`
        });
      }
      
      res.json({
        status: 'OK',
        data: results
      });
    } catch (error) {
      res.status(500).json({
        status: 'ERR',
        message: 'Không thể lấy thống kê doanh thu theo ngày: ' + error.message
      });
    }
  }
};

module.exports = AdminController; 