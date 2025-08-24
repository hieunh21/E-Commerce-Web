import React, { useEffect, useState } from "react";
import { WrapperContent, WrapperLableText, WrapperTextPrice, WrapperTextValue } from "./style";
import { Checkbox, Col, Rate, Row, Spin } from "antd";
import { useNavigate } from "react-router-dom";
import * as CategoryService from "../../services/CategoryService";

const NavbarComponent = () => {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [checkedValues, setCheckedValues] = useState([]);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const response = await CategoryService.getAllCategories();
            if (response.status === 'OK') {
                setCategories(response.data);
            }
        } catch (error) {
            // Error fetching categories
        } finally {
            setLoading(false);
        }
    };
    
    const handleCategoryClick = (categoryId) => {
        navigate(`/category/${categoryId}`);
    };
    
    const handleCheckboxChange = (values) => {
        setCheckedValues(values);
        // Xử lý thêm logic khi checkbox thay đổi nếu cần
    };
    
    const renderContent = (type, options) =>{
        switch (type) {
            case 'text':
                return options.map((option, index) => {
                        return (
                            <WrapperTextValue 
                                key={option.id} 
                                onClick={() => handleCategoryClick(option.id)}
                                style={{ cursor: 'pointer' }}
                            >
                                {option.name}
                            </WrapperTextValue>
                        )
                })
            case 'checkbox':
                return (
                <Checkbox.Group style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px'}} onChange={handleCheckboxChange}>
                    {options.map((option, index) => {
                        return (
                            <Checkbox key={index} style = {{marginLeft: 0}}value = {option.value}>{option.label}</Checkbox>
                        )
                    })}
                </Checkbox.Group>
                )
            case 'start':
                return options.map((option, index) => {
                    return (
                        <div key={index} style = {{display: 'flex', gap: '5px', alignItems: 'center'}}>
                           <Rate style = {{fontSize: '12px'}} disabled defaultValue = {option} />
                           <span>{`từ ${option} sao`}</span>
                        </div>
                    )
                })
            case 'price':
                    return options.map((option, index) => {
                        return (
                            <WrapperTextPrice key={index}>{option}</WrapperTextPrice>
                        )
                    })
            default:
                return {}
        }
    }
    return (
        <div>
            <WrapperLableText>Danh mục sản phẩm</WrapperLableText>
            <WrapperContent>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '10px' }}>
                        <Spin size="small" />
                    </div>
                ) : (
                    renderContent('text', categories)
                )}
            </WrapperContent>
        </div>
    )
}

export default NavbarComponent