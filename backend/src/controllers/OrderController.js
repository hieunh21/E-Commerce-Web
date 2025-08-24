const OrderModel = require('../models/OrderModel');

const OrderController = {
  async createOrder(req, res) {
    try {
      const { userId, shippingAddress, paymentMethod, totalPrice, shippingPrice, orderItems } = req.body;
      
      // Validate input
      if (!userId || !shippingAddress || !paymentMethod || !totalPrice || !orderItems || !Array.isArray(orderItems) || orderItems.length === 0) {
        return res.status(400).json({
          status: 'ERR',
          message: 'Thông tin đơn hàng không hợp lệ'
        });
      }
      
      // Create the order
      const order = await OrderModel.createOrder({
        userId,
        shippingAddress,
        paymentMethod,
        totalPrice,
        shippingPrice: shippingPrice || 0,
        orderItems
      });
      
      return res.status(201).json({
        status: 'OK',
        message: 'Đơn hàng đã được tạo thành công',
        data: order
      });
    } catch (error) {
      return res.status(500).json({
        status: 'ERR',
        message: error.message
      });
    }
  },
  
  async getOrderById(req, res) {
    try {
      const { id } = req.params;
      
      if (!id) {
        return res.status(400).json({
          status: 'ERR',
          message: 'ID đơn hàng không được cung cấp'
        });
      }
      
      const order = await OrderModel.getOrderById(id);
      
      if (!order) {
        return res.status(404).json({
          status: 'ERR',
          message: 'Không tìm thấy đơn hàng'
        });
      }
      
      return res.status(200).json({
        status: 'OK',
        data: order
      });
    } catch (error) {
      return res.status(500).json({
        status: 'ERR',
        message: error.message
      });
    }
  },
  
  async getMyOrders(req, res) {
    try {
      const userId = req.user.id; // Assuming user info is attached to req by auth middleware
      const { limit, page } = req.query;
      
      const orders = await OrderModel.getOrdersByUser(userId, limit, page);
      
      return res.status(200).json({
        status: 'OK',
        data: orders
      });
    } catch (error) {
      return res.status(500).json({
        status: 'ERR',
        message: error.message
      });
    }
  },
  
  async getAllOrders(req, res) {
    try {
      const { limit, page } = req.query;
      
      const orders = await OrderModel.getAllOrders(limit, page);
      
      return res.status(200).json({
        status: 'OK',
        data: orders
      });
    } catch (error) {
      return res.status(500).json({
        status: 'ERR',
        message: error.message
      });
    }
  },
  
  async cancelOrder(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!id) {
        return res.status(400).json({
          status: 'ERR',
          message: 'ID đơn hàng không được cung cấp'
        });
      }
      
      // Kiểm tra xem đơn hàng có tồn tại không
      const order = await OrderModel.getOrderById(id);
      
      if (!order) {
        return res.status(404).json({
          status: 'ERR',
          message: 'Không tìm thấy đơn hàng'
        });
      }
      
      // Kiểm tra xem người dùng có quyền hủy đơn hàng không
      if (order.userId.toString() !== userId.toString() && !req.user.isAdmin) {
        return res.status(403).json({
          status: 'ERR',
          message: 'Bạn không có quyền hủy đơn hàng này'
        });
      }
      
      // Kiểm tra xem đơn hàng có thể hủy không
      if (order.isDelivered) {
        return res.status(400).json({
          status: 'ERR',
          message: 'Không thể hủy đơn hàng đã giao'
        });
      }
      
      // Kiểm tra trạng thái thanh toán dựa trên payment method và status
      const paymentMethod = order.paymentMethod || order.payment_method || '';
      const isPaidOrder = order.isPaid || order.is_paid || 
                         (paymentMethod === 'banking') ||
                         (paymentMethod === 'cod' && order.status === 'completed') ||
                         (paymentMethod === 'later_money' && order.status === 'completed');
      
      if (isPaidOrder && !req.user.isAdmin) {
        return res.status(400).json({
          status: 'ERR',
          message: 'Không thể hủy đơn hàng đã thanh toán. Vui lòng liên hệ quản trị viên'
        });
      }
      
      if (order.isCancelled) {
        return res.status(400).json({
          status: 'ERR',
          message: 'Đơn hàng đã được hủy trước đó'
        });
      }
      
      // Cập nhật trạng thái đơn hàng thành đã hủy
      const updatedOrder = await OrderModel.updateOrderStatus(id, {
        isCancelled: true
      });
      
      return res.status(200).json({
        status: 'OK',
        message: 'Hủy đơn hàng thành công',
        data: updatedOrder
      });
    } catch (error) {
      return res.status(500).json({
        status: 'ERR',
        message: error.message
      });
    }
  },
  
  async updateOrderStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!id) {
        return res.status(400).json({
          status: 'ERR',
          message: 'ID đơn hàng không được cung cấp'
        });
      }
      
      // Kiểm tra đơn hàng tồn tại
      const existingOrder = await OrderModel.getOrderById(id);
      if (!existingOrder) {
        return res.status(404).json({
          status: 'ERR',
          message: 'Không tìm thấy đơn hàng'
        });
      }
      
      // Xử lý cập nhật trạng thái
      let updateData = {};
      
      if (status) {
        // Cập nhật trạng thái dựa trên chuỗi status
        switch (status) {
          case 'processing':
            updateData = { status: 'processing' };
            break;
          case 'shipping':
            updateData = { status: 'shipping' };
            break;
          case 'completed':
            updateData = { 
              status: 'completed',
              isPaid: true,
              isDelivered: true,
              paidAt: new Date(),
              completedAt: new Date()
            };
            break;
          case 'cancelled':
            updateData = { 
              status: 'cancelled',
              isCancelled: true
            };
            break;
          case 'pending':
            updateData = { status: 'pending' };
            break;
          default:
            return res.status(400).json({
              status: 'ERR',
              message: 'Trạng thái không hợp lệ'
            });
        }
      } else {
        // Cập nhật theo trạng thái riêng lẻ (backwards compatibility)
        const { isPaid, isDelivered, isCancelled } = req.body;
        
        // Check if at least one status field is provided
        if (isPaid === undefined && isDelivered === undefined && isCancelled === undefined) {
          return res.status(400).json({
            status: 'ERR',
            message: 'Cần cung cấp ít nhất một trạng thái cần cập nhật'
          });
        }
        
        updateData = {
          isPaid,
          isDelivered,
          isCancelled
        };
        
        // Nếu đánh dấu là đã thanh toán, cập nhật thời gian thanh toán
        if (isPaid === true) {
          updateData.paidAt = new Date();
        }
        
        // Nếu đánh dấu là đã giao hàng, cập nhật thời gian giao hàng
        if (isDelivered === true) {
          updateData.completedAt = new Date();
        }
      }
      
      // Thực hiện cập nhật
      const updatedOrder = await OrderModel.updateOrderStatus(id, updateData);
      
      return res.status(200).json({
        status: 'OK',
        message: 'Cập nhật trạng thái đơn hàng thành công',
        data: updatedOrder
      });
    } catch (error) {
      return res.status(500).json({
        status: 'ERR',
        message: error.message
      });
    }
  },
  
  async deleteOrder(req, res) {
    try {
      const { id } = req.params;
      
      if (!id) {
        return res.status(400).json({
          status: 'ERR',
          message: 'ID đơn hàng không được cung cấp'
        });
      }
      
      const result = await OrderModel.deleteOrder(id);
      
      return res.status(200).json({
        status: 'OK',
        message: 'Xóa đơn hàng thành công',
        data: result
      });
    } catch (error) {
      return res.status(500).json({
        status: 'ERR',
        message: error.message
      });
    }
  },
  
  async confirmPayment(req, res) {
    try {
      const { id } = req.params;
      
      if (!id) {
        return res.status(400).json({
          status: 'ERR',
          message: 'ID đơn hàng không được cung cấp'
        });
      }
      
      // Kiểm tra đơn hàng tồn tại
      const existingOrder = await OrderModel.getOrderById(id);
      if (!existingOrder) {
        return res.status(404).json({
          status: 'ERR',
          message: 'Không tìm thấy đơn hàng'
        });
      }
      
      // Chỉ cho phép xác nhận thanh toán cho đơn hàng banking
      const paymentMethod = existingOrder.paymentMethod || '';
      if (paymentMethod !== 'banking') {
        return res.status(400).json({
          status: 'ERR',
          message: 'Chỉ có thể xác nhận thanh toán cho đơn hàng chuyển khoản ngân hàng'
        });
      }
      
      // Cập nhật trạng thái thanh toán
      const updatedOrder = await OrderModel.updateOrderStatus(id, {
        status: 'processing',
        isPaid: true,
        paidAt: new Date()
      });
      
      return res.status(200).json({
        status: 'OK',
        message: 'Xác nhận thanh toán thành công',
        data: updatedOrder
      });
    } catch (error) {
      return res.status(500).json({
        status: 'ERR',
        message: error.message
      });
    }
  },
  
  // Lấy danh sách sản phẩm của đơn hàng từ bảng order_details
  async getOrderProducts(req, res) {
    try {
      const { id } = req.params;
      
      if (!id) {
        return res.status(400).json({
          status: 'ERR',
          message: 'ID đơn hàng không được cung cấp'
        });
      }
      
      // Kiểm tra đơn hàng tồn tại
      const order = await OrderModel.getOrderById(id);
      
      if (!order) {
        return res.status(404).json({
          status: 'ERR',
          message: 'Không tìm thấy đơn hàng'
        });
      }
      
      // Lấy danh sách sản phẩm của đơn hàng
      const orderProducts = await OrderModel.getOrderProducts(id);
      
      return res.status(200).json({
        status: 'OK',
        message: 'Lấy thông tin sản phẩm đơn hàng thành công',
        data: orderProducts
      });
    } catch (error) {
      return res.status(500).json({
        status: 'ERR',
        message: error.message
      });
    }
  }
};

module.exports = OrderController; 