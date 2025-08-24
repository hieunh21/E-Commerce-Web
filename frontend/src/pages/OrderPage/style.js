import styled from "styled-components";

export const WrapperStyleHeader = styled.div`
    background: rgb(255, 255, 255);
    padding: 15px 20px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    margin-bottom: 12px;
    
    span {
        color: rgb(36, 36, 36);
        font-weight: 500;
        font-size: 16px;
    }
    
    @media (max-width: 768px) {
        flex-direction: column;
        align-items: flex-start;
        
        span {
            margin-bottom: 10px;
        }
        
        div {
            width: 100%;
        }
    }
`

export const WrapperLeft = styled.div`
    width: 910px;
    
    @media (max-width: 1200px) {
        width: 100%;
    }
`

export const WrapperListOrder = styled.div`
    display: flex;
    flex-direction: column;
    gap: 12px;
`

export const WrapperItemOrder = styled.div`
    display: flex;
    align-items: center;
    padding: 16px 20px;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    transition: all 0.2s ease;
    
    &:hover {
        box-shadow: 0 3px 6px rgba(0, 0, 0, 0.1);
    }
    
    img {
        object-fit: cover;
        border-radius: 4px;
    }
    
    @media (max-width: 768px) {
        flex-direction: column;
        align-items: flex-start;
        
        > div:first-child {
            width: 100% !important;
            margin-bottom: 16px;
        }
        
        > div:last-child {
            width: 100%;
            flex-wrap: wrap;
            gap: 12px;
        }
    }
`

export const WrapperPriceDiscount = styled.span`
    color: #fff;
    background-color: #ff4d4f;
    font-size: 12px;
    padding: 2px 6px;
    border-radius: 4px;
    margin-left: 8px;
    display: inline-block;
`

export const WrapperCountOrder = styled.div`
    display: flex;
    align-items: center;
    width: 100px;
    height: 32px;
    border: 1px solid #d9d9d9;
    border-radius: 4px;
    overflow: hidden;
    
    button {
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: transparent;
        border: none;
        cursor: pointer;
        transition: all 0.2s;
        
        &:hover {
            background-color: #f5f5f5;
        }
    }
    
    input {
        width: 36px;
        text-align: center;
        border: none;
        outline: none;
    }
`

export const WrapperRight = styled.div`
    width: 300px;
    margin-left: 20px;
    
    @media (max-width: 1200px) {
        width: 100%;
        margin-left: 0;
        margin-top: 20px;
    }
`

export const WrapperInfo = styled.div`
    background: #fff;
    border-radius: 8px 8px 0 0;
    padding: 20px;
    width: 100%;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    
    h3 {
        font-size: 18px;
        margin-bottom: 16px;
        color: #333;
    }
    
    .ant-form-item {
        margin-bottom: 16px;
    }
    
    .ant-input, .ant-input-textarea {
        border-radius: 4px;
        
        &:focus {
            border-color: #1890ff;
            box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
        }
    }
    
    .ant-radio-wrapper {
        margin-bottom: 8px;
    }
`

export const WrapperTotal = styled.div`
    background: #fff;
    border-radius: 0 0 8px 8px;
    padding: 16px 20px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    
    > div {
        display: flex;
        justify-content: space-between;
        margin-bottom: 12px;
    }
    
    > div:last-child {
        margin-top: 16px;
        margin-bottom: 0;
        padding-top: 16px;
        border-top: 1px dashed #e8e8e8;
    }
` 
