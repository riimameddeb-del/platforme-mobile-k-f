export interface JwtPayload {
  userId: string;
  role: 'supporter' | 'creator' | 'admin';
  email: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  role?: 'supporter' | 'creator';
}

export interface LoginDto {
  email: string;
  password: string;
}
