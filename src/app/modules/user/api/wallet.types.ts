export interface Wallet {
    id: string,
    user_id: string,
    balance: number | string,
    previous_balance: number | string,
    currency: string
}

export interface WalletResponse {
  success: boolean;
  message: string;
  data: Wallet;
}

export interface Token {
    id: string;
    credit_value: number;
    ngn_amount: number;
    usd_amount: number;
}

export interface TokenResponse {
  success: boolean;
  message: string;
  data: Token;
}

export interface WalletVerifyRequest {
  token_id: string;
  reference: string;
}

export interface WalletVerifyResponse {
  success: boolean;
  message: string;
  data: Wallet;
}