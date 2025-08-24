import React, { useState, useEffect } from 'react';
import { Card, Input, Button, List, Avatar, message, Modal, Form, Rate } from 'antd';
import { UserOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import moment from 'moment';
import 'moment/locale/vi';
import * as CommentService from '../../services/CommentService';
import { useSelector } from 'react-redux';

const { TextArea } = Input;

const CommentSection = ({ productId, onRatingUpdate }) => {
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [rating, setRating] = useState(5);
    const [editingComment, setEditingComment] = useState(null);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm();
    const user = useSelector((state) => state.user);

    useEffect(() => {
        fetchComments();
    }, [productId]);

    const fetchComments = async () => {
        try {
            setLoading(true);
            const response = await CommentService.getCommentsByProduct(productId);
            if (response.status === 'OK') {
                setComments(response.data);
            }
        } catch (error) {
            message.error('Không thể tải bình luận');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitComment = async () => {
        if (!user?.access_token) {
            message.warning('Vui lòng đăng nhập để bình luận');
            return;
        }

        if (!commentText.trim()) {
            message.warning('Vui lòng nhập nội dung bình luận');
            return;
        }

        try {
            const response = await CommentService.createComment({
                productId,
                content: commentText.trim(),
                rating
            }, user.access_token);

            if (response.status === 'OK') {
                message.success('Đã thêm bình luận và đánh giá');
                setCommentText('');
                setRating(5);
                fetchComments();
                
                // Cập nhật rating trong component cha nếu có chức năng callback
                if (onRatingUpdate && response.newProductRating) {
                    onRatingUpdate(response.newProductRating);
                }
            }
        } catch (error) {
            // Hiển thị thông báo lỗi cụ thể
            if (error.response?.status === 401) {
                message.error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
            } else if (error.response?.status === 404) {
                message.error('Không tìm thấy sản phẩm');
            } else if (error.response?.data?.message) {
                message.error(error.response.data.message);
            } else {
                message.error('Không thể thêm bình luận. Vui lòng thử lại sau.');
            }
        }
    };

    const handleEditComment = (comment) => {
        setEditingComment(comment);
        form.setFieldsValue({ 
            content: comment.content,
            rating: comment.rating 
        });
        setIsModalVisible(true);
    };

    const handleUpdateComment = async (values) => {
        if (!editingComment) return;

        try {
            const response = await CommentService.updateComment(
                editingComment._id,
                { 
                    content: values.content,
                    rating: values.rating 
                },
                user.access_token
            );

            if (response.status === 'OK') {
                message.success('Đã cập nhật bình luận và đánh giá');
                setIsModalVisible(false);
                fetchComments();
                
                // Cập nhật rating trong component cha nếu có chức năng callback
                if (onRatingUpdate && response.newProductRating) {
                    onRatingUpdate(response.newProductRating);
                }
            }
        } catch (error) {
            message.error('Không thể cập nhật bình luận');
        }
    };

    const handleDeleteComment = async (commentId) => {
        try {
            const response = await CommentService.deleteComment(commentId, user.access_token);
            if (response.status === 'OK') {
                message.success('Đã xóa bình luận');
                fetchComments();
                
                // Cập nhật rating trong component cha nếu có chức năng callback
                if (onRatingUpdate && response.newProductRating) {
                    onRatingUpdate(response.newProductRating);
                }
            }
        } catch (error) {
            message.error('Không thể xóa bình luận');
        }
    };

    // Kiểm tra xem người dùng có phải là admin không
    const isAdmin = user?.isAdmin === true;

    return (
        <Card title="Bình luận và Đánh giá" style={{ marginTop: '20px' }}>
            {user?.access_token ? (
                <div style={{ marginBottom: '20px' }}>
                    <div style={{ marginBottom: '10px' }}>
                        <p style={{ marginBottom: '5px' }}>Đánh giá sản phẩm:</p>
                        <Rate value={rating} onChange={setRating} />
                    </div>
                    <TextArea
                        rows={4}
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Viết bình luận của bạn..."
                    />
                    <Button
                        type="primary"
                        onClick={handleSubmitComment}
                        style={{ marginTop: '10px' }}
                    >
                        Gửi bình luận và đánh giá
                    </Button>
                </div>
            ) : (
                <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                    <p>Vui lòng đăng nhập để bình luận và đánh giá</p>
                </div>
            )}

            <List
                loading={loading}
                itemLayout="horizontal"
                dataSource={comments}
                renderItem={(comment) => (
                    <List.Item
                        actions={
                            // Hiển thị nút sửa và xóa nếu là chủ bình luận
                            // Hiển thị chỉ nút xóa nếu là admin
                            (user?.id === comment.userId) ? [
                                <Button
                                    type="text"
                                    icon={<EditOutlined />}
                                    onClick={() => handleEditComment(comment)}
                                />,
                                <Button
                                    type="text"
                                    danger
                                    icon={<DeleteOutlined />}
                                    onClick={() => handleDeleteComment(comment._id)}
                                />
                            ] : isAdmin ? [
                                <Button
                                    type="text"
                                    danger
                                    icon={<DeleteOutlined />}
                                    onClick={() => handleDeleteComment(comment._id)}
                                    title="Xóa bình luận (quyền admin)"
                                />
                            ] : []
                        }
                    >
                        <List.Item.Meta
                            avatar={
                                comment.avatar ? (
                                    <Avatar src={comment.avatar} />
                                ) : (
                                    <Avatar icon={<UserOutlined />} />
                                )
                            }
                            title={
                                <div>
                                    <span>{comment.userName}</span>
                                    <div style={{ marginTop: '5px' }}>
                                        <Rate disabled defaultValue={comment.rating || 5} />
                                    </div>
                                </div>
                            }
                            description={
                                <>
                                    <p>{comment.content}</p>
                                    <small style={{ color: '#999' }}>
                                        {moment(comment.createdAt).fromNow()}
                                    </small>
                                </>
                            }
                        />
                    </List.Item>
                )}
            />

            <Modal
                title="Chỉnh sửa bình luận"
                open={isModalVisible}
                onCancel={() => setIsModalVisible(false)}
                footer={null}
            >
                <Form form={form} onFinish={handleUpdateComment}>
                    <Form.Item
                        name="rating"
                        label="Đánh giá"
                        initialValue={editingComment?.rating || 5}
                    >
                        <Rate />
                    </Form.Item>
                    <Form.Item
                        name="content"
                        rules={[{ required: true, message: 'Vui lòng nhập nội dung bình luận' }]}
                    >
                        <TextArea rows={4} />
                    </Form.Item>
                    <Form.Item>
                        <Button type="primary" htmlType="submit">
                            Cập nhật
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </Card>
    );
};

export default CommentSection; 