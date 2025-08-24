import styled from 'styled-components';

export const Lable = styled.div`
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 10px;
`;

export const WrapperStyleHeader = styled.div`
  background: rgb(255, 255, 255);
  padding: 9px 16px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  span {
    color: rgb(36, 36, 36);
    font-weight: 400;
    font-size: 13px;
  }
`;

export const WrapperInfo = styled.div`
  padding: 17px 20px;
  border-bottom: 1px solid #f5f5f5;
  background: #fff;
  border-top-right-radius: 6px;
  border-top-left-radius: 6px;
  width: 100%
`;

export const WrapperContainer = styled.div`
  width: 100%;
  background-color: #f5f5f5;
  min-height: 100vh;
  padding: 20px 0;
`;

export const WrapperItemOrder = styled.div`
  display: flex;
  align-items: center;
  padding: 9px 16px;
  background: #fff;
  margin-top: 12px;
  border-radius: 4px;
`;

export const WrapperStatusOrder = styled.div`
  display: flex;
  align-items: center;
  padding: 9px 16px;
  background: #fff;
  border-radius: 4px; 
  margin-bottom: 12px;
  justify-content: space-between;
`;

export const WrapperPriceDiscount = styled.span`
  color: #999;
  font-size: 12px;
  text-decoration: line-through;
  margin-left: 4px;
`;

export const WrapperCountOrder = styled.div`
  display: flex;
  align-items: center;
  width: 84px;
  border: 1px solid #ccc;
  border-radius: 4px;
`;

export const WrapperTotal = styled.div`
  padding: 17px 20px;
  background: #fff;
  border-bottom-right-radius: 6px;
  border-bottom-left-radius: 6px;
`;

export const WrapperSuccessContent = styled.div`
  width: 100%;
  padding: 20px;
  display: flex;
  flex-direction: column;
  background-color: #fff;
  border-radius: 6px;
  margin-bottom: 20px;
`;

export const WrapperValue = styled.div`
  background: rgb(240, 248, 255);
  border: 1px solid rgb(194, 225, 255);
  padding: 10px;
  width: fit-content;
  border-radius: 6px;
  margin-top: 4px;
`;

export const WrapperItemOrderInfo = styled.div`
  display: flex;
  align-items: flex-start;
  padding: 16px;
  background: #fff;
  margin-top: 12px;
  border-radius: 4px;
  flex-direction: column;
`;

export const WrapperOrderCode = styled.div`
  background-color: #f5f5f5;
  padding: 8px 12px;
  border-radius: 4px;
  font-weight: 500;
  margin-bottom: 8px;
  display: inline-block;
`;

export const WrapperOrderDetailsHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #f5f5f5;
  padding-bottom: 10px;
  margin-bottom: 10px;
`;