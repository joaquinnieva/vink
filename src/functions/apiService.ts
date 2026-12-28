import Axios from 'axios';
import type {
  ApiStatusResponse,
  LinkMetadata,
  LoginCredentials,
  LoginResponse,
  UploadFileResult,
  UploadImageResult,
  UserProfile,
  UserUpdatePayload,
} from '@/src/types/user';

const URI_API = '/api';

export const loginUser = async (value: LoginCredentials): Promise<LoginResponse | undefined> => {
  try {
    const res = await Axios.post<LoginResponse>(`${URI_API}/login`, value);
    return res.data;
  } catch (error) {
    console.log(error);
  }
};

export const registerUser = async (value: LoginCredentials): Promise<ApiStatusResponse | undefined> => {
  try {
    const res = await Axios.post<ApiStatusResponse>(`${URI_API}/user`, value);
    return res.data;
  } catch (error) {
    console.log(error);
  }
};

export const getUser = async (param: string): Promise<UserProfile[] | undefined> => {
  try {
    const res = await Axios.get<UserProfile[]>(`${URI_API}/user/${param}`);
    return res.data;
  } catch (error) {
    console.log(error);
  }
};

export const getLinkMetadata = async (url: string): Promise<LinkMetadata | undefined> => {
  try {
    const res = await Axios.get<LinkMetadata>(`${URI_API}/metadata`, { params: { url } });
    return res.data;
  } catch (error) {
    console.log(error);
  }
};

export const editUser = async (
  id: string,
  value: UserUpdatePayload,
  token: string
): Promise<ApiStatusResponse | undefined> => {
  try {
    const config = {
      headers: {
        Authorization: 'Bearer ' + token,
      },
    };
    const res = await Axios.put<ApiStatusResponse>(`${URI_API}/user/${id}`, value, config);
    return res.data;
  } catch (error) {
    console.log(error);
  }
};

export const uploadFile = async (
  dataUrl: string,
  filename: string,
  contentType: string,
  token: string
): Promise<UploadFileResult | undefined> => {
  try {
    const res = await Axios.post<UploadFileResult>(
      `${URI_API}/files`,
      { data: dataUrl, filename, contentType },
      { headers: { Authorization: 'Bearer ' + token } }
    );
    return res.data;
  } catch (error) {
    console.log(error);
  }
};

export const uploadImage = async (
  dataUrl: string,
  filename: string,
  token: string
): Promise<UploadImageResult | undefined> => {
  try {
    const res = await Axios.post<UploadImageResult>(
      `${URI_API}/media`,
      { data: dataUrl, filename },
      { headers: { Authorization: 'Bearer ' + token } }
    );
    return res.data;
  } catch (error) {
    console.log(error);
  }
};
