const db = require('../config/db');

const OrderModel = {
  async createOrder(orderData) {
    try {
      const { userId, shippingAddress, paymentMethod, totalPrice, shippingPrice, orderItems } = orderData;
      
      // Transform shipping address to JSON string
      const shippingAddressJSON = JSON.stringify(shippingAddress);
      
      // Begin transaction
      const connection = await db.getConnection();
      await connection.beginTransaction();
      
      try {
        // Insert into orders table
        const [orderResult] = await connection.query(
          `INSERT INTO orders (
            user_id, 
            shipping_address, 
            payment_method, 
            total_price, 
            shipping_price, 
            is_paid, 
            paid_at, 
            is_delivered, 
            completed_at, 
            is_cancelled,
            created_at, 
            updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
          [
            userId,
            shippingAddressJSON,
            paymentMethod,
            totalPrice,
            shippingPrice,
            false, // isPaid
            null,  // paidAt
            false, // isDelivered
            null,   // completedAt
            false   // isCancelled
          ]
        );
        
        const orderId = orderResult.insertId;
        
        // Insert order items
        for (const item of orderItems) {
          await connection.query(
            `INSERT INTO order_details (
              order_id, 
              product_id, 
              name, 
              image, 
              price, 
              amount, 
              created_at, 
              updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())`,
            [
              orderId,
              item.product,
              item.name,
              item.image,
              item.price,
              item.amount
            ]
          );
          
          // Update product stock (optional)
          await connection.query(
            'UPDATE products SET count_in_stock = count_in_stock - ? WHERE id = ? AND count_in_stock >= ?',
            [item.amount, item.product, item.amount]
          );
        }
        
        // Commit transaction
        await connection.commit();
        connection.release();
        
        // Return created order
        return this.getOrderById(orderId);
      } catch (error) {
        // Rollback transaction on error
        await connection.rollback();
        connection.release();
        throw error;
      }
    } catch (error) {
      throw new Error(`Lỗi khi tạo đơn hàng: ${error.message}`);
    }
  },
  
  async getOrderById(id) {
    try {
      // Get order data
      const [orders] = await db.query('SELECT * FROM orders WHERE id = ?', [id]);
      
      if (!orders || orders.length === 0) {
        return null;
      }
      
      const order = orders[0];
      
      // Get order details
      const [orderDetails] = await db.query('SELECT * FROM order_details WHERE order_id = ?', [id]);
      
      // Transform results
      return this.transformOrderData(order, orderDetails);
    } catch (error) {
      throw new Error(`Lỗi khi lấy thông tin đơn hàng: ${error.message}`);
    }
  },
  
  async getOrdersByUser(userId, limit = 10, page = 1) {
    try {
      // Ensure inputs are valid numbers
      const numLimit = Math.max(1, parseInt(limit, 10) || 10);
      const numPage = Math.max(1, parseInt(page, 10) || 1);
      const numOffset = (numPage - 1) * numLimit;
      
      // Get total count
      const [countResult] = await db.query(
        'SELECT COUNT(*) as total FROM orders WHERE user_id = ?',
        [userId]
      );
      
      if (!countResult || !countResult[0]) {
        throw new Error('Failed to get order count');
      }
      
      const total = parseInt(countResult[0].total, 10);
      
      // Get orders
      const [orders] = await db.query(
        'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
        [userId, numLimit, numOffset]
      );
      
      // Get order details for all fetched orders
      const orderIds = orders.map(order => order.id);
      let orderDetails = [];
      
      if (orderIds.length > 0) {
        const placeholders = orderIds.map(() => '?').join(',');
        [orderDetails] = await db.query(
          `SELECT * FROM order_details WHERE order_id IN (${placeholders})`,
          orderIds
        );
      }
      
      // Group order details by order ID
      const orderDetailsMap = {};
      orderDetails.forEach(detail => {
        if (!orderDetailsMap[detail.order_id]) {
          orderDetailsMap[detail.order_id] = [];
        }
        orderDetailsMap[detail.order_id].push(detail);
      });
      
      // Transform results using the common transformOrderData method
      const data = orders.map(order => this.transformOrderData(order, orderDetailsMap[order.id] || []));
      
      return {
        data,
        total,
        currentPage: numPage,
        totalPages: Math.ceil(total / numLimit)
      };
    } catch (error) {
      throw new Error(`Lỗi khi lấy danh sách đơn hàng: ${error.message}`);
    }
  },
  
  async getAllOrders(limit = 10, page = 1) {
    try {
      // Nếu limit = 0, lấy tất cả đơn hàng không phân trang
      if (limit <= 0) {
        const [orders] = await db.query(`
          SELECT o.*, u.name as customer_name, u.email as customer_email
          FROM orders o
          LEFT JOIN users u ON o.user_id = u.id
          ORDER BY o.created_at DESC
        `);
        return orders;
      }

      // Nếu có phân trang, tính toán offset
      const offset = (page - 1) * limit;
      
      // Lấy tổng số đơn hàng
      const [countResult] = await db.query('SELECT COUNT(*) as total FROM orders');
      const total = countResult[0].total;
      
      // Lấy danh sách đơn hàng với phân trang
      const [orders] = await db.query(`
        SELECT o.*, u.name as customer_name, u.email as customer_email
        FROM orders o
        LEFT JOIN users u ON o.user_id = u.id
        ORDER BY o.created_at DESC
        LIMIT ? OFFSET ?
      `, [limit, offset]);
      
      return {
        data: orders,
        total,
        currentPage: page,
        totalPages: Math.ceil(total / limit)
      };
    } catch (error) {
      throw error;
    }
  },
  
  // Helper function to transform order data from database to API format
  transformOrderData(order, details = []) {
    // Parse shipping address from JSON
    let shippingAddress = {};
    try {
      shippingAddress = JSON.parse(order.shipping_address);
    } catch (e) {
      // Error parsing shipping address
    }
    
    // Get default status if status field doesn't exist
    let status = order.status;
    if (status === undefined || status === null) {
      if (order.is_cancelled) {
        status = 'cancelled';
      } else if (order.is_delivered) {
        status = 'completed';
      } else if (order.is_paid && !order.is_delivered) {
        status = 'shipping';
      } else {
        status = 'pending';
      }
    }
    
    return {
      _id: order.id,
      userId: order.user_id,
      orderItems: details.map(item => ({
        _id: item.id,
        product: item.product_id,
        name: item.name,
        image: item.image,
        price: item.price,
        amount: item.amount
      })),
      shippingAddress,
      paymentMethod: order.payment_method,
      totalPrice: order.total_price,
      shippingPrice: order.shipping_price,
      isPaid: Boolean(order.is_paid),
      paidAt: order.paid_at,
      isDelivered: Boolean(order.is_delivered),
      completedAt: order.completed_at,
      isCancelled: Boolean(order.is_cancelled),
      status: status,
      createdAt: order.created_at,
      updatedAt: order.updated_at
    };
  },
  
  async updateOrderStatus(id, statusData) {
    try {
      // Kiểm tra xem cột 'status' đã tồn tại trong bảng orders chưa
      try {
        // Thử truy vấn cột status
        await db.query('SELECT status FROM orders LIMIT 1');
      } catch (error) {
        // Nếu cột không tồn tại, thêm cột mới
        if (error.message.includes("Unknown column 'status'")) {
          await db.query(`
            ALTER TABLE orders 
            ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'pending' 
            AFTER is_cancelled
          `);
          
          // Cập nhật giá trị status cho các đơn hàng hiện tại
          await db.query(`
            UPDATE orders 
            SET status = 
              CASE 
                WHEN is_cancelled = 1 THEN 'cancelled'
                WHEN is_delivered = 1 THEN 'completed'
                WHEN is_paid = 1 AND is_delivered = 0 THEN 'shipping'
                ELSE 'pending'
              END
          `);
        } else {
          throw error; // Nếu là lỗi khác, rethrow
        }
      }
      
      // Build query parts
      const updateParts = [];
      const queryParams = [];
      
      // Map status data to database fields
      const { status, isPaid, paidAt, isDelivered, completedAt, isCancelled } = statusData;
      
      // Lấy thông tin đơn hàng hiện tại để kiểm tra payment_method
      const currentOrder = await this.getOrderById(id);
      const paymentMethod = currentOrder?.paymentMethod || '';
      
      // Cập nhật các trạng thái tương ứng dựa trên status
      if (status !== undefined) {
        // Thêm status vào phần cập nhật
        updateParts.push('status = ?');
        queryParams.push(status);
        
        // Đồng bộ hóa các trạng thái khác dựa trên status
        switch (status) {
          case 'completed':
            // Đơn hàng hoàn thành => đã thanh toán và đã giao hàng
            updateParts.push('is_paid = 1, is_delivered = 1, is_cancelled = 0');
            updateParts.push('completed_at = NOW()');
            // Chỉ set paid_at nếu chưa có hoặc là COD
            if (!currentOrder?.paidAt || paymentMethod === 'cod' || paymentMethod === 'later_money') {
              updateParts.push('paid_at = NOW()');
            }
            break;
            
                      case 'shipping':
            // Đơn hàng đang giao => chưa giao hàng, chưa hủy
            updateParts.push('is_delivered = 0, is_cancelled = 0');
            // Chỉ set is_paid = 1 nếu không phải COD
            if (paymentMethod === 'banking') {
              updateParts.push('is_paid = 1');
              if (!paidAt) {
                updateParts.push('paid_at = NOW()');
              }
            }
            break;
            
                      case 'processing':
            // Đơn hàng đang xử lý => chưa giao hàng, chưa hủy
            updateParts.push('is_delivered = 0, is_cancelled = 0');
            // Chỉ set is_paid = 1 nếu không phải COD
            if (paymentMethod === 'banking') {
              updateParts.push('is_paid = 1');
              if (!paidAt) {
                updateParts.push('paid_at = NOW()');
              }
            }
            break;
            
          case 'pending':
            // Đơn hàng chờ xác nhận => chưa thanh toán, chưa giao hàng
            updateParts.push('is_delivered = 0, is_cancelled = 0');
            break;
            
          case 'cancelled':
            // Đơn hàng bị hủy
            updateParts.push('is_cancelled = 1');
            
            // Hoàn lại số lượng sản phẩm vào kho khi đơn hàng bị hủy trực tiếp
            try {
              // Lấy thông tin chi tiết đơn hàng trước khi hủy
              const order = await this.getOrderById(id);
              if (order && order.orderItems && !order.is_cancelled) {
                const connection = await db.getConnection();
                try {
                  for (const item of order.orderItems) {
                    // Cộng lại số lượng sản phẩm vào kho
                    await connection.query(
                      'UPDATE products SET count_in_stock = count_in_stock + ? WHERE id = ?',
                      [item.amount, item.product]
                    );
                  }
                } catch (restoreError) {
                  // Error restoring product stock
                } finally {
                  connection.release();
                }
              }
            } catch (error) {
              // Error when trying to restore stock
            }
            break;
            
          default:
            // Trạng thái không xác định, chỉ cập nhật trạng thái chính
            break;
        }
      }
      
      // Xử lý các trường riêng lẻ (có thể kết hợp với status)
      
      // Handle isPaid field (chỉ khi status không tự động set isPaid)
      if (isPaid !== undefined && status !== 'completed' && status !== 'shipping' && status !== 'processing') {
        updateParts.push('is_paid = ?');
        queryParams.push(isPaid ? 1 : 0);
      }
      
      // Handle paidAt field (chỉ khi chưa được set bởi status)
      if (paidAt !== undefined && !updateParts.some(part => part.includes('paid_at'))) {
        updateParts.push('paid_at = ?');
        queryParams.push(paidAt);
      }
      
      // Xử lý các trường khác nếu status không được cung cấp
      if (status === undefined) {
        
        // Handle isPaid field (khi không có status)
        if (isPaid !== undefined) {
          updateParts.push('is_paid = ?');
          queryParams.push(isPaid ? 1 : 0);
        }
        
        // Handle isDelivered field
        if (isDelivered !== undefined) {
          updateParts.push('is_delivered = ?');
          queryParams.push(isDelivered ? 1 : 0);
        }
        
        // Handle completedAt field
        if (completedAt !== undefined) {
          updateParts.push('completed_at = ?');
          queryParams.push(completedAt);
        }
        
        // Handle isCancelled field
        if (isCancelled !== undefined) {
          updateParts.push('is_cancelled = ?');
          queryParams.push(isCancelled ? 1 : 0);
          
          // Nếu đơn hàng bị hủy, cập nhật status
          if (isCancelled) {
            updateParts.push('status = ?');
            queryParams.push('cancelled');
            
            // Hoàn lại số lượng sản phẩm vào kho khi đơn hàng bị hủy trực tiếp
            try {
              // Lấy thông tin chi tiết đơn hàng trước khi hủy
              const order = await this.getOrderById(id);
              if (order && order.orderItems && !order.is_cancelled) {
                const connection = await db.getConnection();
                try {
                  for (const item of order.orderItems) {
                    // Cộng lại số lượng sản phẩm vào kho
                    await connection.query(
                      'UPDATE products SET count_in_stock = count_in_stock + ? WHERE id = ?',
                      [item.amount, item.product]
                    );
                  }
                } catch (restoreError) {
                  // Error restoring product stock
                } finally {
                  connection.release();
                }
              }
            } catch (error) {
              // Error when trying to restore stock
            }
          }
        }
      }
      
      // Always update updated_at timestamp
      updateParts.push('updated_at = NOW()');
      
      // If no fields to update, return null
      if (updateParts.length === 0) {
        throw new Error('Không có thông tin trạng thái cần cập nhật');
      }
      
      // Build and execute query
      const updateQuery = `UPDATE orders SET ${updateParts.join(', ')} WHERE id = ?`;
      queryParams.push(id);
      
      const [result] = await db.query(updateQuery, queryParams);
      
      if (result.affectedRows === 0) {
        throw new Error('Không tìm thấy đơn hàng để cập nhật');
      }
      
      // Get updated order
      return await this.getOrderById(id);
    } catch (error) {
      throw new Error(`Lỗi khi cập nhật trạng thái đơn hàng: ${error.message}`);
    }
  },
  
  async deleteOrder(id) {
    try {
      // Begin transaction
      const connection = await db.getConnection();
      await connection.beginTransaction();
      
      try {
        // Delete order details first (foreign key constraint)
        await connection.query('DELETE FROM order_details WHERE order_id = ?', [id]);
        
        // Delete the order
        const [result] = await connection.query('DELETE FROM orders WHERE id = ?', [id]);
        
        // Commit transaction
        await connection.commit();
        connection.release();
        
        if (!result || result.affectedRows === 0) {
          throw new Error('Order not found');
        }
        
        return { id, message: 'Order deleted successfully' };
      } catch (error) {
        // Rollback transaction on error
        await connection.rollback();
        connection.release();
        throw error;
      }
    } catch (error) {
      throw new Error(`Lỗi khi xóa đơn hàng: ${error.message}`);
    }
  },
  
  // Lấy danh sách sản phẩm của đơn hàng từ bảng order_details
  async getOrderProducts(orderId) {
    try {
      // Truy vấn thông tin sản phẩm chi tiết từ order_details kết hợp với products để lấy thông tin mới nhất
      const [orderProducts] = await db.query(`
        SELECT od.*, p.name as product_name, p.image as product_image,
               COALESCE(p.price, od.price) as current_price, p.discount
        FROM order_details od
        LEFT JOIN products p ON od.product_id = p.id
        WHERE od.order_id = ?
        ORDER BY od.id ASC
      `, [orderId]);
      
      // Xử lý dữ liệu trả về
      const products = orderProducts.map(item => ({
        _id: item.id,
        product: item.product_id,
        name: item.name || item.product_name,
        image: item.image || item.product_image,
        price: parseFloat(item.price),
        current_price: parseFloat(item.current_price),
        amount: item.amount,
        discount: item.discount || 0,
        created_at: item.created_at,
        updated_at: item.updated_at
      }));
      
      return products;
    } catch (error) {
      throw new Error(`Lỗi khi lấy thông tin sản phẩm đơn hàng: ${error.message}`);
    }
  }
};

module.exports = OrderModel; 