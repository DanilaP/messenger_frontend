import type { IGetUserInfoResponse, IRegistrationResponse, IUser } from "./user-interface";
import $api from "../../configs/axios";

export const registration = async (userInfo: Partial<IUser>): Promise<IRegistrationResponse> => {
	const response = $api.post("/auth/registration", { ...userInfo });
	return response;
};

export const login = async (login: string, password: string) => {
	const response = $api.post("/auth/login", { login, password });
	return response;
};

export const logout = async () => {
	const response = $api.post("/auth/logout");
	return response;
};

export const getUserInfo = async (): Promise<IGetUserInfoResponse> => {
	const response = $api.get("/users/profile");
	return response;
};