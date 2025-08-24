import { Row } from 'antd';
import styled from 'styled-components';
// thư viện styled-components giúp chúng ta tạo style cho các component
export const WrapperHeader = styled(Row)`
    padding: 10px 0;
    background-color: rgb(26, 148, 255);
    align-items: center;
    gap: 16px;
    flex-wrap: nowrap;
    width: 1270px;
`
export const WrapperTextHeader = styled.span`
    color: white;
    font-size: 18px;
    font-weight: bold;
    text-align: left;
`
export const WrapperHeaderAccount = styled.div`
    display: flex;
    align-items: center;
    color: white;
    gap: 10px;
`

export const WrapperTextHeaderSmall = styled.span`
    color: white;
    font-size: 12px;
    white-space: nowrap;
`
export const WrapperContentPopup = styled.p`
    cursor: pointer;
    &:hover{
       color: rgb(26, 148, 255);
    }
`