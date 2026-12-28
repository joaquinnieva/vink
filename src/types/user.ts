export interface LinkMetadata {
  title?: string;
  description?: string;
  image?: string;
  icon?: string;
}

export interface UserLink {
  title: string;
  link: string;
  featured?: boolean;
  showIcon?: boolean;
  hidden?: boolean;
  icon?: string;
  type?: 'link' | 'text';
  text?: string;
}

export interface UserOptions {
  color: string;
  buttonColor: string;
  buttonText: string;
  buttonRadius: string;
  textColor: string;
}

export interface UserProfile {
  id: string;
  username: string;
  name?: string;
  description?: string;
  links?: UserLink[];
  image?: string;
  background?: string;
  options?: Partial<UserOptions>[];
}

export interface AuthSession {
  token: string;
  id: string;
  username: string;
  name?: string;
  image?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse extends AuthSession {
  description?: string;
  links?: UserLink[];
  background?: string;
}

export interface UserUpdatePayload {
  username?: string;
  name?: string;
  password?: string;
  links?: UserLink[];
  description?: string;
  image?: string;
  background?: string;
  options?: Partial<UserOptions> | Partial<UserOptions>[];
}

export interface UploadImageResult {
  id: string;
  url: string;
}

export interface UploadFileResult {
  id: string;
  url: string;
}

export interface ApiStatusResponse {
  status: string;
}
