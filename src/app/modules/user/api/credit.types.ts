export type CreditStatus =
    | true
    | false

export interface Credit {
    id: string;
    credit_value: number;
    ngn_amount: string;
    usd_amount: string | null;
    is_active: CreditStatus;

    created_at: string;
    updated_at: string;
}

export interface CreditResponse {
  success: boolean;
  message: string;
  data: Credit;
}

export interface CreditsResponse {
  success: boolean;
  message: string;
  data: Credit[];
}